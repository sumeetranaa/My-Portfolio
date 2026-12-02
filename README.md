# Sumeet Rana · portfolio

Plain HTML, CSS and vanilla JS. No build step, no dependencies: GitHub Pages serves it as it is.

```
index.html                     home: Shipped work / Lab tabs, experience, about, contact
lendee/index.html              Lendee overview
lendee/case-study/index.html   Lendee detailed case study (11 slides)
denefits/index.html            Denefits overview
denefits/case-study/index.html Denefits detailed case study (12 slides)
css/                           base.css (fonts, helpers) + one stylesheet per page type
js/dc.js                       tiny state-to-DOM binder used by every page
js/deck.js                     slideshow behaviour: keys, swipe, URL hash, focus
js/*.js                        per-page state and interactions
assets/img, assets/fonts       optimised images, self-hosted Onest, Geist Mono, Nunito Sans
```

Preview locally: `python3 -m http.server 8000`, then open http://localhost:8000.

One layout for every screen: the pages switch between the desktop and mobile layouts at 899px
with CSS custom properties and `.only-d` / `.only-m` blocks (see `css/base.css`).

Case-study slides: arrow keys, the Back / Next buttons, the dots, or a swipe. `#5` in the URL opens slide 5.
The home page opens the Lab tab with `#lab`.
