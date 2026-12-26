<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/icon-dark.png" />
    <img src=".github/assets/icon-light.png" alt="Nimbra" width="128" height="128" />
  </picture>

  <h1>Nimbra themes</h1>

  <p><strong>Your inbox, in your colors.</strong></p>

  <p>
    The community gallery of color themes for <a href="https://github.com/nimbra-mail/desktop">Nimbra</a>, the calm, fast email client.<br />
    Try each one live in your browser, in light and dark, or share your own.
  </p>

  <p>
    <a href="https://themes.nimbra.me/"><img src="https://img.shields.io/badge/gallery-live-8b7cff?style=flat" alt="The gallery is live" /></a>
    <img src="https://img.shields.io/badge/themes-JSON-555?style=flat&logo=json&logoColor=white" alt="Themes are JSON" />
    <img src="https://img.shields.io/badge/dependencies-none-3da639?style=flat" alt="No dependencies" />
    <a href="https://nimbra.me/discord"><img src="https://img.shields.io/badge/chat-Discord-5865F2?style=flat&logo=discord&logoColor=white" alt="Discord" /></a>
  </p>

  <p>
    <a href="https://themes.nimbra.me"><strong>themes.nimbra.me</strong></a> ·
    <a href="#use-a-theme">Use a theme</a> ·
    <a href="#add-a-theme">Add a theme</a> ·
    <a href="#run-it-locally">Run it locally</a> ·
    <a href="#where-things-live">Where things live</a> ·
    <a href="https://nimbra.me/discord">Discord</a>
  </p>
</div>

<table>
  <tr>
    <td width="50%"><a href="https://themes.nimbra.me/themes/airmail/"><img src="src/shots/airmail-light.webp" alt="Nimbra wearing Airmail, light" /></a></td>
    <td width="50%"><a href="https://themes.nimbra.me/themes/night-train/"><img src="src/shots/night-train-dark.webp" alt="Nimbra wearing Night train, dark" /></a></td>
  </tr>
  <tr>
    <td align="center">Airmail</td>
    <td align="center">Night train</td>
  </tr>
  <tr>
    <td width="50%"><a href="https://themes.nimbra.me/themes/kraft/"><img src="src/shots/kraft-light.webp" alt="Nimbra wearing Kraft parcel, light" /></a></td>
    <td width="50%"><a href="https://themes.nimbra.me/themes/blueprint/"><img src="src/shots/blueprint-dark.webp" alt="Nimbra wearing Blueprint, dark" /></a></td>
  </tr>
  <tr>
    <td align="center">Kraft parcel</td>
    <td align="center">Blueprint</td>
  </tr>
</table>

## Use a theme

- **Already in the app.** Themes marked **Already in Nimbra**, such as Nord, Catppuccin and Tokyo Night, are in Nimbra under **Settings › Appearance › Colors**.
- **All the others.** Open one in [the gallery](https://themes.nimbra.me), copy its JSON, and paste it under **Settings › Appearance › Theme as JSON**.

> [!NOTE]
> Pasting a theme comes with the next version of Nimbra. It is not in a release yet.

Like a theme? Press its heart. Likes are the reactions on the theme's [issue](https://github.com/nimbra-mail/themes/issues?q=label%3Atheme), so all you need is your GitHub account.

## Add a theme

**The easy way** is [Submit a theme](https://themes.nimbra.me/submit/): paste your JSON, see it on the preview, and the page takes you to GitHub to propose it.

**By hand**, open a pull request with a file in `themes/`, named in small letters, digits and dashes, such as `themes/my-theme.json`:

```json
{
  "name": "My theme",
  "by": "your-github-username",
  "about": "One sentence about it.",
  "light": {
    "background": "#f3f8fc",
    "text": "#14284b",
    "sidebar": "#dfebf5",
    "sidebar_text": "#1d3768",
    "accent": "#1f4fa3",
    "gradient_end": "#d2323c",
    "alert": "#c8242f",
    "star": "#c98a12",
    "done": "#2b7a5b"
  }
}
```

| Color | Where it goes |
| --- | --- |
| `background`, `text` | The list and the open email. |
| `sidebar`, `sidebar_text` | The sidebar. Without `sidebar_text`, it uses `text`. |
| `accent`, `gradient_end` | Buttons and what is selected, and the color the accent fades into. |
| `alert` | Delete and warnings. |
| `star` | Stars and reminders. |
| `done` | Done. |

- **Light, dark or both.** `dark` takes the same nine colors. Nimbra's own stand in for any you leave out.
- **`about` is optional:** one sentence, up to 120 characters.
- **Credit the palette.** For colors that come from someone else's, add `palette_by` with their name and `source` with an `https://` link to it.
- **It has to read well.** Text needs a contrast of at least 4.5:1 on its background and on the sidebar.

The checks on your pull request tell you if a color is wrong, a name is taken or text is hard to read. The gallery's photos of the app are taken by us: until then, your theme shows on the live preview.

## Run it locally

You need [Node.js](https://nodejs.org) 22 or newer. There is nothing to install.

```sh
node dev.mjs       # http://localhost:4321, reloads as you edit
node build.mjs     # checks every theme and writes the site to dist/
```

A push to `main` publishes [themes.nimbra.me](https://themes.nimbra.me) and opens the issue of each new theme.

## Where things live

| Path | What |
| --- | --- |
| `themes/` | The themes, one JSON file each. |
| `build.mjs` | Checks the themes and writes `dist/`. |
| `dev.mjs` | The site while you work on it. |
| `pages.mjs` | The pages: the gallery, one per theme (which wears it), and Submit a theme. |
| `src/theme.js` | What a theme is, and the colors worked out from it. It follows the app's own rules (`src/theme_json.rs` and `src/theme.rs` in [desktop](https://github.com/nimbra-mail/desktop)): change it when they do. |
| `src/replica.js` | The live preview: a working copy of Nimbra on its sample mail. |
| `src/shots/` | The gallery's pictures, photos of the real app. A theme without one is shown in the live preview's copy. |
| `scripts/shots.mjs` | Takes those photos, on a Mac. |
| `scripts/cherry.mjs` | Copies the parts of the [Cherry design system](https://www.npmjs.com/package/@cherry-design-system/react) the site uses into `src/cherry.css`. |
| `scripts/issues.mjs` | Opens the issue where a theme is liked. Run by the workflow. |

## Contributing

New themes and fixes to the gallery are welcome here. For anything about the app itself, start at [nimbra-mail/desktop](https://github.com/nimbra-mail/desktop).
Questions or ideas? Talk to us on [Discord](https://nimbra.me/discord).

## License

The Geist fonts in `src/fonts` are under the [SIL Open Font License](src/fonts/OFL-Geist.txt).
