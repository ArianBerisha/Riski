import hashlib,json,sqlite3,time,uuid
from pathlib import Path

def dump(x):return json.dumps(x,allow_nan=False,sort_keys=True,separators=(',',':'))
def digest(s):return hashlib.sha256(s.encode()).hexdigest()

class Store:
    def __init__(self,path):
        self.path=Path(path);self.path.parent.mkdir(parents=True,exist_ok=True)
        with self.db() as c:
            c.executescript('''CREATE TABLE IF NOT EXISTS datasets(id TEXT PRIMARY KEY,body TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY, task TEXT, dataset TEXT, config TEXT, state TEXT, created REAL, result TEXT, error TEXT);
            CREATE TABLE IF NOT EXISTS versions(id TEXT PRIMARY KEY, task TEXT, run TEXT UNIQUE, body TEXT, sha TEXT, created REAL);
            CREATE TABLE IF NOT EXISTS active(task TEXT PRIMARY KEY, version TEXT);
            CREATE TABLE IF NOT EXISTS changes(ts REAL, task TEXT, previous TEXT, version TEXT);''')
            c.execute("UPDATE runs SET state='interrupted',error='Training service restarted' WHERE state IN ('queued','training','evaluation')")
    def db(self):
        c=sqlite3.connect(self.path,timeout=10);c.row_factory=sqlite3.Row;return c
    def dataset(self,data):
        body=dump(data);k='ds-'+digest(body)[:20]
        with self.db() as c:c.execute('INSERT OR IGNORE INTO datasets VALUES (?,?)',(k,body))
        return k
    def load(self,k):
        with self.db() as c:r=c.execute('SELECT body FROM datasets WHERE id=?',(k,)).fetchone()
        if not r:raise KeyError('unknown dataset')
        return json.loads(r[0])
    def queue(self,k,task,config):
        with self.db() as c:
            c.execute('BEGIN IMMEDIATE')
            if not c.execute('SELECT 1 FROM datasets WHERE id=?',(k,)).fetchone():raise KeyError('unknown dataset')
            if c.execute("SELECT 1 FROM runs WHERE state IN ('queued','training','evaluation')").fetchone():raise ValueError('training already in progress')
            run=uuid.uuid4().hex;c.execute('INSERT INTO runs VALUES (?,?,?,?,?,?,NULL,NULL)',(run,task,k,dump(config),'queued',time.time()))
        return run
    def state(self,id,state,result=None,error=None):
        with self.db() as c:c.execute('UPDATE runs SET state=?,result=?,error=? WHERE id=?',(state,dump(result) if result else None,error,id))
    def register(self,id):
        with self.db() as c:
            c.execute('BEGIN IMMEDIATE');r=c.execute('SELECT * FROM runs WHERE id=?',(id,)).fetchone()
            if not r:raise KeyError('unknown run')
            if r['state']!='validated':raise ValueError('a validated, unregistered run is required')
            v=c.execute('SELECT COUNT(*) FROM versions WHERE task=?',(r['task'],)).fetchone()[0]+1
            k=r['task']+'-v'+str(v);body=r['result']
            c.execute('INSERT INTO versions VALUES (?,?,?,?,?,?)',(k,r['task'],id,body,digest(body),time.time()));c.execute("UPDATE runs SET state='registered' WHERE id=?",(id,))
        return k
    def activate(self,id):
        with self.db() as c:
            c.execute('BEGIN IMMEDIATE');r=c.execute('SELECT * FROM versions WHERE id=?',(id,)).fetchone()
            if not r:raise KeyError('unknown version')
            if digest(r['body'])!=r['sha'] or not json.loads(r['body'])['evaluation']['validated']:raise ValueError('artifact verification failed')
            old=c.execute('SELECT version FROM active WHERE task=?',(r['task'],)).fetchone()
            c.execute('INSERT OR REPLACE INTO active VALUES (?,?)',(r['task'],id));c.execute('INSERT INTO changes VALUES (?,?,?,?)',(time.time(),r['task'],old[0] if old else None,id))
        return id
    def deployed(self,task):
        with self.db() as c:r=c.execute('SELECT v.* FROM versions v JOIN active a ON a.version=v.id WHERE a.task=?',(task,)).fetchone()
        if not r:raise KeyError('no active model')
        if digest(r['body'])!=r['sha']:raise ValueError('artifact verification failed')
        return r['id'],r['sha'],json.loads(r['body'])
    def overview(self):
        with self.db() as c:
            runs=[];versions=[];active=dict(c.execute('SELECT task,version FROM active'))
            for r in c.execute('SELECT * FROM runs ORDER BY created DESC LIMIT 100'):
                obj=dict(r);res=json.loads(obj.pop('result') or '{}');obj.update(config=json.loads(obj['config']),evaluation=res.get('evaluation'),duration=res.get('durationSeconds'));runs.append(obj)
            for r in c.execute('SELECT * FROM versions ORDER BY created DESC'):
                obj=dict(r);res=json.loads(obj.pop('body'));obj.update(state='active' if active.get(r['task'])==r['id'] else 'registered',dataset=res['dataset'],features=res['artifact']['features'],evaluation=res['evaluation'],target='local-loopback');versions.append(obj)
            return dict(runs=runs,versions=versions,active=active,changes=[dict(r) for r in c.execute('SELECT * FROM changes ORDER BY ts DESC LIMIT 30')])
