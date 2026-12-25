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
| `js/typing.js` | How the subject line gets retyped |
| `js/image.js` | The picture that goes with a forwarded email |
| `link-card.png` | The picture chat apps show with a link |
| `CNAME` | Tells GitHub Pages the site's web address |
| `js/app.js` | Connects the buttons to everything above |
| `tests/` | Checks that the rules still work |

## Check your changes

```sh
npm test
```

This needs [Node.js](https://nodejs.org) 22 or later.

Share links are made from brand names, so removing a brand means old links that include it open a random team instead.

## Credits

Set in [Inter](https://github.com/rsms/inter), used under the SIL Open Font License (`fonts/LICENSE.txt`).
