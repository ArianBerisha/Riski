import copy,json,tempfile,time,unittest
from pathlib import Path
import numpy as np
from fastapi.testclient import TestClient
from industrial.learning import TASKS,train,infer
from industrial.quality import validate
from industrial.service import create_app,generate
from industrial.store import Store,digest,dump
from industrial.trend import backtest
from industrial.assistant import checked_plan,plan

class Lab(unittest.TestCase):
    @classmethod
    def setUpClass(cls):cls.data=generate(71)
    def test_seed_and_provenance(self):
        self.assertEqual(digest(dump(self.data)),digest(dump(generate(71))))
        self.assertNotEqual(digest(dump(self.data)),digest(dump(generate(17))))
        self.assertEqual(len(self.data['rows']),1536)
        other=copy.deepcopy(self.data);other['rows'][300]['provenance']='measured'
        with self.assertRaises(ValueError):validate(other)
        other=copy.deepcopy(self.data);other['channels']['head_kpa'][1]='bar'
        with self.assertRaises(ValueError):validate(other)
    def test_assistant_bounds(self):
        with self.assertRaises(ValueError):checked_plan({'topic':'deviation','features':['invented']},['efficiency'])
        self.assertEqual(plan('source?',{'evidence':[]})['topic'],'source')
        self.assertEqual(checked_plan({'topic':'limits','features':[]},[])['generator'],'local-Qwen3-0.6B-evidence-plan')
    def test_future_never_fits_artifact(self):
        cols=TASKS['process'][1];first,ev=train(self.data,'process',cols)
        bad=copy.deepcopy(self.data)
        for r in bad['rows']:
            if r['campaign']>=19:r['signals']['cw_m3h']=997
        altered,e=train(bad,'process',cols)
        self.assertEqual(first,altered);self.assertEqual(ev['validation'],e['validation']);self.assertNotEqual(ev['test'],e['test'])
        self.assertEqual(ev['abstentions'],[14,5,5])
    def test_bad_inputs_never_score(self):
        a,_=train(self.data,'hx',TASKS['hx'][1]);r=self.data['rows'][0]
        for bad in [{**r,'provenance':'measured'},{**r,'schema':'bad'},{**r,'pump':'P-101B'},{**r,'signals':{}},{**r,'signals':{**r['signals'],'hot_in_c':None}}]:
            self.assertEqual(infer(a,bad)['status'],'abstained')
        with self.assertRaises(ValueError):train(self.data,'process',['mode'])
    def test_forecast(self):
        report=backtest(self.data);self.assertEqual(report['deployment'],'backtest-only');self.assertEqual(report['horizonDays'],1);self.assertGreater(report['test']['pairs'],0);self.assertIsNone(report['interval'])
    def test_http_lifecycle(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'lab.db'
            with TestClient(create_app(path),base_url='http://127.0.0.1:8765') as c:
                self.assertEqual(c.get('/ii/v1/status').json()['active'],{})
                self.assertEqual(c.post('/ii/v1/datasets',json={'seed':71},headers={'Origin':'https://example.invalid'}).status_code,403)
                self.assertEqual(c.get('/industrial/service.py').status_code,404)
                d=c.post('/ii/v1/datasets',json={'seed':71}).json()
                self.assertEqual(d['missing']['hot_in_c'],24);self.assertEqual(len(c.get('/ii/v1/datasets').json()),1)
                series=c.get(f"/ii/v1/datasets/{d['id']}/series?campaign=19").json()
                req={'task':'pump','context':next(r for r in series if r['mode']=='wear') if any(r['mode']=='wear' for r in series) else self.data['rows'][21*64+25]}
                self.assertEqual(c.post('/ii/v1/infer',json=req).status_code,404)
                versions=[]
                for task in ['process','pump','hx','pump']:
                    cfg=dict(task=task,features=TASKS[task][1],dataset=d['id'],shrink=.15 if not versions or task!='pump' or len(versions)<3 else .25)
                    start=c.post('/ii/v1/train',json=cfg);self.assertEqual(start.status_code,202);rid=start.json()['run']
                    for _ in range(200):
                        state=c.get('/ii/v1/status').json();run=next(r for r in state['runs'] if r['id']==rid)
                        if run['state'] not in ['queued','training','evaluation']:break
                        time.sleep(.025)
                    self.assertEqual(run['state'],'validated',run)
                    v=c.post('/ii/v1/register',json={'id':rid}).json()['version']
                    self.assertEqual(c.post('/ii/v1/register',json={'id':rid}).status_code,409)
                    self.assertNotEqual(c.get('/ii/v1/status').json()['active'].get(task),v)
                    self.assertEqual(c.post('/ii/v1/activate',json={'id':v}).json()['active'],v)
                    versions.append(v)
                    print('EVALUATION',v,json.dumps(run['evaluation']['test'],sort_keys=True))
                self.assertEqual(c.post('/ii/v1/infer',json=req).json()['version'],'pump-v2')
                self.assertEqual(c.post('/ii/v1/activate',json={'id':'pump-v1'}).status_code,200)
                result=c.post('/ii/v1/infer',json=req).json()
                self.assertEqual(result['version'],'pump-v1');self.assertTrue(result['score']>result['threshold']);self.assertFalse(result['safetyAuthority'])
                explanation=c.post('/ii/v1/explain',json=req|{'question':'which source?'}).json()
                self.assertEqual(explanation['facts']['sha256'],result['sha256']);self.assertEqual(explanation['plan']['topic'],'source')
                self.assertEqual(c.post('/ii/v1/infer',json={**req,'context':{**req['context'],'provenance':'real'}}).json()['status'],'abstained')
                self.assertEqual(c.get(f"/ii/v1/datasets/{d['id']}/forecast").json()['deployment'],'backtest-only')
            persisted=Store(path);self.assertEqual(persisted.deployed('pump')[0],'pump-v1')
            rid=persisted.queue(d['id'],'pump',{});persisted.state(rid,'rejected')
            with self.assertRaises(ValueError):persisted.register(rid)
            with persisted.db() as conn:conn.execute("UPDATE versions SET body='{}' WHERE id='pump-v1'")
            with self.assertRaises(ValueError):persisted.deployed('pump')
