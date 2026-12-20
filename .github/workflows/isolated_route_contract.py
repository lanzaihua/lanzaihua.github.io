"""Pure route contract; no provider clients, credentials, or I/O."""
import re
MAIN_ORIGIN="https://lanzaihua.github.io"

PROXY='https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev'
# The proxy permits its private readiness lookup to take up to seven seconds.
# Leave time for public DNS, TLS and the edge round trip without widening the window.
CURL_TIMEOUT_SECONDS=10
PROCESS_TIMEOUT_SECONDS=12
ROUTES=(
 ('account/signup-proof','POST','content-type'),('account/register','POST','content-type'),
 ('account/login','POST','content-type'),('account/change-password','POST','authorization,content-type'),
 ('auth/logout','POST','authorization'),('notebook/meta','GET','authorization'),
 ('notebook/state','GET','authorization'),('notebook/state','PUT','authorization,content-type'),
 ('notebook/import','PUT','authorization,content-type'))


REMOUNT=('auth/exchange','POST','content-type')
OBSERVER_STEP='Observe exact public proxy routes without account credentials'

def routes_for(batch):
    if 'qaRemountScope' not in batch:
        return ROUTES
    if not (batch.get('qaRemountScope')=='inline-remount-v1' and
            batch.get('qaShareContract')=='account-share-history-v1' and
            re.fullmatch(r'[0-9a-f]{64}',batch.get('wiringContract','')) and
            type(batch.get('start')) is int and type(batch.get('end')) is int and
            batch['end']-batch['start']==3900):
        raise ValueError('invalid remote observer scope for remount route')
    return ROUTES+(REMOUNT,)

def verify_options_probe(response, method, headers):
    rows=response.decode('latin1').replace('\r\n','\n').split('\n',1)
    if not re.fullmatch(r'HTTP/\d(?:\.\d)? 204(?: .*)?',rows[0]): return False
    fields={}
    for line in rows[1].split('\n'):
        if not line: break
        key,sep,val=line.partition(':')
        if not sep: return False
        fields.setdefault(key.strip().lower(),[]).append(val.strip())
    return (fields.get('access-control-allow-origin')==[MAIN_ORIGIN] and
            fields.get('access-control-allow-methods')==[method] and
            [','.join(sorted(item.strip().lower() for item in row.split(',')))
             for row in fields.get('access-control-allow-headers',[])]==[headers] and
            not set(fields)&{'location','set-cookie','access-control-allow-credentials','x-notebook-qa-batch'})

