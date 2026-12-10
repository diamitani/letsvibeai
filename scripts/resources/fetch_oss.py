#!/usr/bin/env python3
"""Pull live facts for every repo in os-seed.json from the GitHub API. Nothing is typed by hand.
Usage: GITHUB_TOKEN=... fetch_oss.py <seed.json> <out.json>"""
import json, os, re, sys, requests, time
H = {'Authorization': 'Bearer ' + os.environ['GITHUB_TOKEN'], 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28'}
seed = json.load(open(sys.argv[1])); out = {'generated': time.strftime('%Y-%m-%d', time.gmtime()), 'categories': [], 'skipped': []}
for c in seed['categories']:
    repos = []
    for full in c['repos']:
        r = requests.get(f'https://api.github.com/repos/{full}', headers=H, timeout=20)
        if r.status_code != 200:
            out['skipped'].append({'repo': full, 'reason': f'HTTP {r.status_code}'}); continue
        j = r.json()
        if j.get('archived') or j.get('disabled'):
            out['skipped'].append({'repo': full, 'reason': 'archived'}); continue
        cm = requests.get(f'https://api.github.com/repos/{j["full_name"]}/commits?per_page=1', headers=H, timeout=20)
        last = cm.json()[0]['commit']['committer']['date'] if cm.status_code == 200 and cm.json() else j.get('pushed_at')
        lic = (j.get('license') or {}).get('spdx_id')
        repos.append({'repo': j['full_name'], 'url': j['html_url'], 'description': re.sub(r'\s+', ' ', re.sub('[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200d]', '', j.get('description') or '')).strip(), 'stars': j['stargazers_count'], 'license': lic if lic and lic != 'NOASSERTION' else None, 'language': j.get('language'), 'lastCommit': last, 'homepage': j.get('homepage') or None, 'topics': (j.get('topics') or [])[:5]})
    repos.sort(key=lambda x: -x['stars'])
    out['categories'].append({'id': c['id'], 'label': c['label'], 'blurb': c['blurb'], 'repos': repos})
json.dump(out, open(sys.argv[2], 'w'), indent=1, ensure_ascii=False)
print(sum(len(c['repos']) for c in out['categories']), 'repos;', 'skipped', out['skipped'])
