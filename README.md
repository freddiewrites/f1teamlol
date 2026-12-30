# F1 team name generator

You’ve got mail from an F1 team with too many sponsors. A parody of the sponsor-heavy names in modern Formula 1.

It's plain HTML, CSS and JavaScript. There's nothing to install and no build step, so the files here are the files that go live. The one thing added on the way is a version number for each file (see [How it goes live](#how-it-goes-live)).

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
| `CNAME` | The site's web address. GitHub uses the one in the repo's Pages settings, so this is only a backup |
| `js/app.js` | Connects the buttons to everything above |
| `scripts/stamp.js` | Adds file versions to `index.html` when the site is published |
| `tests/` | Checks that the rules still work |

## Check your changes

```sh
npm test
```

This needs [Node.js](https://nodejs.org) 22 or later.

GitHub also runs this on every pull request that isn't a draft. The steps are in `.github/workflows/tests.yml`.

## How it goes live

Merging into `main` publishes the site. GitHub follows the steps in `.github/workflows/publish.yml`, which takes about a minute.

Browsers save files for about 10 minutes, so right after an update somebody could get the new page with the old styles. To prevent that, the steps add a version to each address in the published `index.html`, such as `styles.css?v=3f9a1c20`. When a file changes, so does the version, and browsers fetch the new files. The versions are never saved in this repo, so there's nothing to run or commit.

If a step fails, the site stays as it was. Open **Publish** in the repo's **Actions** tab to see why. **Run workflow** there publishes again.

## How share links work

A link reads like the team's name, such as `?scuderia-greggs-hsbc-racing`. It can end with `&region=uk` for the chosen locale and `&note=4` for the note a friend sent with it.

- Removing a brand means links that include it open a random team instead. To stop using a brand but keep its links working, move it to `retired` in `js/brands.js`.
- Notes are stored by their position in the list in `js/release.js`, so add new ones at the end.
- The first links looked like `?team=greggs.hsbc&style=racing`. They still work.

## Credits

Set in [Inter](https://github.com/rsms/inter), used under the SIL Open Font License (`fonts/LICENSE.txt`).
