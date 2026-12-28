"""Pure route inventory and response checks, no I/O, no deployment authority."""
import re
MAIN="https://lanzaihua.github.io"
EDGE="https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev"
A='a'*64;G='12345678-1234-1234-1234-123456789abc'
ACCOUNT=[("POST","/v1/account/"+x,"content-type") for x in ('signup-proof','register','login')]
ACCOUNT += [("POST","/v1/account/change-password","authorization,content-type"),("POST","/v1/auth/logout","authorization")]
ACCOUNT += [(m,'/v1/notebook/'+p,'authorization' if m=='GET' else 'authorization,content-type') for m,p in [('GET','meta'),('GET','state'),('PUT','state'),('PUT','import'),('GET','restore'),('PUT','restore'),('GET','trash'),('POST','trash'),('POST','trash/restore'),('POST','trash/purge'),('POST','share-history/check'),('POST','ai/relay')]]
P='/v1/notebook/attachments/'+A
ACCOUNT += [(m,p,'authorization' if m=='GET' else 'authorization,content-type') for m,p in [('GET',P),('POST',P),('GET',P+'/'+G+'/parts/0'),('PUT',P+'/'+G+'/parts/0'),('POST',P+'/'+G+'/finish')]]
ACCOUNT += [('POST','/v1/account/delete','authorization,content-type')]
SHARE=[(m,'/test/api/shortlink'+p,h) for m,p,h in [('GET','/v1/challenge',''),('POST','/v1/shares','content-type'),('GET','/v1/shares/abcdefghi',''),('DELETE','/v1/shares/abcdefghi','authorization'),('GET','/v1/shares/abcdefghi/status','authorization')]]
ROUTES=tuple(sorted(ACCOUNT+SHARE))
assert len(ACCOUNT)==23 and len(SHARE)==5 and len(set(ROUTES))==28
def headers(raw):
 if len(raw)>16384:raise ValueError('oversize')
 lines=raw.decode('latin1').replace('\r\n','\n').strip().split('\n')
 m=re.fullmatch(r'HTTP/\d(?:\.\d)? (\d{3})(?: .*)?',lines[0])
 if not m:raise ValueError('status')
 d={}
 for l in lines[1:]:
  k,sep,v=l.partition(':')
  if not sep:raise ValueError('ambiguous headers')
  d.setdefault(k.strip().lower(),[]).append(v.strip())
 return int(m[1]),d
def check(raw,route,opened):
 if route not in ROUTES:return False
 try:status,h=headers(raw)
 except (ValueError,UnicodeError):return False
 if set(h)&{'location','set-cookie','access-control-allow-credentials','x-notebook-qa-wiring','x-notebook-qa-batch'}:return False
 if not opened:return status==404 and 'access-control-allow-origin' not in h and h.get('cache-control') in (['no-store'],['private, no-store'])
 m,p,requested=route
 if status!=204 or h.get('access-control-allow-origin')!=[MAIN] or h.get('access-control-allow-methods')!=[m]:return False
 if len(h.get('access-control-allow-headers',[]))!=1:return False
 allowed=','.join(sorted(v.strip().lower() for v in h['access-control-allow-headers'][0].split(',')))
 return allowed==('accept,authorization,content-type' if p.startswith('/test/api/shortlink/') else requested)
