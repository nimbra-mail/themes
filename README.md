# Nimbra themes

A gallery of color themes for the Nimbra email app: pick one, copy its JSON, paste it in
Nimbra under Settings › Appearance › Theme as JSON. Not an official Nimbra site.

    node build.mjs        # checks the themes and writes dist/

**Add a theme:** on the site, press Submit a theme. Or put a file in `themes/`, such as
`themes/airmail.json`, with a `name`, `light`, `dark` or both, your GitHub username in `by`
and, if you like, one sentence in `about`. For colors that come from
someone else's palette, add `palette_by` and `source`. The build refuses a wrong color and
text that is hard to read.

**Likes** are the hearts on each theme's issue (label `theme`), so there is no server and no
account here. The workflow opens the issue of a new theme (`scripts/issues.mjs`).

**The pages** are written by `pages.mjs`: the gallery, one page per theme (which wears it) and
Submit a theme. **The live preview** is a working copy of Nimbra on its sample mail (`src/replica.js`),
drawn from photos of the app. The gallery's pictures are those photos: `scripts/shots.mjs`
takes them. A theme without one is shown in the copy.

`src/theme.js` follows Nimbra's own rules (`src/theme_json.rs` and `src/theme.rs` in the
app): change it when they do. The fonts are under the SIL Open Font License (`src/fonts`).
