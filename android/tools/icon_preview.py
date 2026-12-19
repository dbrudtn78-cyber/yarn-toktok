# renders the adaptive icon vector to SVG/PNG (preview + 512px store icon)
import re,sys,subprocess,os
src=open('app/src/main/res/drawable/ic_launcher_foreground.xml',encoding='utf-8').read()
def col(c):
    c=c.lstrip('#')
    if len(c)==8: a=int(c[:2],16)/255; return '#'+c[2:], a
    return '#'+c,1
out=[]
for m in re.finditer(r'<path([^>]*)/>',src,re.S):
    a=dict(re.findall(r'android:(\w+)="([^"]*)"',m.group(1)))
    st=''
    if 'fillColor' in a: c,al=col(a['fillColor']); st+=f'fill="{c}" fill-opacity="{al}" '
    else: st+='fill="none" '
    if 'strokeColor' in a: c,al=col(a['strokeColor']); st+=f'stroke="{c}" stroke-opacity="{al}" stroke-width="{a.get("strokeWidth","1")}" stroke-linecap="round" '
    out.append(f'<path {st}d="{a["pathData"]}"/>')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="512" height="512"><rect width="108" height="108" fill="#FF9EBB"/>{"".join(out)}</svg>'
open(sys.argv[1],'w').write(svg)
