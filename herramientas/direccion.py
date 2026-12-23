#!/usr/bin/env python3
"""Cambia la dirección del sitio y rehace las páginas puente de preview/.
Uso: python3 herramientas/direccion.py [https://kevinmancuello.pages.dev/]
Sin dirección solo rehace los puentes. Al cambiarla, después: node cv/build.js y node cv/build.js en."""
import pathlib,re,shutil,subprocess,sys
R=pathlib.Path(__file__).resolve().parents[1]
T=R/'herramientas/ingles/traducir.py'
vieja=re.search(r"^BASE='(.+?)'",T.read_text('utf-8'),re.M)[1]
nueva=(sys.argv[1].rstrip('/')+'/') if len(sys.argv)>1 else vieja
if not re.match(r'https://[^/\s]+/',nueva):sys.exit('La dirección tiene que empezar con https://')
paginas=[R/'index.html',*sorted((R/'casos').glob('*.html'))]
corta=lambda u:u.removeprefix('https://').rstrip('/')
if nueva!=vieja:
    for f in [T,R/'robots.txt',R/'sitemap.xml',R/'README.md',R/'interaction-preview/index.html',*paginas,*sorted((R/'cv').glob('*.html'))]:
        s=f.read_text('utf-8')
        f.write_text(s.replace(vieja,nueva).replace(corta(vieja),corta(nueva)),'utf-8')
subprocess.run([sys.executable,str(T)],check=True)
# preview/ fue la dirección hasta la v200 y circula en el CV y en LinkedIn: cada página vieja lleva a la nueva
shutil.rmtree(R/'preview',ignore_errors=True)
for f in paginas+[R/'en'/p.relative_to(R) for p in paginas]:
    rel=f.relative_to(R).as_posix();s=f.read_text('utf-8')
    sale='../'*(rel.count('/')+1)
    destino=sale+rel.removesuffix('index.html')
    lang=re.search(r'<html lang="(\w+)"',s)[1]
    cabeza='\n'.join('  '+m for m in re.findall(r'<title>.*?</title>|<meta (?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>|<link rel="canonical"[^>]*>',s,re.S))
    aviso,entrar=('This page has moved.','Go to the portfolio') if lang=='en' else ('Esta página se mudó.','Ir al portfolio')
    d=R/'preview'/rel;d.parent.mkdir(parents=True,exist_ok=True)
    d.write_text(f'''<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
{cabeza}
  <script>location.replace('{destino}'+location.search+location.hash);</script>
  <meta http-equiv="refresh" content="0; url={destino}">
  <link rel="icon" type="image/svg+xml" href="{sale}favicon.svg">
  <style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#231F46;color:#F4F2ED;font:400 16px/1.5 system-ui,sans-serif}}a{{color:#84FF00}}</style>
</head>
<body>
  <p>{aviso} <a href="{destino}">{entrar}</a></p>
</body>
</html>
''','utf-8')
