# Builds about.html and faq.html from index.html's shared header and mobile bar,
# and keeps the footer identical on every page.  Run:  python build_pages.py
import json, re, io

SITE = "site/"
idx = open(SITE + "index.html", encoding="utf8").read()

def block(src, start, end):
    a = src.index(start); b = src.index(end, a) + len(end)
    return src[a:b]

header = block(idx, '<header class="site-header">', "</header>")
mobile = block(idx, '<div class="mobile-bar">', "</div>\n")
loader_free_header = header.replace('href="#film"', 'href="./#film"').replace('href="#prices"', 'href="./#prices"')

ARROW = '<svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>'
BOOK = f'<span class="btn-track"><button class="btn" type="button" data-book="">{ARROW}<span class="btn-label" data-i18n="cta.schedule">Schedule an appointment</span></button></span>'

FOOTER = '''<footer class="site-footer">
  <hr class="rule">
  <a class="foot-logo" href="./" aria-label="Canadian Legacy Auto and Tire Service, home"><img src="img/logo-badge.png" width="480" height="286" alt="Canadian Legacy Auto &amp; Tire Service" loading="lazy"></a>
  <div class="foot-grid">
    <div>
      <h3 data-i18n="f.pages">Pages</h3>
      <a href="./" data-i18n="f.home">Home</a>
      <a href="tires.html" data-i18n="nav.tires">Tires</a>
      <a href="./#prices" data-i18n="nav.pricing">Pricing</a>
      <a href="about.html" data-i18n="nav.about">About</a>
      <a href="faq.html" data-i18n="nav.faq">FAQ</a>
    </div>
    <div>
      <h3 data-i18n="c.visit">Visit</h3>
      <a href="https://www.google.com/maps/search/?api=1&query=10+Cariboo+Ave+Toronto+ON+M6P+3T6" target="_blank" rel="noopener">10 Cariboo Ave, Toronto, ON M6P 3T6</a>
      <p data-i18n="c.hours1">Mon to Fri 8AM to 6PM</p>
      <p data-i18n="c.hours2">Sat 9AM to 4PM. Sun closed.</p>
    </div>
    <div>
      <h3 data-i18n="f.contact">Contact</h3>
      <a href="tel:+16473343628">(647) 334-3628</a>
      <a href="mailto:canadianlegacyauto@gmail.com">canadianlegacyauto@gmail.com</a>
    </div>
    <div>
      <h3 data-i18n="f.follow">Follow</h3>
      <a href="https://www.instagram.com/canadianlegacyauto" target="_blank" rel="noopener"><svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.9"/><circle cx="16.9" cy="7.1" r="0.6"/></svg>Instagram</a>
      <a href="https://www.facebook.com/canadianlegacyauto" target="_blank" rel="noopener"><svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.8"/><path d="M13 20.6v-7.4h2.5l.4-2.8H13V8.9c0-.9.4-1.5 1.6-1.5h1.3V5c-.4-.1-1.2-.2-2-.2-2.2 0-3.6 1.3-3.6 3.7v1.9H8.2v2.8h2.1v7.4"/></svg>Facebook</a>
      <a href="https://www.tiktok.com/@canadianlegacyauto" target="_blank" rel="noopener"><svg class="soc" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.6 3.5v11.2a3.3 3.3 0 1 1-3.3-3.3"/><path d="M13.6 3.5c.3 2.6 1.9 4.2 4.6 4.5"/></svg>TikTok</a>
    </div>
  </div>
  <div class="foot-line"><p>Canadian Legacy Auto &amp; Tire Service · Drive Safe. Ride Smooth.</p>
    <nav class="foot-legal" aria-label="Legal"><a href="privacy.html" data-i18n="f.privacy">Privacy Policy</a><a href="terms.html" data-i18n="f.terms">Terms of Use</a></nav></div>
</footer>
'''

def page(name, title, desc, body, script, extra_head=""):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0a0a0a">
<link rel="canonical" href="https://canadianlegacyauto.com/{name}">
<link rel="preload" href="fonts/archivo-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">
{extra_head}</head>
<body class="subpage">

{loader_free_header.replace(f'href="{name}"', f'href="{name}" aria-current="page"')}

