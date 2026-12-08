# Baut die Social-Media-Bilder als HTML (social.html). Danach: node render.cjs
import re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
seal = {l: open(f'seal-{l}.svg').read() for l in ['1','2','3','R']}
LOOP_D = "M100 50 C 84 22, 66 12, 50 12 C 26 12, 11 30, 11 50 C 11 70, 26 88, 50 88 C 66 88, 84 78, 100 50 C 116 22, 134 12, 150 12 C 174 12, 189 30, 189 50 C 189 70, 174 88, 150 88 C 134 88, 116 78, 100 50 Z"
def loop(stroke='#B5E34B', dot='#FFFFFF', sw=21, cls=''):
    return f'<svg class="{cls}" viewBox="-4 -4 212 108" overflow="visible"><path d="{LOOP_D}" fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/><circle cx="189" cy="50" r="12.5" fill="{dot}"/></svg>'
def wm(color='#fff', dot='#B5E34B'):
    return f'<span class="wm" style="color:{color}">NEXL<svg viewBox="-4 -4 212 108"><path d="{LOOP_D}"/><circle cx="189" cy="50" r="12.5" fill="{dot}" style="stroke:none"/></svg>P</span>'
def uniq(svg, p):
    return re.sub(r'(id="|href="#)sp(\d)', lambda m: f'{m.group(1)}{p}sp{m.group(2)}', svg)

css = """
@font-face { font-family: 'Bricolage Grotesque'; src: url(../../../public/fonts/bricolage-latin.woff2) format('woff2'); font-weight: 200 800 }
@font-face { font-family: M; src: url(../../../public/fonts/plexmono-500-latin.woff2) format('woff2'); font-weight: 500 }
:root { --ink:#14261C; --lime:#B5E34B; --leaf:#2E7D4F; --data:#0303B0; --mist:#EEF3E6 }
* { box-sizing: border-box; margin:0 }
body { font-family: 'Bricolage Grotesque', Arial, sans-serif; color: var(--ink); background:#888 }
.f { position: relative; overflow: hidden; margin: 20px }
.eyebrow { font-family: M, monospace; letter-spacing: .1em; text-transform: uppercase }
.wm { display: inline-flex; align-items: baseline; font-weight: 800; letter-spacing: -0.035em; line-height: 1; white-space: nowrap }
.wm svg { height: .78em; width: 1.53em; margin: 0 .06em 0 .03em; overflow: visible }
.wm path { fill: none; stroke: currentColor; stroke-width: 21; stroke-linejoin: round }
u { text-decoration: underline; text-decoration-color: var(--lime); text-decoration-thickness: .26em; text-underline-offset: -.1em; text-decoration-skip-ink: none }
.seal { width: 100%; height: 100% }
"""
frames = []
# 1 Avatar master
for size in [1080, 400, 320, 256, 200]:
    frames.append((f'avatar-{size}', size, size, f'''<div style="width:100%;height:100%;background:var(--ink);display:grid;place-items:center">
      <div style="width:62%;transform:translateX(-2.5%)">{loop()}</div></div>'''))
