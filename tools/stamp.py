#!/usr/bin/env python3
"""Add ?v=<content hash> to the CSS and JS links in the HTML pages.

Cloudflare tells browsers to keep CSS and JS for days, so a changed file needs a new URL
or visitors keep the old copy. Run before every commit that changes style.css or a .js file.
"""
import hashlib, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
assets = ['style.css', 'content.js', 'store.js', 'photo.js', 'app.js', 'stats.js', 'studio.js', 'challenges.js']
tags = {a: hashlib.sha1((root / a).read_bytes()).hexdigest()[:8] for a in assets}

for page in ['index.html', 'stats.html', 'studio.html', 'challenges.html']:
    path = root / page
    html = path.read_text()
    for a, v in tags.items():
        html = re.sub(rf'(["\']){re.escape(a)}(\?v=[0-9a-f]+)?(["\'])', rf'\g<1>{a}?v={v}\g<3>', html)
    path.write_text(html)
    print(page, 'stamped')
