"""Prepares the exported website in dist/ for GitHub Pages.

GitHub Pages lets browsers keep index.html for up to ten minutes, so a returning visitor can be
shown an older version of the site after an update. This script gives each build an id, writes it
to dist/version.json, and adds a small script to index.html (and the 404.html copy used for deep
links) that asks for version.json without the cache when the page opens. If the server has a newer
build, the page reloads once with ?v=<new id>, which GitHub Pages treats as a new address and
serves fresh.

Usage, after `npx expo export --platform web`: python3 scripts/add-version-check.py [dist] [base]
"""
import json
import os
import sys
import time

dist = sys.argv[1] if len(sys.argv) > 1 else 'dist'
base = sys.argv[2] if len(sys.argv) > 2 else '/myzaffah'
build = time.strftime('%Y%m%d%H%M%S', time.gmtime())

script = (
    '<script>(function(){var B=%s,K="mz-reload-";try{var u=new URL(location.href);'
    # Drop our own ?v= once this build is the one showing, so addresses stay clean.
    'if(u.searchParams.get("v")===B){u.searchParams.delete("v");history.replaceState(null,"",u.toString())}'
    'fetch(%s+"/version.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null})'
    '.then(function(v){if(!v||!v.build||v.build===B)return;'
    # Reload at most once per new build, so a stale cache can never cause a loop.
    'if(sessionStorage.getItem(K+v.build))return;sessionStorage.setItem(K+v.build,"1");'
    'var n=new URL(location.href);n.searchParams.set("v",v.build);location.replace(n.toString())})'
    '.catch(function(){})}catch(e){}})();</script>'
) % (json.dumps(build), json.dumps(base))

with open(os.path.join(dist, 'version.json'), 'w') as f:
    json.dump({'build': build}, f)

with open(os.path.join(dist, 'index.html'), encoding='utf-8') as f:
    html = f.read()
if 'mz-reload-' not in html:
    html = html.replace('<head>', '<head>' + script, 1)
for name in ('index.html', '404.html'):
    with open(os.path.join(dist, name), 'w', encoding='utf-8') as f:
        f.write(html)
open(os.path.join(dist, '.nojekyll'), 'w').close()
print('build', build)