<main>
{body}</main>

{FOOTER}
{mobile}
<script type="module" src="js/{script}"></script>
</body>
</html>
'''

# ---------------- icons: single continuous-feel line drawings, no fill ----------------
ICON = {
 "tag": '<path d="M10 30 32 12l20 2 2 20-22 20z"/><path d="M10 30v4l22 24 22-20v-4"/><circle cx="44" cy="22" r="3"/><path d="m24 33 9 10m-3-16 9 10"/>',
 "eye": '<path d="M6 32c10-16 42-16 52 0-10 16-42 16-52 0z"/><circle cx="32" cy="32" r="9"/><circle cx="32" cy="32" r="3"/><path d="M12 20 8 15m12 0-2-6m14 4V7m12 8 2-6m8 11 4-5"/>',
 "wrench": '<path d="M40 8a12 12 0 0 0-11 16L10 43a5 5 0 0 0 7 7l19-19a12 12 0 0 0 16-11l-8 8-7-1-1-7z"/><circle cx="14" cy="46" r="1.5"/><path d="M46 44h10m-10 6h6m-6 6h10"/>',
 "bubble": '<path d="M8 14h42v26H28L18 50V40H8z"/><path d="M50 19l6 3v26H34"/><path d="M16 23h26m-26 8h16"/>',
}
def icon(k): return f'<svg class="hl-ico" viewBox="0 0 64 64" aria-hidden="true">{ICON[k]}</svg>'

# ---------------- About ----------------
stds = [("tag", "std1"), ("eye", "std2"), ("wrench", "std3"), ("bubble", "std4")]
STD_EN = {
 "std1": ("Price before we start", "You see the price first. Work begins after you say yes."),
 "std2": ("We show you what is worn", "You see the worn part yourself before it is replaced."),
 "std3": ("Done to manufacturer spec", "Each job is finished to the specification for your vehicle."),
 "std4": ("Text when it is ready", "We text you the moment your car is ready. Most jobs are done within the hour."),
}
STD_IMG = {"std1": "img/std-handshake.webp", "std2": "img/std-worn.webp", "std3": "img/std-spec.webp", "std4": "img/std-ready.webp"}
def std_card(i, k, s):
    on = " on" if i == 0 else ""
    return (f'      <li class="std{on}" tabindex="0"><img src="{STD_IMG[s]}" alt="" loading="lazy" decoding="async">'
            f'<div class="std-body">{icon(k)}<h3 data-i18n="ab.{s}.t">{STD_EN[s][0]}</h3><p data-i18n="ab.{s}.p">{STD_EN[s][1]}</p></div></li>')
cards = chr(10).join(std_card(i, k, s) for i, (k, s) in enumerate(stds))

about = f'''  <section class="page-head">
    <div class="page-terrain" id="terrain" aria-hidden="true"></div>
    <p class="eyebrow" data-i18n="ab.eyebrow">About</p>
    <h1 data-i18n="ab.h1">A new shop on Cariboo Ave, doing it right from day one.</h1>
  </section>

  <hr class="rule">

  <section class="about-open reveal">
    <figure class="about-photo">
      <img src="frames/f1/d_0001.webp" width="1920" height="1080" alt="A dark grey coupe parked in the service bay, lit from behind in amber" loading="eager">
    </figure>
    <div class="prose">
      <p data-i18n="ab.p1">Canadian Legacy Auto &amp; Tire Service opened on December 1 at 10 Cariboo Ave in Toronto. We are a new tire and auto maintenance shop, and we built it around two things: fair pricing and doing the job right.</p>
      <p data-i18n="ab.p2">We work on all makes and models. We are licensed and insured. Most jobs are done within the hour, and we text you when your car is ready.</p>
      <p data-i18n="ab.p3">Hablamos español. Our team serves customers in English and Spanish.</p>
    </div>
  </section>

  <hr class="rule">

  <section class="about-std">
    <p class="eyebrow" data-i18n="ab.std.eyebrow">What you get every visit</p>
    <ul class="std-grid reveal">
{cards}
    </ul>
  </section>

  <hr class="rule">

  <ul class="trust-row reveal">
    <li data-i18n="trust.licensed">Licensed &amp; Insured</li>
    <li><span class="star">4.9★</span> <span data-i18n="ab.rated">Rated on Google</span></li>
    <li data-i18n="ab.makes">All Makes &amp; Models</li>
    <li>Hablamos Español</li>
  </ul>

  <hr class="rule">

  <section class="about-map reveal">
    <div class="map-head">
      <div><p class="eyebrow" data-i18n="ab.map.eyebrow">Find us</p><p class="map-addr">10 Cariboo Ave, Toronto, ON M6P 3T6</p></div>
      <a class="link-btn" href="https://www.google.com/maps/search/?api=1&query=10+Cariboo+Ave+Toronto+ON+M6P+3T6" target="_blank" rel="noopener" data-i18n="ab.map.open">Open in Google Maps</a>
    </div>
    <div class="map-frame"><iframe src="https://www.google.com/maps?q=10+Cariboo+Ave,+Toronto,+ON+M6P+3T6&z=14&output=embed" title="Map showing 10 Cariboo Ave, Toronto" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
  </section>

  <hr class="rule">

  <section class="page-cta reveal">
    <h2 data-i18n="ab.cta">Book a time that works for you. Online booking is open 24/7.</h2>
    <div class="cta-row">{BOOK}<a class="link-btn" href="./#prices" data-i18n="cta.pricing">See full pricing</a></div>
  </section>
