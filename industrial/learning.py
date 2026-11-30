"""Statistical monitoring of synthetic operating points. Artifacts are numbers, never executable objects."""
import math
import numpy as np

SCHEMA = 'pl-tm-101.signals/1'
TASKS = {
    'process': ('J-101', ['flow_m3h','rpm','cw_m3h','hot_in_c','efficiency','hx_resistance']),
    'pump': ('P-101A', ['efficiency','flow_per_rpm','head_per_speed2']),
    'hx': ('HX-101', ['ua_kw_k','hx_resistance']),
}
UNITS = {'flow_m3h':'m³/h','rpm':'rpm','cw_m3h':'m³/h','hot_in_c':'°C','efficiency':'1',
         'flow_per_rpm':'(m³/h)/rpm','head_per_speed2':'kPa at nominal speed','ua_kw_k':'kW/K','hx_resistance':'kPa at 50 m³/h'}
ALGORITHM = 'standardized-shrinkage-monitor/1'
def features(row,task,columns):
    if row.get('schema')!=SCHEMA or row.get('project')!='PL-TM-101' or row.get('provenance')!='synthetic-solver':
        return None,'source-or-schema-mismatch'
    if row.get('pump')!='P-101A': return None,'outside-duty-train-domain'
    s=row.get('signals',{})
    def n(key):
        x=s.get(key)
        if type(x) not in (float,int) or not math.isfinite(x): raise ValueError(key)
        return x
    try:
        q=n('flow_m3h')
        if q<=0:return None,'no-circulation'
        vals=[]
        for k in columns:
            if k=='efficiency':
                kw=n('power_kw')
                if kw<=0:raise ValueError(k)
                v=q*n('head_kpa')/3600/kw
            elif k=='flow_per_rpm':v=q/n('rpm')
            elif k=='head_per_speed2':v=n('head_kpa')/(n('rpm')/1450)**2
            elif k=='hx_resistance':v=n('hx_dp_kpa')/(q/50)**2
            elif k=='ua_kw_k':
                a=n('hot_in_c')-n('cold_out_c');b=n('hot_out_c')-n('cold_in_c')
                if min(a,b)<=0:raise ValueError(k)
                lm=(a-b)/math.log(a/b) if abs(a-b)>1e-8 else (a+b)/2
                v=n('removed_kw')/lm
            else:v=n(k)
            if not math.isfinite(v):raise ValueError(k)
            vals.append(v)
        return vals,None
    except (ValueError,TypeError,OverflowError,ZeroDivisionError):return None,'missing-or-invalid-feature'

def distances(X,a):
    z=(np.asarray(X)-np.array(a['mean']))/np.array(a['scale'])
    w=z@np.array(a['whitener'])
    return np.sqrt(np.sum(w*w,axis=-1))

def metrics(scores,labels,threshold):
    y=np.asarray(labels,bool);p=np.asarray(scores)>threshold
    tp=int(np.count_nonzero(y & p))
    fp=int(np.count_nonzero(~y & p))
    tn=int(np.count_nonzero(~y & ~p))
    fn=int(np.count_nonzero(y & ~p))
    ratio=lambda n,d:n/d if d else None
    return dict(tp=tp,fp=fp,tn=tn,fn=fn,precision=ratio(tp,tp+fp),recall=ratio(tp,tp+fn),
                f1=ratio(2*tp,2*tp+fp+fn),falsePositiveRate=ratio(fp,fp+tn))

def train(data,task,cols,quantile=.97,shrink=.15,on_evaluate=lambda:None):
    if task not in TASKS or not cols or len(set(cols))!=len(cols) or not set(cols)<=set(TASKS[task][1]):raise ValueError('feature selection')
    if not .90<=quantile<=.995 or not .05<=shrink<=1:raise ValueError('configuration')
    groups=[[],[],[]];abstain=[0,0,0];cuts=[];prev=''
    for r in data['rows']:
        if r['time']<=prev:raise ValueError('unordered or duplicate timestamps')
        prev=r['time'];part=0 if r['campaign']<14 else 1 if r['campaign']<19 else 2
        x,reason=features(r,task,cols)
        if reason:abstain[part]+=1;continue
        # A recovered component in an otherwise nominal load case is nominal, not an injected fault.
        groups[part].append((x,r['fixture'][task],r['mode'] in ('high','normal','low'),r['time']))
    for g in groups:
        if not g:raise ValueError('empty partition')
        cuts.append([g[0][3],g[-1][3]])
    if not cuts[0][1]<cuts[1][0]<=cuts[1][1]<cuts[2][0]:raise ValueError('split overlap')
    X=np.array([v[0] for v in groups[0] if v[2]])
    if len(X)<20:raise ValueError('insufficient reference data')
    mean=X.mean(0);sd=X.std(0)
    # A prescribed utility boundary can be constant. An explicit numerical scale is not measured noise.
    floors={'cw_m3h':1.0}
    for i,k in enumerate(cols):
        if sd[i]<1e-10:
            if k not in floors:raise ValueError('constant reference feature: '+k)
            sd[i]=floors[k]
    z=(X-mean)/sd;cov=(1-shrink)*(z.T@z/len(X))+shrink*np.eye(len(cols))
    eig,V=np.linalg.eigh(cov);W=(V*(1/np.sqrt(eig)))@V.T
    a={'algorithm':ALGORITHM,'schema':SCHEMA,'task':task,'asset':TASKS[task][0],'features':cols,'mean':mean.tolist(),'scale':sd.tolist(),'whitener':W.tolist(),'provenance':'synthetic-solver'}
    on_evaluate()
    cal=[x for x,y,healthy,_ in groups[1] if healthy]
    if len(cal)<20:raise ValueError('insufficient calibration rows')
    # Threshold calibration uses only nominal validation rows. Test never participates in fitting or eligibility.
    a['threshold']=float(np.quantile(distances(cal,a),quantile))
    val,test=[metrics(distances([v[0] for v in g],a),[v[1] for v in g],a['threshold']) for g in groups[1:]]
    gate=val['recall'] is not None and val['recall']>=.70 and val['falsePositiveRate'] is not None and val['falsePositiveRate']<=.20
    return a,dict(validation=val,test=test,validated=gate,fitRows=len(X),calibrationRows=len(cal),splitRows=[len(g) for g in groups],abstentions=abstain,periods=cuts,
                  rule='Validation fixture recall >= 0.70 and false positive rate <= 0.20. No real-plant validation.')

def infer(a,row):
    x,why=features(row,a['task'],a['features'])
    if why:return {'status':'abstained','reason':why,'asset':a['asset']}
    score=float(distances(x,a));zs=(np.array(x)-a['mean'])/a['scale']
    if not math.isfinite(score) or not np.isfinite(zs).all():return {'status':'abstained','reason':'numeric-range','asset':a['asset']}
    return dict(asset=a['asset'],status='deviation' if score>a['threshold'] else 'within-reference',score=score,threshold=a['threshold'],
                evidence=[dict(feature=a['features'][i],unit=UNITS[a['features'][i]],value=x[i],reference=a['mean'][i],standardizedDeviation=float(zs[i])) for i in np.argsort(-abs(zs))],
                interpretation='Distance from synthetic reference, not a failure diagnosis, confidence, remaining life or safety decision.')
