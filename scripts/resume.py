"""Builds public/Shreya_Deshpande_Resume.pdf in the site's style. Run: python3 scripts/resume.py"""
import base64, io, re
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
out = root / 'public' / 'Shreya_Deshpande_Resume.pdf'
woff = root / 'node_modules/@fontsource-variable/chivo-mono/files/chivo-mono-latin-wght-normal.woff2'
logo = re.search(r' d="([^"]+)"', (root / 'components/Mark.tsx').read_text()).group(1)
site = 'https://shreyadeshpande.com'

def face(weight):
    # fixed-weight copies, so the PDF embeds ordinary fonts that stay selectable
    font = instancer.instantiateVariableFont(TTFont(woff), {'wght': weight})
    font.flavor = None
    buf = io.BytesIO(); font.save(buf)
    return f"@font-face{{font-family:CM;font-weight:{weight};src:url(data:font/ttf;base64,{base64.b64encode(buf.getvalue()).decode()})}}"

work = [('EpiMonitor', 'Pre-Faint interface', 'pre-faint'), ('Point of Departure', 'Brand and web design', 'point-of-departure'),
        ('NGA', 'AI training program', 'national-gallery-of-art')]
skills = ['Adobe Suite', 'Figma', 'Branding', 'Logo Design', 'User Research', 'Wireframing & Prototyping', 'SVGs', 'HTML']
jobs = [
  ('Creative & Environmental Education', 'SEEDS Blacksburg Nature Center · Blacksburg, VA', 'Nov 2026 – Present', [
    'Create nature-inspired art in a setting rooted in care for the natural world',
    'Engage children in hands-on, imaginative art-making that connects them more deeply with their environment']),
  ('Digital Services Intern · AI Research', 'National Gallery of Art · Project Management Team · Washington, D.C.', 'Jun 2026 – Aug 2026', [
    'Interned on the project management team, researching and prototyping agentic AI applications to improve operational efficiency',
    'Built and tested a prototype showing how AI agents coordinate tasks and share information across teams',
    'Researched AI use across Digital Services (8 staff interviews, 39-entry use case registry) and designed five personas by skill and experience level for an AI training program',
    'Worked within brand guidelines and government graphic standards']),
  ('Interactive Exhibit Design Assistant', 'VT Institute for Creativity, Arts, and Technology · Blacksburg, VA', 'Jan 2026 – May 2026', [
    'Designed digital and interactive components for a USDA-grant museum exhibit on soil health',
    'Guided the visual direction of graphic and illustrative elements to boost visitor engagement',
    'Supported educational outreach and public awareness for the Science Museum of Western Virginia']),
  ('UX Design Intern', 'Explanatory AI · Tysons Corner, VA', 'Aug 2025 – Mar 2026', [
    'Designed brand assets, including company logos and scalable SVGs, to establish a consistent visual identity',
    'Animated an interactive multi-agent collaboration sequence for the decision intelligence platform',
    'Wireframed and prototyped the landing page; tested the AI models',
    'Contributed to the company brand guide']),
  ('Gallery Assistant', 'Perspective Gallery at Virginia Tech · Blacksburg, VA', 'Mar 2025 – Present', [
    'Greet patrons and provide detailed information on current exhibits',
    'Assist with exhibit installation and reception setup and cleanup',
    'Lead a weekly painting workshop for students']),
  ('Graphic Design Intern', 'Ukraine Sunday School · Leeds, UK · Remote', 'Feb 2024 – Sep 2024', [
    'Built a website with curricular information, school news, and staff contacts to increase information accessibility',
    'Designed a logo in Adobe Illustrator for school merchandise']),
  ('Founder', 'Your Logo · Freelance · Virginia · Remote', 'Mar 2023 – Jan 2024', [
    'Founded a freelance logo design studio for startups across industries',
    'Delivered 100+ logos within two months of launch']),
]

