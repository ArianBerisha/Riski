"""Single-process, single-user local workstation. No arbitrary upload, model deserialization or cloud calls."""
import json,os,subprocess,time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from fastapi import FastAPI,HTTPException,Request
from fastapi.responses import FileResponse,JSONResponse
from pydantic import BaseModel,ConfigDict,Field
from typing import Literal
from .store import Store,digest,dump
from .learning import train,infer,TASKS,UNITS,SCHEMA
from .quality import validate
from .trend import backtest
from .assistant import plan

ROOT=Path(__file__).resolve().parents[1]
class Strict(BaseModel):model_config=ConfigDict(extra='forbid',allow_inf_nan=False)
class Train(Strict):
    dataset:str=Field(max_length=80)
    task:Literal['process','pump','hx']
    features:list[str]=Field(min_length=1,max_length=8)
    quantile:float=Field(default=.97,ge=.90,le=.995)
    shrink:float=Field(default=.15,ge=.05,le=1)
class Seed(Strict):seed:int=Field(ge=0,le=2147483647)
class Prediction(Strict):
    task:Literal['process','pump','hx']
    context:dict
class Ref(Strict):id:str=Field(min_length=1,max_length=80)
class Question(Prediction):
    question:str=Field(min_length=1,max_length=300)
    localGenerator:bool=False

def generate(seed):
    proc=subprocess.run(['node',str(ROOT/'industrial/generate.mjs'),str(seed)],capture_output=True,check=True,timeout=30)
    return validate(json.loads(proc.stdout))
def summary(k,data):
    rows=data['rows']
    return {f:v for f,v in data.items() if f!='rows'}|dict(id=k,count=len(rows),campaigns=len({r['campaign'] for r in rows}),
        missing={c:sum(r['signals'][c] is None for r in rows) for c in data['channels']},modes={s:sum(r['mode']==s for r in rows) for s in sorted({r['mode'] for r in rows})})
def create_app(path=None):
    db=Store(path or os.environ.get('RISKI_LAB_DB',str(Path.home()/'.riski-industrial/lab.sqlite3')))
    worker=ThreadPoolExecutor(max_workers=1);app=FastAPI(title='RISKⁱ local synthetic model lab',docs_url=None,redoc_url=None,openapi_url=None)
    @app.middleware('http')
    async def local_only(req:Request,next_):
        host=req.headers.get('host','');origin=req.headers.get('origin')
        if host not in ('127.0.0.1:8765','localhost:8765') or (origin and origin!='http://'+host):
            return JSONResponse({'detail':'local same-origin requests only'},status_code=403)
        if req.method=='POST':
            n=req.headers.get('content-length','')
            if not n.isdecimal() or int(n)>16384:return JSONResponse({'detail':'bounded JSON required'},status_code=413)
            if req.headers.get('content-type','').split(';')[0]!='application/json':return JSONResponse({'detail':'JSON required'},status_code=415)
        res=await next_(req);res.headers['Cache-Control']='no-store';res.headers['X-Content-Type-Options']='nosniff';return res
    @app.exception_handler(KeyError)
    async def missing(req,e):return JSONResponse({'detail':str(e)},status_code=404)
    @app.exception_handler(ValueError)
    async def invalid(req,e):return JSONResponse({'detail':str(e)},status_code=409)
    @app.get('/ii/v1/status')
    def status():
        return db.overview()|dict(schema=SCHEMA,tasks=TASKS,units=UNITS,scope='synthetic only')
    @app.post('/ii/v1/datasets')
    def dataset(cfg:Seed):
        data=generate(cfg.seed);k=db.dataset(data);return summary(k,data)
    @app.get('/ii/v1/datasets')
    def datasets():
        with db.db() as c:ids=[r[0] for r in c.execute('SELECT id FROM datasets ORDER BY rowid DESC')]
        return [summary(k,db.load(k)) for k in ids]
    @app.get('/ii/v1/datasets/{k}/series')
    def series(k:str,campaign:int=0):
        rows=[r for r in db.load(k)['rows'] if r['campaign']==campaign]
        if not rows:raise KeyError('unknown campaign')
        return rows
    @app.get('/ii/v1/datasets/{k}/forecast')
    def forecast(k:str):return backtest(db.load(k))|{'dataset':k}
    @app.post('/ii/v1/train',status_code=202)
    def start(cfg:Train):
        if len(set(cfg.features))!=len(cfg.features) or not set(cfg.features)<=set(TASKS[cfg.task][1]):raise ValueError('invalid features')
        rid=db.queue(cfg.dataset,cfg.task,cfg.model_dump())
        def work():
            try:
                start=time.perf_counter();db.state(rid,'training');data=db.load(cfg.dataset)
                a,e=train(data,cfg.task,cfg.features,cfg.quantile,cfg.shrink,on_evaluate=lambda:db.state(rid,'evaluation'))
                result=dict(artifact=a,evaluation=e,dataset=cfg.dataset,config=cfg.model_dump(),durationSeconds=time.perf_counter()-start)
                db.state(rid,'validated' if e['validated'] else 'rejected',result)
            except Exception as exc:db.state(rid,'failed',error=type(exc).__name__+': '+str(exc)[:240])
        worker.submit(work);return {'run':rid,'state':'queued'}
    @app.post('/ii/v1/register')
    def register(ref:Ref):return {'version':db.register(ref.id)}
    @app.post('/ii/v1/activate')
    def activate(ref:Ref):return {'active':db.activate(ref.id)}
    @app.post('/ii/v1/infer')
    def predict(req:Prediction):
        if not isinstance(req.context.get('signals'),dict):raise ValueError('signals must be a named object')
        version,sha,result=db.deployed(req.task)
        return infer(result['artifact'],req.context)|dict(version=version,sha256=sha,dataset=result['dataset'],source='model-output',provenance='synthetic-solver',safetyAuthority=False)
    @app.post('/ii/v1/explain')
    def explain(req:Question):
        facts=predict(req)
        return {'facts':facts,'plan':plan(req.question,facts,req.localGenerator)}
    @app.get('/{resource:path}')
    def page(resource:str):
        resource=resource or 'industrial.html';p=(ROOT/resource).resolve()
        if ROOT not in p.parents or not p.is_file():raise HTTPException(404)
        if not ((p.parent==ROOT and p.suffix in ('.html','.css','.js','.webmanifest')) or (p.is_relative_to(ROOT/'src') and p.suffix in ('.mjs','.css')) or (p.is_relative_to(ROOT/'data') and p.suffix=='.json') or (p.is_relative_to(ROOT/'assets') and p.suffix in ('.woff2','.png','.svg','.ico'))):raise HTTPException(404)
        return FileResponse(p,media_type='text/javascript' if p.suffix in ('.js','.mjs') else None)
    return app
if __name__=='__main__':
    import uvicorn
    uvicorn.run(create_app(),host='127.0.0.1',port=8765,access_log=False)
