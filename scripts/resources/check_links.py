#!/usr/bin/env python3
"""Check every tool link. Usage: check_links.py <in.json> <out.json>
status: live (2xx/3xx final), blocked (401/403/429/999/5xx: site answered but refuses bots, kept as 'live-unverified'), dead (404/410, DNS failure, refused, timeout twice).
Also records the final URL after redirects (tracking params stripped) and whether the host changed."""
import json, sys, requests, concurrent.futures as cf, time, re
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
requests.packages.urllib3.disable_warnings()
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 LetsVibeAI-LinkCheck'
TRACK = {'via','ref','fpr','afftrack','aff','utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid'}
def strip(u):
    p = urlsplit(u); q = [(k,v) for k,v in parse_qsl(p.query, keep_blank_values=True) if k.lower() not in TRACK]
    return urlunsplit((p.scheme,p.netloc,p.path,urlencode(q),''))
def check(t):
    u = t['url']; last = None
    for attempt in range(2):
        try:
            r = requests.get(u, headers={'User-Agent': UA, 'Accept': 'text/html,*/*'}, timeout=(8, 12), allow_redirects=True, verify=False, stream=True)
            code = r.status_code; final = r.url; r.close()
            if code < 400: st = 'live'
            elif code in (401, 403, 429, 999) or code >= 500: st = 'blocked'
            else: st = 'dead'
            return {'status': st, 'code': code, 'final': strip(final), 'checked': time.strftime('%Y-%m-%d')}
        except requests.exceptions.SSLError as e: last = 'ssl'
        except requests.exceptions.ConnectionError as e: last = 'conn'
        except requests.exceptions.Timeout: last = 'timeout'
        except Exception as e: last = type(e).__name__
        time.sleep(1.5)
    return {'status': 'dead', 'code': 0, 'error': last, 'final': u, 'checked': time.strftime('%Y-%m-%d')}
import os
d = json.load(open(sys.argv[1]))
cache_p = sys.argv[2] + '.cache'
cache = json.load(open(cache_p)) if os.path.exists(cache_p) else {}
todo = [t for t in d['tools'] if t['url'] not in cache]
deadline = time.time() + float(os.environ.get('BUDGET', '95'))
def run(t):
    if time.time() > deadline: return None
    return check(t)
with cf.ThreadPoolExecutor(int(os.environ.get('THREADS','40'))) as ex:
    for t, r in zip(todo, ex.map(run, todo)):
        if r: cache[t['url']] = r
json.dump(cache, open(cache_p, 'w'))
left = [t for t in d['tools'] if t['url'] not in cache]
print('remaining', len(left))
if left: sys.exit(0)
res = [cache[t['url']] for t in d['tools']]
for t, r in zip(d['tools'], res): t['check'] = r
json.dump(d, open(sys.argv[2], 'w'), indent=1, ensure_ascii=False)
import collections
print(collections.Counter(r['status'] for r in res))
