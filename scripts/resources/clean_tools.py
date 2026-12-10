#!/usr/bin/env python3
"""Clean + dedupe the Drive tools CSV into data/tools.raw.json (no link checks here).
Usage: clean_tools.py <input.csv> <out.json>
Rules: nothing is invented. Descriptions are the source text with the 'DESCRIPTION:' prefix removed.
Third-party affiliate/referral parameters are removed from links so they point to the tool's own page."""
import csv, json, re, sys
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode, unquote

TRACK = {'via','ref','ref_id','fpr','afftrack','aff','affiliate','affid','utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id','gclid','fbclid','sscid','source','pscd','pscid','irclickid','clickid','tap_a','tap_s','deal','coupon','promo','red','rfsn','sid','lmref','via_id','mbsy','fp_ref','partner','partner_id','campaign','ls','ref_code','rel'}
NOTE = []

def clean_url(u):
    u = (u or '').strip()
    if not u: return None, ''
    note = ''
    m = re.search(r'shareasale\.com/r\.cfm\?.*?urllink=([^&\s]+(?:\s+[^&\s]+)*)', u, re.I)
    if m:
        t = unquote(m.group(1)).replace(' ', '')
        u = t if re.match(r'https?://', t) else 'https://' + t
        note = 'affiliate-redirect-unwrapped'
    if not re.match(r'https?://', u): return None, 'bad-url'
    p = urlsplit(u)
    host = p.netloc.lower()
    if re.search(r'(^|\.)(shareasale|impact|partnerstack|dpbolvw|anrdoezrs|tkqlhce|jdoqocy|awin1|linksynergy|go2cloud|pntra|pxf)\.', host + '.'):
        return None, 'affiliate-redirect-unresolved'
    q = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if k.lower() not in TRACK]
    if len(q) != len(parse_qsl(p.query, keep_blank_values=True)): note = (note + ' tracking-removed').strip()
    path = p.path
    return urlunsplit((p.scheme, host, path, urlencode(q), '')), note

def canon(u):
    p = urlsplit(u); h = p.netloc.lower()
    h = h[4:] if h.startswith('www.') else h
    return h + p.path.rstrip('/') + ('?' + p.query if p.query else '')

def norm_name(n):
    return re.sub(r'[^a-z0-9]+', '', n.lower())

def clean_desc(d):
    d = re.sub(r'^\s*DESCRIPTION:\s*', '', d or '', flags=re.I)
    d = re.sub(r'\s+', ' ', d).strip()
    return d

def first_sentences(d, limit=190):
    if len(d) <= limit: return d
    cut = d[:limit]
    m = list(re.finditer(r'[.!?](\s|$)', cut))
    if m: return cut[:m[-1].end()].strip()
    return cut.rsplit(' ', 1)[0].rstrip(',;:') + '…'

rows = list(csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')))
out = {}; dropped = []
for r in rows:
    name = re.sub(r'\s+', ' ', r['Name']).strip()
    url, note = clean_url(r['URL'])
    if not url:
        dropped.append({'name': name, 'reason': note or 'no-url'}); continue
    desc = clean_desc(r['Description'])
    key = canon(url)
    nk = norm_name(name)
    rec = {'name': name, 'url': url, 'category': r['Category'].strip(), 'description': desc, 'notes': note}
    hit = out.get(key) or next((v for v in out.values() if norm_name(v['name']) == nk and urlsplit(v['url']).netloc.lower().removeprefix('www.') == urlsplit(url).netloc.lower().removeprefix('www.')), None)
    if hit:
        if len(desc) > len(hit['description']): hit['description'] = desc
        dropped.append({'name': name, 'reason': 'duplicate-of:' + hit['name']}); continue
    out[key] = rec
tools = list(out.values())
for t in tools:
    t['summary'] = first_sentences(t['description'])
json.dump({'tools': tools, 'dropped': dropped}, open(sys.argv[2], 'w'), indent=1, ensure_ascii=False)
print(len(rows), 'rows ->', len(tools), 'unique tools;', len(dropped), 'dropped')
