# F1 team name generator

You’ve got mail from an F1 team with too many sponsors. A parody of the sponsor-heavy names in modern Formula 1.

It's plain HTML, CSS and JavaScript. There's nothing to install and no build step, so the files here are the files that go live.

## Run it on your computer

```sh
npm start
```

Then open <http://localhost:8000>. Opening `index.html` directly won't work, because browsers only load JavaScript modules from a web server. (`npm start` uses Python 3 to run a small one.)

## Where things are

| File | What it does |
| --- | --- |
| `index.html` | The page and its words |
| `styles.css` | How it looks |
| `js/brands.js` | Every sponsor. Add or remove brands here |
| `js/generator.js` | The rules for building a name |
| `js/release.js` | The press release email. All the jokes are here |
| `js/abbreviations.js` | The initials an email comes from, and the ones to avoid |
| `js/typing.js` | How the subject line gets retyped |
| `js/image.js` | The picture people can share, and the line at the bottom of it |
| `link-preview-dark.mp4` | The clip Messages plays with a link |
| `link-preview-dark.png` | The picture other apps show with a link. It's the clip's first frame |
| `CNAME` | Tells GitHub Pages the site's web address |
| `js/app.js` | Connects the buttons to everything above |
| `scripts/stamp.js` | Updates the file versions in `index.html` |
| `tests/` | Checks that the rules still work |

## Check your changes

If you changed `styles.css` or anything in `js/`, run this first:

```sh
npm run stamp
```

It updates the versions in `index.html`, such as `styles.css?v=3f9a1c20`. Browsers save files for about 10 minutes, and a new version makes them fetch the new files right away. Without it, somebody could get the new page with the old styles.

Then run the tests, which also check that you didn't forget:

```sh
npm test
```

Both need [Node.js](https://nodejs.org) 22 or later.

GitHub also runs these on every pull request that isn't a draft. The steps are in `.github/workflows/tests.yml`.

## How share links work

A link reads like the team's name, such as `?scuderia-greggs-hsbc-racing`. It can end with `&region=uk` for the chosen locale and `&note=4` for the note a friend sent with it.

- Removing a brand means links that include it open a random team instead. To stop using a brand but keep its links working, move it to `retired` in `js/brands.js`.
- Notes are stored by their position in the list in `js/release.js`, so add new ones at the end.
- The first links looked like `?team=greggs.hsbc&style=racing`. They still work.

## Credits

Set in [Inter](https://github.com/rsms/inter), used under the SIL Open Font License (`fonts/LICENSE.txt`).
