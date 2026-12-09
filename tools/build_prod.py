#!/usr/bin/env python3
"""Build the production index.html from the master draft.

Usage:
  python3 tools/build_prod.py <draft index.html> <output index.html> [--hold id,id,...]

The draft (preview) keeps:  img/ image paths, the yellow DRAFT banner, "~" draft paragraphs,
and the About Me page. Production gets:
  * DRAFT=false, so every "~" paragraph (and draft-only lede) is dropped
  * image paths rewritten img/ -> assets/images/site/
  * resume button -> assets/Evan_Stratemeyer_Resume.pdf, email -> mailto link
  * real <title>, no claude:search meta, no draft banner, BU footer
  * pages in HOLD removed from D (their cards show "Page coming soon"; links to them disappear)
  * while about-me is held: nav "About Me" points to #about and the
    "Read more about me" button becomes the "Page coming soon" hover button
"""
import re, sys

DEFAULT_HOLD = ["about-me", "co2-car"]   # mostly drafts / placeholders so far

SOON_CSS = """.more-me:hover,.more-me:focus-visible,.more-me.soon:focus{color:#fff}
.more-me:hover::before,.more-me:focus-visible::before,.more-me.soon:focus::before{transform:scaleX(1)}
.more-me.soon{cursor:default}
.more-me.soon .lbl-a,.more-me.soon .lbl-b{transition:transform .35s cubic-bezier(.65,0,.35,1),opacity .25s}
.more-me.soon{display:inline-grid;grid-template-columns:auto auto}
.more-me.soon .lbl-a,.more-me.soon .lbl-b{grid-row:1;grid-column:1}
.more-me.soon .arr{grid-row:1;grid-column:2}
.more-me.soon .lbl-b{opacity:0;transform:translateY(110%)}
.more-me.soon:hover .lbl-a,.more-me.soon:focus .lbl-a{opacity:0;transform:translateY(-110%)}
.more-me.soon:hover .lbl-b,.more-me.soon:focus .lbl-b{opacity:1;transform:none}
.more-me.soon:hover .arr,.more-me.soon:focus-visible .arr{transform:none}"""


def rep(s, a, b, count=1):
    n = s.count(a)
    if n != count:
        sys.exit(f"build_prod: expected {count} of {a[:70]!r}, found {n}")
    return s.replace(a, b)


def drop_pages(s, hold):
    start = s.index("const D={") + len("const D={")
    end = s.index("}};", start) + 1          # include the closing brace of the last entry
    body = s[start:end]
    keys = [(m.start(), m.group(1)) for m in re.finditer(r'(?m)^"?([a-z0-9-]+)"?:\{', body)]
    # first entry sits right after "const D={" on the same line
    if not keys or keys[0][0] != 0:
        m = re.match(r'"([a-z0-9-]+)":\{', body)
        keys.insert(0, (0, m.group(1)))
    keys.append((len(body), None))
    kept = []
    for (a, k), (b, _) in zip(keys, keys[1:]):
        chunk = body[a:b]
        if k in hold:
            continue
        kept.append(chunk.rstrip().rstrip(","))
    missing = set(hold) - {k for _, k in keys if k}
    if missing:
        sys.exit(f"build_prod: HOLD ids not found in D: {sorted(missing)}")
    return s[:start] + ",\n".join(kept) + s[end:]


def build(src, hold):
    s = src
    s = re.sub(r"<title>.*?</title>", "<title>Evan Stratemeyer · Mechanical Engineering Portfolio</title>", s, count=1)
    s = re.sub(r'\n<meta name="claude:search"[^\n]*', "", s, count=1)
    s = re.sub(r'\n<div class="draft">.*?</div>', "", s, count=1)
    s = rep(s, "const DRAFT=true,", "const DRAFT=false,")
    resume = '<a href="assets/Evan_Stratemeyer_Resume.pdf" target="_blank" rel="noopener" class="btn btn-p">View Resume</a>'
    s = s.replace('<a href="#contact" class="btn btn-p">View Resume</a>', resume)  # older drafts link #contact
    if s.count(resume) != 2:
        sys.exit(f"build_prod: expected 2 resume links, found {s.count(resume)}")
    s = rep(s, '<span class="v">evanstratemeyer@icloud.com</span>',
            '<span class="v"><a href="mailto:evanstratemeyer@icloud.com">evanstratemeyer@icloud.com</a></span>')
    s = re.sub(r'<span id="fnote">.*?</span>', "<span>Boston University · College of Engineering</span>", s, count=1)
    s = s.replace('src="img/', 'src="assets/images/site/')
    if "about-me" in hold:
        s = rep(s, '<li><a href="#about-me">About Me</a></li>', '<li><a href="#about">About Me</a></li>')
        s = rep(s, '<a class="more-me" href="#about-me"><span>Read more about me</span><span class="arr" aria-hidden="true">→</span></a>',
                '<span class="more-me soon" tabindex="0" aria-label="More about me: page coming soon"><span class="lbl-a">Read more about me</span><span class="lbl-b" aria-hidden="true">Page coming soon</span><span class="arr" aria-hidden="true">→</span></span>')
        s = rep(s, ".more-me:hover,.more-me:focus-visible{color:#fff}\n.more-me:hover::before,.more-me:focus-visible::before{transform:scaleX(1)}", SOON_CSS)
    if "co2-car" in hold:   # keep the Additional card and page counts honest while the CO2 page is held
        s = rep(s, "a balloon-powered car, a CO₂ race car,", "a balloon-powered car,")
        s = rep(s, 's:[["Count","6"],', 's:[["Count","5"],')
        s = rep(s, 'kpi:[["6","Projects"],', 'kpi:[["5","Projects"],')
    s = drop_pages(s, hold)
    # sanity checks
    for bad in ('src="img/', "claude:search", 'class="draft"', "DRAFT=true"):
        if bad in s:
            sys.exit(f"build_prod: leftover {bad!r} in output")
    return s


if __name__ == "__main__":
    args = sys.argv[1:]
    hold = DEFAULT_HOLD
    if "--hold" in args:
        i = args.index("--hold")
        hold = [h for h in args[i + 1].split(",") if h]
        del args[i:i + 2]
    if len(args) != 2:
        sys.exit(__doc__)
    out = build(open(args[0], encoding="utf-8").read(), hold)
    open(args[1], "w", encoding="utf-8").write(out)
    print(f"wrote {args[1]} (held: {', '.join(hold) or 'none'})")
