"""Run from a full checkout: python tools/audit_portfolio.py [--original-logo path]. Read-only."""
import argparse,collections,hashlib,json,re,subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit,unquote
root=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--original-logo',type=Path);args=ap.parse_args()
# Audit tracked files, not private developer files, caches or .git.
files=[root/n for n in subprocess.check_output(['git','-C',str(root),'ls-files','-z']).decode().split('\0') if n];tracked=set(files);print('Tracked files by extension:',dict(sorted(collections.Counter(p.suffix for p in files).items())))
issues=[];refs=[]
def local(parent,ref):
 u=urlsplit(ref);return None if u.scheme or u.netloc or not u.path else (parent/unquote(u.path)).resolve()
class Links(HTMLParser):
 def handle_starttag(self,tag,attrs):
  for key,val in attrs:
   if key in ['src','href'] and val:
    dest=local(p.parent,val)
    if dest is not None and dest not in tracked:issues.append(f'{p.relative_to(root)}: missing {val}')
for p in files:
 if p.suffix.lower() not in ['.html','.mjs','.js','.css','.json','.md','.txt','.py','.yml','.webmanifest']:continue
 text=p.read_text(errors='replace');refs.extend(f'{p.relative_to(root)}:{i}' for i,line in enumerate(text.splitlines(),1) if 'engineering.html' in line)
 if p.parent==root and p.suffix=='.html':Links().feed(text)
 if p.is_relative_to(root/'src') and p.suffix=='.mjs':
  for rel in re.findall(r'''(?:from\s*|import\s*(?:\(\s*)?)["'](\.[^"']+)["']''',text):
   if local(p.parent,rel) not in tracked:issues.append(f'{p.relative_to(root)}: missing module {rel}')
print('All engineering.html references (historical docs, tests, redirect and service-worker entries may be intentional):\n'+'\n'.join(refs))
media=json.loads((root/'content/media.json').read_text());ed=[json.loads((root/f'content/portfolio/{lang}.json').read_text()) for lang in ['de','en']]
for key,item in media.items():
 if not item.get('alt',{}).keys()>={'de','en'}:issues.append(f'{key}: missing bilingual alt')
 if item['path'] and (not item['path'].startswith('assets/') or root/item['path'] not in tracked):issues.append(f'{key}: missing/untracked image {item["path"]}')
logo=root/media['logo']['path'];expected=args.original_logo.read_bytes() if args.original_logo else None
if logo.exists() and expected is not None and logo.read_bytes()!=expected:issues.append('Logo differs from supplied original')
if logo.exists():print('Logo SHA-256:',hashlib.sha256(logo.read_bytes()).hexdigest())
for c in ed:
 for n in c['navigation']:
  if n['href'].startswith('engineering.html') or local(root,n['href']) not in tracked:issues.append('Bad nav destination '+n['href'])
 for key,page in c['pages'].items():
  if page.get('media') and page['media'] not in media:issues.append(f'{key}: unknown media slot')
  ids={s['id'] for s in page['sections']}
  for x in [page,*page['sections']]:
   dest=x.get('href','');ref=local(root,dest)
   if ref is not None and ref not in tracked:issues.append('Missing content target '+dest)
   if dest.startswith('#') and dest[1:] not in ids:issues.append('Missing chapter '+dest)
for issue in issues:print('ERROR:',issue)
raise SystemExit(bool(issues))