'''

# ---------------- FAQ ----------------
faq = json.load(open("faq.json", encoding="utf8"))
items = "\n".join(f'''    <details class="qa"{" open" if i == 0 else ""}><summary><span data-i18n="faq.q{i}">{q["en"][0]}</span><i aria-hidden="true"></i></summary><p data-i18n="faq.a{i}">{q["en"][1]}</p></details>''' for i, q in enumerate(faq))
ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
    {"@type": "Question", "name": q["en"][0], "acceptedAnswer": {"@type": "Answer", "text": q["en"][1]}} for q in faq]}
faq_body = f'''  <section class="page-head">
    <div class="page-terrain" id="terrain" aria-hidden="true"></div>
    <p class="eyebrow" data-i18n="nav.faq">FAQ</p>
    <h1 data-i18n="faq.h1">Questions customers ask us.</h1>
  </section>

  <hr class="rule">

  <section class="faq-list">
{items}
  </section>

  <hr class="rule">

  <section class="page-cta reveal">
    <h2 data-i18n="faq.cta">Still have a question? Call us, or book a time online.</h2>
    <div class="cta-row">{BOOK}<a class="link-btn" href="tel:+16473343628">(647) 334-3628</a></div>
  </section>
'''

open(SITE + "about.html", "w", encoding="utf8").write(page(
    "about.html", "About | Canadian Legacy Auto & Tire Service, Toronto",
    "Canadian Legacy Auto & Tire Service opened December 1 at 10 Cariboo Ave, Toronto. Price before we start, we show you the worn part, done to manufacturer spec.",
    about, "about.js"))
open(SITE + "faq.html", "w", encoding="utf8").write(page(
    "faq.html", "FAQ | Canadian Legacy Auto & Tire Service, Toronto",
    "Answers on appointments and walk-ins, oil change intervals, brake warning signs, brake job cost, undercoating and Spanish-language service.",
    faq_body, "faq.js",
    '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>\n"))

# ---------------- Tires ----------------
T = json.load(open("tires.json", encoding="utf8"))
def tx(k): return f'data-i18n="{k}">{T[k]["en"]}'
BOOK_TIRE = f'<span class="btn-track"><button class="btn" type="button" data-book="tirechange">{ARROW}<span class="btn-label" {tx("ti.book")}</span></button></span>'
types = chr(10).join(f"""      <li class="ttype"><p class="ttag" {tx(f"ti.t{i}.tag")}</p><h3 {tx(f"ti.t{i}.n")}</h3><p class="tdesc" {tx(f"ti.t{i}.d")}</p>
        <ul><li class="yes" {tx(f"ti.t{i}.a")}</li><li class="yes" {tx(f"ti.t{i}.b")}</li><li class="no" {tx(f"ti.t{i}.c")}</li></ul></li>""" for i in range(1, 5))
SIZE = ["225", "/65", "R", "17"]
size_big = "".join(f'<span class="sz sz{i}">{v}</span>' for i, v in enumerate(SIZE, 1))
size_parts = chr(10).join(f"""      <li><span class="szk">{v.strip("/")}</span><div><h3 {tx(f"ti.s{i}.n")}</h3><p {tx(f"ti.s{i}.d")}</p></div></li>""" for i, v in enumerate(SIZE, 1))
PRICES = {1: "$120", 2: "$120", 5: "$60", 6: "$30"}
def price(i):
    k = f"ti.v{i}.p"
    return f'<span class="tprice" {tx(k)}</span>' if k in T else f'<span class="tprice">{PRICES[i]}</span>'
svcs = chr(10).join(f"""      <li><div><h3 {tx(f"ti.v{i}.n")}</h3><p {tx(f"ti.v{i}.d")}</p></div>{price(i)}</li>""" for i in range(1, 8))
tqa = chr(10).join(f"""    <details class="qa"{" open" if i == 1 else ""}><summary><span {tx(f"ti.q{i}")}</span><i aria-hidden="true"></i></summary><p {tx(f"ti.a{i}")}</p></details>""" for i in range(1, 5))
tld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
    {"@type": "Question", "name": T[f"ti.q{i}"]["en"], "acceptedAnswer": {"@type": "Answer", "text": T[f"ti.a{i}"]["en"]}} for i in range(1, 5)]}
tires = f"""  <section class="page-head tire-head">
    <div class="page-terrain" id="terrain" aria-hidden="true"></div>
    <div class="tire-intro">
      <p class="eyebrow" {tx("nav.tires")}</p>
      <h1 {tx("ti.h1")}</h1>
      <p class="tire-lede" {tx("ti.lede")}</p>
      <div class="cta-row">{BOOK_TIRE}<a class="link-btn" href="tel:+16473343628">(647) 334-3628</a></div>
    </div>
    <figure class="about-photo tire-photo"><img src="img/std-spec.webp" width="1400" height="1050" alt="A wheel nut being tightened with a torque wrench" data-i18n-alt="ti.photo"></figure>
  </section>

  <hr class="rule">

  <section class="tire-sec">
    <p class="eyebrow" {tx("ti.types.eyebrow")}</p>
    <h2 {tx("ti.types.h2")}</h2>
    <p class="sec-lede" {tx("ti.types.p")}</p>
    <ul class="ttypes reveal">
{types}
    </ul>
  </section>

  <hr class="rule">

  <section class="tire-sec">
    <p class="eyebrow" {tx("ti.size.eyebrow")}</p>
    <h2 {tx("ti.size.h2")}</h2>
    <div class="size-grid reveal">
      <div class="size-big"><p class="size-code" aria-label="225/65 R 17">{size_big}</p><p class="size-where" {tx("ti.size.where")}</p></div>
      <ul class="size-parts">
{size_parts}
      </ul>
    </div>
  </section>

  <hr class="rule">

  <section class="tire-sec">
    <p class="eyebrow" {tx("ti.svc.eyebrow")}</p>
    <h2 {tx("ti.svc.h2")}</h2>
    <ul class="tsvc reveal">
{svcs}
    </ul>
  </section>

  <hr class="rule">

  <section class="tire-sec">
    <p class="eyebrow" {tx("ti.faq.eyebrow")}</p>
    <div class="faq-list tire-faq">
{tqa}
    </div>
  </section>

  <hr class="rule">

  <section class="page-cta reveal">
    <h2 {tx("ti.cta")}</h2>
    <div class="cta-row">{BOOK}<a class="link-btn" href="./#prices" data-i18n="cta.pricing">See full pricing</a></div>
  </section>
"""
open(SITE + "tires.html", "w", encoding="utf8").write(page(
    "tires.html", "Tires | Canadian Legacy Auto & Tire Service, Toronto",
    "Winter, all-season, summer and all-weather tires in Toronto. Tire change $120, seasonal storage $120, alignment, flat repair and TPMS at 10 Cariboo Ave.",
    tires, "tires.js",
    '<script type="application/ld+json">' + json.dumps(tld, ensure_ascii=False) + "</script>\n"))
open(SITE + "js/tires-strings.js", "w", encoding="utf8").write("export default " + json.dumps(T, ensure_ascii=False, indent=1) + ";\n")

# ---------------- Privacy + Terms ----------------
L = json.load(open("legal.json", encoding="utf8"))
LS = {"lg.updated": L["updated"], "lg.contact.h": L["contact"]["h"], "lg.contact.p": L["contact"]["p"]}
def legal(key, pre):
    d = L[key]; LS[f"{pre}.h1"] = d["h1"]; LS[f"{pre}.intro"] = d["intro"]
    secs = []
    for i, s in enumerate(d["sections"], 1):
        LS[f"{pre}.s{i}.h"] = s["h"]
        ps = []
        for j, p in enumerate(s["p"], 1):
            LS[f"{pre}.s{i}.p{j}"] = p
            ps.append(f'      <p data-i18n="{pre}.s{i}.p{j}">{p["en"]}</p>')
        secs.append(f'    <section>\n      <h2 data-i18n="{pre}.s{i}.h">{s["h"]["en"]}</h2>\n' + "\n".join(ps) + "\n    </section>")
    return f'''  <section class="page-head">
    <div class="page-terrain" id="terrain" aria-hidden="true"></div>
    <p class="eyebrow" data-i18n="lg.updated">{L["updated"]["en"]}</p>
    <h1 data-i18n="{pre}.h1">{d["h1"]["en"]}</h1>
  </section>

  <hr class="rule">

  <article class="legal">
    <p class="legal-intro" data-i18n="{pre}.intro">{d["intro"]["en"]}</p>
{chr(10).join(secs)}
    <section>
      <h2 data-i18n="lg.contact.h">{L["contact"]["h"]["en"]}</h2>
      <p data-i18n="lg.contact.p">{L["contact"]["p"]["en"]}</p>
      <p class="legal-contact"><a href="tel:+16473343628">(647) 334-3628</a><a href="mailto:canadianlegacyauto@gmail.com">canadianlegacyauto@gmail.com</a><span>10 Cariboo Ave, Toronto, ON M6P 3T6</span></p>
    </section>
  </article>
