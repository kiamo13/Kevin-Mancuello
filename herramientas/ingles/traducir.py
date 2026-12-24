#!/usr/bin/env python3
"""Genera la versión en inglés (en/) a partir del HTML en español y de textos.txt.
Uso: python3 herramientas/ingles/traducir.py. Los archivos de en/ no se editan a mano."""
import html,pathlib,re,sys
AQUI=pathlib.Path(__file__).resolve().parent
P=AQUI.parents[1]
BASE='https://kiamo13.github.io/Kevin-Mancuello/'
norm=lambda t:re.sub(r'\s+',' ',html.unescape(t).replace('\xa0',' ')).strip()
T={}
for l in (AQUI/'textos.txt').read_text('utf-8').splitlines():
    if l and not l.startswith('#'):
        es,en=l.split(' ⇒ ');T[norm(es)]=en.strip()
IGUALES=set((AQUI/'iguales.txt').read_text('utf-8').splitlines())
usados,faltan=set(),{}
def tr(t,donde):
    k=norm(t)
    if k in T:
        usados.add(k);return T[k]
    if re.search(r'[A-Za-zÀ-ÿ]{2}',k) and k not in IGUALES:faltan.setdefault(k,donde)
    return None
def texto(t,donde):
    n=tr(t,donde)
    if n is None:return t
    a=re.match(r'\s*',t)[0];b=re.search(r'\s*$',t)[0]
    return a+html.escape(n,quote=False)+b
ATR=re.compile(r'\b(alt|aria-label|title|content)="([^"]*)"')
def etiqueta(t,donde):
    if t.startswith('<meta') and not re.search(r'(name|property)="(description|og:title|og:description|og:site_name|og:image:alt|twitter:title|twitter:description)"',t):return t
    def f(m):
        n=tr(m[2],donde);return m[0] if n is None else f'{m[1]}="{html.escape(n)}"'
    return ATR.sub(f,t)
def pagina(rel):
    s=(P/rel).read_text('utf-8');caso=rel.startswith('casos/')
    partes=re.split(r'(<script\b.*?</script>|<!--.*?-->|<[^>]+>)',s,flags=re.S)
    s=''.join(p if p.startswith(('<script','<!--')) else etiqueta(p,rel) if p.startswith('<') else texto(p,rel) for p in partes)
    s=s.replace('<html lang="es">','<html lang="en">')
    if caso:
        s=s.replace('"../assets/','"../../assets/').replace(', ../assets/',', ../../assets/').replace('"../favicon.svg','"../../favicon.svg')
        s=re.sub(r'(href|src)="([a-z\d]+\.(?:css|js)\?)',r'\1="../../casos/\2',s)
    else:
        s=re.sub(r'(href|src|poster|data-poster-movil|data-boceto|data-relieve)="(assets/|favicon\.svg|styles\.css|script\.js|personaje\.js|retrato-luz\.js|servicios\.js|apertura\.js|pincel\.js|piscina\.js|pedido\.js|pedido\.css|sitemap\.xml)',r'\1="../\2',s)
        s=s.replace('"jobTitle": "Diseñador Visual Sénior"','"jobTitle": "Senior Visual Designer"')
        s=s.replace('"Diseño Visual","Branding","Packaging","Ilustración Digital","Diseño de Personajes","Motion Design","Modelado 3D"','"Visual Design","Branding","Packaging","Digital Illustration","Character Design","Motion Design","3D Modeling"')
    s=s.replace('CV_Kevin-Mancuello.pdf','CV_Kevin-Mancuello_EN.pdf')   # el CV también tiene versión en inglés
    aqui=BASE+('' if rel=='index.html' else rel);alla=BASE+'en/'+('' if rel=='index.html' else rel)
    s=s.replace(f'rel="canonical" href="{aqui}"',f'rel="canonical" href="{alla}"').replace(f'property="og:url" content="{aqui}"',f'property="og:url" content="{alla}"')
    s=s.replace('content="es_PY"','content="en_US"').replace(f'"url": "{aqui}"',f'"url": "{alla}"')
    # el cambio de idioma apunta a la misma página en español
    vuelta=('../../'+rel) if caso else '../'
    s,n=re.subn(r'<a class="idioma" href="[^"]*"[^>]*>[^<]*</a>',f'<a class="idioma" href="{vuelta}" hreflang="es" lang="es" aria-label="Ver en español">ES</a>',s)
    if n!=1:sys.exit(f'{rel}: falta el cambio de idioma')
    d=P/'en'/rel;d.parent.mkdir(parents=True,exist_ok=True);d.write_text(s,'utf-8')
for r in ['index.html']+sorted('casos/'+f.name for f in (P/'casos').glob('*.html')):pagina(r)
for k,d in faltan.items():print('FALTA',d,'|',k)
for k in T.keys()-usados:print('SIN USO |',k)
sys.exit(1 if faltan else 0)