# 2 LinkedIn company cover 1512x256
frames.append(('linkedin-cover-1512x256', 1512, 256, f'''<div style="width:100%;height:100%;background:var(--ink);color:#EAF2E3">
  <img src="../../../public/bilder/fotos/industriebatterien-pruefung-1600.webp" style="position:absolute;object-fit:cover;left:880px;top:0;width:632px;height:256px;object-position:50% 40%"><div style="position:absolute;left:880px;top:0;width:632px;height:256px;background:linear-gradient(90deg,#14261C 0%,rgba(20,38,28,.55) 45%,rgba(20,38,28,.15) 100%)"></div>
  <div style="position:absolute;left:360px;top:52px">
    <div class="eyebrow" style="font-size:15px;color:var(--lime)">Built for Recycling · nexloop.eu</div>
    <div style="font-size:44px;font-weight:700;letter-spacing:-.015em;margin-top:14px;line-height:1.05">Jede Batterie kennt ihren <u>Weg&nbsp;zurück.</u></div>
    <div style="font-size:21px;font-weight:500;margin-top:16px;color:#A3B3A8">Das Siegel für recyclingfähige Batterien.</div>
  </div>
  <div style="position:absolute;left:1180px;top:38px;width:180px;height:180px">{uniq(seal["3"],"c")}</div>
</div>'''))
# 3 LinkedIn personal banner 1584x396 (team)
frames.append(('linkedin-team-banner-1584x396', 1584, 396, f'''<div style="width:100%;height:100%;background:#fff">
  <img src="../../../public/bilder/fotos/recyclinganlage-foerderband-1600.webp" style="position:absolute;object-fit:cover;left:1080px;top:0;width:504px;height:396px">
  <div style="position:absolute;left:1080px;top:0;width:180px;height:396px;background:linear-gradient(90deg,#fff,rgba(255,255,255,0))"></div>
  <div style="position:absolute;left:1180px;top:40px;width:330px;height:330px;border-radius:50%;background:var(--lime);opacity:.0"></div>
  <div style="position:absolute;left:1150px;top:88px;width:220px;height:220px;border-radius:50%;box-shadow:0 0 0 18px var(--lime)">{uniq(seal["2"],"t")}</div>
  <div style="position:absolute;left:430px;top:66px">
    <div style="font-size:44px">{wm('#14261C')}</div>
    <div style="font-size:50px;font-weight:800;letter-spacing:-.02em;margin-top:26px;line-height:1.04">Jede Batterie kennt<br>ihren <u>Weg zurück.</u></div>
    <div class="eyebrow" style="font-size:16px;margin-top:22px;color:var(--leaf)">Siegel „Built for Recycling“ · nexloop.eu</div>
  </div>
</div>'''))
# 4 Instagram highlight covers
battery = '''<svg viewBox="0 0 200 200" fill="none" stroke="#B5E34B" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"><rect x="22" y="58" width="142" height="84" rx="14"/><path d="M164 84 h14 v32 h-14"/><path d="M48 82 v36 M72 82 v36 M96 82 v36" stroke-width="14"/></svg>'''
book = '''<svg viewBox="0 0 200 200" fill="none" stroke="#B5E34B" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"><path d="M100 56 C 80 42, 50 40, 24 46 V 152 C 50 146, 80 148, 100 162 C 120 148, 150 146, 176 152 V 46 C 150 40, 120 42, 100 56 Z"/><path d="M100 56 V 162"/></svg>'''
def hl(name, inner):
    frames.append((f'instagram-highlight-{name}', 1080, 1920, f'''<div style="width:100%;height:100%;background:var(--ink);display:grid;place-items:center">
      <div style="width:520px;height:520px;display:grid;place-items:center">{inner}</div></div>'''))
hl('akku-check', f'<div style="width:440px">{battery}</div>')
hl('siegel', f'<div style="width:500px;height:500px">{uniq(seal["1"],"h")}</div>')
hl('wissen', f'<div style="width:420px">{book}</div>')
hl('ueber-uns', f'<div style="width:470px">{loop()}</div>')