'''
privacy_body = legal("privacy", "pv"); terms_body = legal("terms", "tm")
open(SITE + "privacy.html", "w", encoding="utf8").write(page(
    "privacy.html", "Privacy Policy | Canadian Legacy Auto & Tire Service, Toronto",
    "What personal information Canadian Legacy Auto & Tire Service handles when you use this website, book a visit or contact us.",
    privacy_body, "legal.js"))
open(SITE + "terms.html", "w", encoding="utf8").write(page(
    "terms.html", "Terms of Use | Canadian Legacy Auto & Tire Service, Toronto",
    "Terms for using the Canadian Legacy Auto & Tire Service website: prices, online booking, content and liability.",
    terms_body, "legal.js"))
open(SITE + "js/legal-strings.js", "w", encoding="utf8").write("export default " + json.dumps(LS, ensure_ascii=False, indent=1) + ";\n")

# strings for faq.js
strings = {}
for i, q in enumerate(faq):
    strings[f"faq.q{i}"] = {l: q[l][0] for l in ("en", "es", "fr")}
    strings[f"faq.a{i}"] = {l: q[l][1] for l in ("en", "es", "fr")}
open(SITE + "js/faq-strings.js", "w", encoding="utf8").write("export default " + json.dumps(strings, ensure_ascii=False, indent=1) + ";\n")

# footer on the home page too (replace the old contact strip once, then keep in sync)
if '<footer class="site-footer">' in idx:
    idx = idx[:idx.index('<footer class="site-footer">')] + FOOTER + idx[idx.index("</footer>") + 10:]
else:
    a = idx.index('  <hr class="rule">\n\n  <section class="contact-strip')
    b = idx.index("</main>")
    idx = idx[:a] + idx[b:]
    idx = idx.replace("</main>\n", "</main>\n\n" + FOOTER, 1)
open(SITE + "index.html", "w", encoding="utf8").write(idx)
print("built about.html, faq.html, tires.html, footer synced")