def esc(t): return t.replace('&', '&amp;')
selected = ''.join(f'<p class="work"><a href="{site}/work/{slug}/">{n}</a><br>{d}</p>' for n, d, slug in work)
entries = ''.join(
    f'<section><div class="row"><h3>{esc(t)}</h3><span class="when">{when}</span></div><p class="where">{esc(where)}</p>'
    f'<ul>{"".join(f"<li>{esc(b)}</li>" for b in bullets)}</ul></section>' for t, where, when, bullets in jobs)

html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Shreya Deshpande – Resume</title><style>
{face(400)}{face(700)}
@page {{ size: letter; margin: 0; }}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fffff8; }}
body {{ width: 8.5in; height: 11in; padding: .48in .5in .4in; display: flex; flex-direction: column; overflow: hidden;
  font: 400 8.3pt/1.42 CM, monospace; color: #262625; font-variant-ligatures: none; }}
a {{ color: #434cd2; font-weight: 700; text-decoration-color: #bfbfba; text-underline-offset: 2px; }}
header {{ display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 12px; border-bottom: 1px solid #dadad4; }}
h1 {{ font-size: 17pt; line-height: 1; }}
h1 svg {{ width: 18px; height: 18px; fill: #f33a39; margin-right: 9px; vertical-align: -1px; }}
.role, h2, .when {{ color: #f33a39; }}
.role {{ font-weight: 700; }}
.cols {{ flex: 1; display: grid; grid-template-columns: 1.72in 1fr; min-height: 0; }}
aside {{ border-right: 1px solid #dadad4; padding: 12px 14px 0 0; }}
main {{ padding: 10px 0 0 16px; }}
h2 {{ font-size: 8.5pt; margin: 0 0 7px; }}
aside div {{ padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid #dadad4; }}
aside div:last-child {{ border: 0; }}
.work {{ margin-top: 7px; }}
.muted, .where {{ color: #8c8c86; }}
.title {{ font-size: 15pt; color: #acb31e; margin-bottom: 6px; }}
section {{ padding: 8px 0 8.5px; border-bottom: 1px solid #dadad4; }}
section:last-child {{ border: 0; }}
.row {{ display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }}
h3 {{ font-size: 8.5pt; }}
.when {{ white-space: nowrap; font-size: 8.5pt; }}
ul {{ list-style: none; margin-top: 2px; }}
li {{ padding-left: 11px; text-indent: -11px; }}
li::before {{ content: "– "; white-space: pre; }}
</style></head><body>
<header><h1><svg viewBox="0 0 300 302.9"><path fill-rule="evenodd" d="{logo}"/></svg>SHREYA DESHPANDE</h1><p class="role">GRAPHIC DESIGN · UX / UI DESIGN</p></header>
<div class="cols">
<aside>
<div><h2>CONTACT</h2><p>703 817 6818<br><a href="mailto:shreyad@vt.edu">shreyad@vt.edu</a></p></div>
<div><h2>PORTFOLIO</h2><p><a href="{site}">shreyadeshpande.com</a></p><p class="muted work">Selected work:</p>{selected}</div>
<div><h2>EDUCATION</h2><p><b>Virginia Tech</b><br>Graphic Design<br>Minors: HCI,<br>Advertising<br>Expected 2028<br>GPA 3.98</p></div>
<div><h2>SKILLS</h2><p>{'<br>'.join(esc(k) for k in skills).replace('Wireframing &amp; ', 'Wireframing &amp;<br>')}</p></div>
</aside>
<main><h2 class="title">Experience</h2>{entries}</main>
</div></body></html>"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 816, 'height': 1056})
    page.set_content(html); page.emulate_media(media='print'); page.evaluate('document.fonts.ready')
    used, room = page.evaluate("[document.querySelector('main').scrollHeight, document.querySelector('.cols').clientHeight]")
    assert used <= room, f'does not fit on one page: {used} > {room}'
    print(f'fits: {used} of {room}px')
    page.pdf(path=str(out), prefer_css_page_size=True, print_background=True, tagged=True)
    browser.close()
