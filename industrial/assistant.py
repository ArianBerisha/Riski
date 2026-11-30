"""Optional local language-model evidence planner. Never forwards generated prose or numbers."""
import http.client,json,os

def plan(question,facts,local=False):
    q=question.lower()
    topic='source' if any(k in q for k in ('quelle','source','version','dataset')) else 'limits' if any(k in q for k in ('limit','grenz','safe','sicher','rul')) else 'deviation'
    keys=[x['feature'] for x in facts.get('evidence',[])]
    result={'topic':topic,'features':keys[:3],'generator':'structured-template','warning':None}
    if not local:return result
    if os.environ.get('RISKI_LOCAL_LLM')!='Qwen3-0.6B':
        return result|{'warning':'local-model-not-enabled'}
    conn=http.client.HTTPConnection('127.0.0.1',8080,timeout=8)
    try:
        body={'model':'Qwen3-0.6B','temperature':0,'max_tokens':100,'stream':False,'response_format':{'type':'json_object'},
              'messages':[{'role':'system','content':'Select evidence for an explanation. Return JSON with topic source, deviation or limits, and features, a subset of supplied feature keys. Do not invent facts or actions. /no_think'},
                          {'role':'user','content':json.dumps({'question':question,'finding':facts})}]}
        conn.request('POST','/v1/chat/completions',json.dumps(body),{'Content-Type':'application/json'})
        resp=conn.getresponse();raw=resp.read(16385)
        if resp.status!=200 or len(raw)>16384:raise ValueError('local model unavailable')
        return checked_plan(json.loads(json.loads(raw)['choices'][0]['message']['content']),keys)
    except (OSError,ValueError,TypeError,KeyError,IndexError,http.client.HTTPException):
        return result|{'warning':'invalid-or-unavailable-local-model'}
    finally:conn.close()

def checked_plan(obj,keys):
    if not isinstance(obj,dict) or set(obj)!={'topic','features'} or obj['topic'] not in ('source','deviation','limits'):raise ValueError('invalid plan')
    fields=obj['features']
    if not isinstance(fields,list) or len(fields)>len(keys) or any(x not in keys for x in fields):raise ValueError('unbound evidence')
    return {'topic':obj['topic'],'features':list(dict.fromkeys(fields)),'generator':'local-Qwen3-0.6B-evidence-plan','warning':None}
