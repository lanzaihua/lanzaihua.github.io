"""Observer preflight only: does NOT check account paths or authorize rollout."""
import concurrent.futures
import datetime
import json
import subprocess
import sys

ORIGINS = {
    'main-root': 'https://lanzaihua.github.io/',
    'isolated-edge-root': 'https://qa-main-site-acceptance.four-subject-notebook-accounts.pages.dev/',
}

def check_curl(record, returncode):
    """Classify measured phases without trusting error strings or HTTP guesses."""
    def time_of(key):
        v = record.get(key, 0)
        return v if isinstance(v, (int, float)) and v >= 0 else 0
    code = record.get('http_code')
    tcp = time_of('time_connect')
    tls = time_of('time_appconnect')
    first = time_of('time_starttransfer')
    tunnel = record.get('http_connect')
    response = isinstance(code, int) and not isinstance(code, bool) and 100 <= code <= 599
    if response:
        phase = 'http-response'
    elif isinstance(tunnel, int) and tunnel >= 400:
        phase = 'proxy-connect-rejected'
    elif returncode in (5, 6):
        phase = 'name-resolution'
    elif returncode == 60:
        phase = 'tls-certificate'
    elif not tcp:
        phase = 'before-tcp-connect'
    elif not tls:
        phase = 'before-tls-complete'
    elif not first:
        phase = 'before-http-response'
    else:
        phase = 'incomplete-http-transfer'
    return {'reachable': returncode == 0 and response, 'httpStatus': code if response else None,
            'phase': phase, 'curlExit': returncode, 'tcpSeconds': tcp,
            'tlsSeconds': tls, 'firstByteSeconds': first, 'totalSeconds': time_of('time_total')}

def observe(item):
    label, url = item
    command = ['curl', '--silent', '--suppress-connect-headers', '--proto', '=https',
               '--connect-timeout', '6', '--max-time', '9', '-H', 'Cache-Control: no-cache',
               '--output', '/dev/null', '--write-out', '%{json}', url]
    try:
        proc = subprocess.run(command, check=False, capture_output=True, timeout=12)
        data = json.loads(proc.stdout)
        if not isinstance(data, dict):
            raise ValueError('invalid curl metrics')
        return {'origin': label, **check_curl(data, proc.returncode)}
    except (ValueError, subprocess.SubprocessError, OSError):
        return {'origin': label, 'reachable': False, 'httpStatus': None, 'phase': 'observer-error'}

def report(results):
    return {'purpose': 'transport-only', 'couldRunStrictGate': all(x['reachable'] for x in results),
            'authorizesDeployment': False, 'results': results,
            'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat()}

if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        evidence = report(list(pool.map(observe, ORIGINS.items())))
    print(json.dumps(evidence, indent=2))
    sys.exit(0 if evidence['couldRunStrictGate'] else 1)
