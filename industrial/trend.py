"""Exploratory one-day UA backtest. The test target never enters the predictor."""
import numpy as np
from .learning import features

def backtest(data):
    partitions=[[],[],[]]
    for a,b in zip(data['rows'],data['rows'][1:]):
        if a['campaign']!=b['campaign']:continue
        x,_=features(a,'hx',['ua_kw_k']);y,_=features(b,'hx',['ua_kw_k'])
        if x is None or y is None:continue
        part=0 if a['campaign']<14 else 1 if a['campaign']<19 else 2
        partitions[part].append((x[0],y[0]))
    arrays=[np.array(p) for p in partitions]
    if any(len(p)<10 for p in arrays):raise ValueError('insufficient forecast pairs')
    drift=float(np.median(arrays[0][:,1]-arrays[0][:,0]))
    examples=[]
    for a,b in zip(data['rows'],data['rows'][1:]):
        if a['campaign']!=23 or b['campaign']!=23:continue
        x,_=features(a,'hx',['ua_kw_k']);y,_=features(b,'hx',['ua_kw_k'])
        if x is not None and y is not None:examples.append({'asOf':a['time'],'targetTime':b['time'],'prediction':x[0]+drift,'observedSynthetic':y[0]})
    def errors(p,d):
        err=p[:,0]+d-p[:,1]
        return {'mae':float(np.abs(err).mean()),'rmse':float(np.sqrt(np.mean(err**2))),'pairs':len(p)}
    return {'method':'median daily increment vs persistence','feature':'ua_kw_k','unit':'kW/K','horizonDays':1,
            'dailyIncrement':drift,'trainPairs':len(arrays[0]),'validation':errors(arrays[1],drift),'validationPersistence':errors(arrays[1],0),
            'test':errors(arrays[2],drift),'testPersistence':errors(arrays[2],0),'deployment':'backtest-only','interval':None,'heldOutPredictions':examples,
            'limitation':'Adjacent days within one campaign; missing pairs omitted. Abrupt transitions included where observed. No failure target, RUL or operational forecast.'}
