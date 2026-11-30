"""Reproduce the benchmark in a fresh private SQLite file; never alter a user's live registry."""
import argparse,json,tempfile,time
from pathlib import Path
from .service import generate,summary
from .learning import TASKS,train,infer
from .store import Store,digest,dump
from .trend import backtest

def audit(seed):
    data=generate(seed)
    with tempfile.TemporaryDirectory() as tmp:
        db=Store(Path(tmp)/'audit.sqlite3');ds=db.dataset(data);models={}
        for task,(_,cols) in TASKS.items():
            cfg={'task':task,'dataset':ds,'features':cols,'quantile':.97,'shrink':.15}
            rid=db.queue(ds,task,cfg);start=time.perf_counter();db.state(rid,'training')
            a,e=train(data,task,cols,on_evaluate=lambda:db.state(rid,'evaluation'))
            result={'dataset':ds,'config':cfg,'artifact':a,'evaluation':e,'durationSeconds':time.perf_counter()-start}
            db.state(rid,'validated' if e['validated'] else 'rejected',result)
            if e['validated']:
                v=db.register(rid);db.activate(v);_,sha,persisted=db.deployed(task)
                sample=next(r for r in data['rows'] if r['campaign']>=19 and r['fixture'][task])
                models[task]=dict(version=v,sha256=sha,fixtureExample=sample['time'],inference=infer(persisted['artifact'],sample),**persisted)
            else:models[task]=result
        return {'scope':'synthetic benchmark only; audit registry, not a live deployment','dataset':summary(ds,data),
                'datasetSha256':digest(dump(data)),'models':models,'uaBacktest':backtest(data)}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--seed',type=int,default=71)
    print(json.dumps(audit(p.parse_args().seed),allow_nan=False,indent=2))
