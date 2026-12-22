#!/usr/bin/env python3
"""Збирає гру в один файл для комп'ютера: python3 build-pc.py [куди.html]. Скрипти й шрифт усередині, інтернет не потрібен."""
import base64, pathlib, re, sys, urllib.request
D = pathlib.Path(__file__).parent
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'curl/8'}), timeout=30).read()
s = (D / 'index.html').read_text(encoding='utf8')
link = re.search(r'<link rel="stylesheet" href="([^"]+)">', s)
css = get(link[1]).decode()
css = re.sub(r'url\((https:[^)]+)\)', lambda m: 'url(data:font/ttf;base64,' + base64.b64encode(get(m[1])).decode() + ')', css)
s = s.replace(link[0], '<style>' + css + '</style>')
s = re.sub(r'<link rel="preconnect"[^>]*>\n?', '', s)
s = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (D / m[1]).read_text(encoding='utf8').replace('</script', '<\\/script') + '</script>', s)
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'khata-pc.html')
out.write_text(s, encoding='utf8')
print(out, len(s) // 1024, 'КБ')
