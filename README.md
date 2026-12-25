# Nimbra themes

A gallery of color themes for the Nimbra email app: pick one, copy its JSON, paste it in
Nimbra under Settings › Appearance › Theme as JSON. Not an official Nimbra site.

    node build.mjs        # checks the themes and writes dist/

**Add a theme:** put a file in `themes/`, such as `themes/airmail.json`, with a `name`, one
sentence in `about`, and `light`, `dark` or both. For colors that come from someone else's
palette, add `palette_by` and `source`. The build refuses a wrong color and text that is
hard to read.

`src/theme.js` follows Nimbra's own rules (`src/theme_json.rs` and `src/theme.rs` in the
app): change it when they do. The fonts are under the SIL Open Font License (`src/fonts`).
