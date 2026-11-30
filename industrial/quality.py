import math
from datetime import datetime
from .learning import SCHEMA

def validate(d):
    channels=d['channels'];rows=d['rows']
    if not channels or not rows or d['schema']!=SCHEMA or d['provenance']!='synthetic-solver':raise ValueError('dataset contract')
    if len(rows)!=24*64 or d['intervalSeconds']!=86400:raise ValueError('unexpected campaign shape')
    previous=None
    for i,r in enumerate(rows):
        if (r['project'],r['provenance'],r['schema'])!=(d['project'],d['provenance'],d['schema']):raise ValueError('mixed stream')
        if r['campaign']!=i//64 or set(r['signals'])!=set(channels):raise ValueError('campaign or feature mismatch')
        ts=datetime.fromisoformat(r['time'].replace('Z','+00:00'))
        if ts.tzinfo is None or previous and (ts-previous).total_seconds()!=86400:raise ValueError('sampling mismatch')
        previous=ts
        if any(v is not None and (type(v) not in (int,float) or not math.isfinite(v)) for v in r['signals'].values()):raise ValueError('non-finite signal')
    return d