# 5 Post templates
frames.append(('vorlage-instagram-akku-check-1080x1350', 1080, 1350, f'''<div style="width:100%;height:100%;background:var(--mist);padding:84px 80px">
  <div class="eyebrow" style="font-size:24px;color:var(--leaf)">Akku-Check · 1 Frage</div>
  <div style="font-size:92px;font-weight:800;letter-spacing:-.025em;line-height:.98;margin-top:26px">Zwei Akkus.<br>Gleich stark.<br><u>Welchen nimmst du?</u></div>
  <div style="position:absolute;left:80px;right:80px;top:560px;display:grid;grid-template-columns:1fr 1fr;gap:36px">
    <div style="background:#fff;border-radius:28px;padding:40px 36px;height:420px;position:relative">
      <div style="width:190px">{battery.replace('#B5E34B','#14261C')}</div>
      <div style="font-size:44px;font-weight:800;margin-top:18px">Akku A</div>
      <div class="eyebrow" style="font-size:20px;margin-top:10px;color:#5C6B62">500 Wh</div>
    </div>
    <div style="background:#fff;border-radius:28px;padding:40px 36px;height:420px;position:relative;outline:5px solid var(--lime)">
      <div style="width:190px">{battery.replace('#B5E34B','#14261C')}</div>
      <div style="font-size:44px;font-weight:800;margin-top:18px">Akku B</div>
      <div class="eyebrow" style="font-size:20px;margin-top:10px;color:#5C6B62">500 Wh · recyclingfähig</div>
      <div style="position:absolute;right:26px;top:26px;width:130px;height:130px">{uniq(seal["2"],"p")}</div>
    </div>
  </div>
  <div style="position:absolute;left:80px;bottom:72px;right:80px;display:flex;justify-content:space-between;align-items:center">
    <div style="background:var(--ink);color:#EAF2E3;border-radius:999px;padding:20px 34px;font-size:30px;font-weight:700;display:flex;gap:16px;align-items:center"><i style="width:16px;height:16px;border-radius:50%;background:var(--lime)"></i>Abstimmen: Link in Bio</div>
    <div style="font-size:34px">{wm('#14261C')}</div>
  </div>
</div>'''))
frames.append(('vorlage-instagram-wissen-1080x1350', 1080, 1350, f'''<div style="width:100%;height:100%;background:var(--ink);color:#EAF2E3;padding:84px 80px">
  <img src="../../../public/bilder/fotos/rundzellen-nah-1600.webp" style="position:absolute;object-fit:cover;left:0;top:0;width:1080px;height:560px"><div style="position:absolute;left:0;top:0;width:1080px;height:562px;background:linear-gradient(180deg,rgba(20,38,28,.55) 0%,rgba(20,38,28,.35) 45%,#14261C 100%)"></div>
  <div style="position:relative"><div class="eyebrow" style="font-size:24px;color:var(--lime)">Wissen · EU-Batterieverordnung</div>
  <div style="font-size:84px;font-weight:800;letter-spacing:-.025em;line-height:1;margin-top:26px">Ab 2031 muss<br>Rezyklat in<br><u>neue Batterien.</u></div></div>
  <div style="position:absolute;left:80px;right:80px;top:560px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
    {''.join(f'<div style="border-top:3px solid var(--lime);padding-top:22px"><div style="font-size:120px;font-weight:800;letter-spacing:-.03em;line-height:1">{v}<span style="font-size:60px">&#8239;%</span></div><div class="eyebrow" style="font-size:24px;margin-top:12px;color:#A3B3A8">{n}</div></div>' for v,n in [('16','Kobalt'),('6','Lithium'),('6','Nickel')])}
  </div>
  <div style="position:absolute;left:80px;top:900px;font-size:30px;line-height:1.35;color:#C9D6CC;max-width:860px">Mindestanteil recycelter Stoffe ab 18. August 2031 in E-Auto-, Starter- und Industriebatterien über 2&nbsp;kWh.</div>
  <div style="position:absolute;left:80px;bottom:72px;right:80px;display:flex;justify-content:space-between;align-items:flex-end">
    <div class="eyebrow" style="font-size:18px;color:#8FA196">Quelle: VO (EU) 2023/1542, Art. 8</div>
    <div style="font-size:34px">{wm('#EAF2E3')}</div>
  </div>
</div>'''))
frames.append(('vorlage-instagram-foto-1080x1350', 1080, 1350, f'''<div style="width:100%;height:100%;background:var(--ink);color:#EAF2E3">
  <img src="../../../public/bilder/fotos/akku-sammelbox-1600.webp" style="position:absolute;object-fit:cover;left:0;top:0;width:1080px;height:1350px;object-position:40% 50%">
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,38,28,0) 30%,rgba(20,38,28,.85) 62%,#14261C 100%)"></div>
  <div style="position:absolute;left:80px;right:80px;bottom:200px">
    <div class="eyebrow" style="font-size:24px;color:var(--lime)">Akku-Wissen</div>
    <div style="font-size:92px;font-weight:800;letter-spacing:-.025em;line-height:.98;margin-top:22px">Wohin mit dem<br><u>alten Akku?</u></div>
  </div>
  <div style="position:absolute;left:80px;bottom:72px;right:80px;display:flex;justify-content:space-between;align-items:center">
    <div style="background:var(--lime);color:var(--ink);border-radius:999px;padding:18px 32px;font-size:28px;font-weight:700">Mehr im Link in Bio</div>
    <div style="font-size:34px">{wm('#EAF2E3')}</div>
  </div>
</div>'''))
frames.append(('vorlage-linkedin-post-1200x627', 1200, 627, f'''<div style="width:100%;height:100%;background:#fff;padding:64px 70px">
  <img src="../../../public/bilder/fotos/e-auto-batteriekomponenten-1600.webp" style="position:absolute;object-fit:cover;left:780px;top:0;width:420px;height:627px">
  <div style="position:absolute;left:690px;top:404px;width:170px;height:170px;border-radius:50%;box-shadow:0 0 0 14px var(--lime)">{uniq(seal["3"],"l")}</div>
  <div class="eyebrow" style="font-size:18px;color:var(--leaf)">Batteriepass · ab 18.02.2027</div>
  <div style="font-size:58px;font-weight:800;letter-spacing:-.02em;line-height:1.02;margin-top:20px;max-width:680px">Der Batteriepass sagt,<br>was drin ist. Wir sagen,<br><u>wie es rausgeht.</u></div>
  <div style="font-size:24px;line-height:1.35;margin-top:26px;max-width:600px;color:#3E4D44">Bindertyp, Dotierung, Zellaufbau: die Daten, mit denen ein Recycler seine Anlage je Charge einstellt.</div>
  <div style="position:absolute;left:70px;bottom:50px;font-size:30px">{wm('#14261C')}</div>
</div>'''))

html = '<!doctype html><html><head><meta charset="utf-8"><style>'+css+'</style></head><body>' + ''.join(f'<div class="f" id="{n}" style="width:{w}px;height:{h}px">{c}</div>' for n,w,h,c in frames) + '</body></html>'
open('social.html','w').write(html)
open('frames.txt','w').write('\n'.join(n for n,_,_,_ in frames))
