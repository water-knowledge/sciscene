# Object contract (scientific illustration studio)

`js/core.js` defines `window.SF`. Each object file is a classic script in its own `{ }` block that destructures helpers from `SF` and calls `def(key, object)`.

```js
{ const {esc,mix,lt,dk,rng,f,poly,ball,drift,fade,mol,def}=SF;
def('dna',{ n:'مارپیچ DNA', en:'DNA helix', g:'bio', k:'ژن وراثت gene genome nucleic',
  d:{len:220,turns:3},                                  // defaults
  par:[['len','طول|Length',80,480,1],                   // slider: key, 'fa|en', min, max, step
       ['kind','نوع|Kind',['bar','line']],              // select (values are shown as is, or 'value:fa|en')
       ['title','عنوان|Title','text'],                  // text
       ['col','رنگ|Colour','color']],                   // '' means "use the palette"
  draw(p,g,L){ return '<svg markup string>' },
  box:p=>({x,y,width,height})                           // ONLY if clipping makes getBBox too large, or things animate far away
}) }
```

- `draw` returns an SVG string centred near (0,0), typical extent 150-300 units, drawn on a 1200-unit wide canvas. It must be a PURE function of (p,g,L): no DOM, no Math.random (use `rng(seed)`), no Date. Same input, same output.
- `g` is a context that makes gradients/clip paths with ids unique to the item: `g.sph(color)` glossy sphere radial, `g.lin(c1,c2,vertical=1)`, `g.tube(color)` horizontal tube shading, `g.clip(name, shapesMarkup)`; each returns `url(#...)`. Never write an id yourself. Colours must be 6-digit hex.
- `L` = palette `{paper,wash,ink,a,b,c,d}`. Use natural colours for natural things; use L.a/L.b/L.c/L.d for diagrammatic parts, L.ink for text and thin lines. It must read well on both the light palettes and the dark one (index 2).
- Helpers: `lt(c,t)` lighten, `dk(c,t)` darken, `mix(a,b,t)`, `ball(g,x,y,r,c)` shaded sphere, `poly([[x,y]..],attrs)`, `f(n)` rounds to 1 decimal, `mol(g,'CO₂',x,y,scale)`.
- Animation is SMIL inside the SVG (`animate`, `animateTransform`, `animateMotion`), always with a negative `begin` so that frame 0 already looks right. `drift(dx,dy,dur,offset)` and `fade(dur,offset)` are ready-made. Never CSS animation.
- User text always goes through `esc()`. Text in objects: at least 18 units, font inherited.
- Light comes from the top left: light edge top-left, shade bottom-right. Two or three tones per form, soft gradients, no black outlines. Isometric objects use the 2:1 projection (x-y)*W, (x+y)*W/2.
- Look at `objects-base.js` for the standard of finish (catchment, stoma, nano, cell, battery, lattice). Aim to match it: rich, recognisable, scientifically correct.
- Keep each draw under ~120 KB of markup and under ~30 ms.
- Never draw logos, brands or existing characters.
- Groups (`g`): see `GR` in `js/editor.js`. Categories that cut across files are set in `js/objects-groups.js`.
