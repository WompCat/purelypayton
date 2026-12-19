# Purely Payton Cleaning Co. — website

One-page marketing site for Purely Payton Cleaning Co. (house cleaning in Ardmore, OK).
Plain HTML, CSS and a little vanilla JS: no framework and no build step.

```
index.html      page markup
styles.css      all styles (design tokens at the top)
script.js       reviews, mobile menu, quote form
assets/         photos, favicon, work photos, reference flyer
vercel.json     static hosting config for Vercel
wrangler.jsonc  static hosting config for Cloudflare Workers
.assetsignore   files Cloudflare should not publish
```

## Preview locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## How the quote form works (texts Payton)

There is no email and no form service. When a customer taps **Request My Quote**:

- **On a phone**, their texting app opens with a message to Payton, (405) 428-3469, already filled in
  with their name, phone, email, address, cleaning type, home size, days and message. They just hit Send,
  so Payton gets a normal text from the customer's own number and can reply straight to it.
- **On a computer**, since most computers can't send texts, the page shows a QR code the customer can
  scan with their phone's camera to open the same text, plus the message with a **Copy request** button.
  The QR code is made in the browser by `assets/qrcode.min.js` (qrcode-generator, MIT), loaded only then.

To change the number, edit `data-sms-to` on the `<form>` in `index.html` and `SMS_DISPLAY` in `script.js`.

## "Our Work" photos

Photos live in `assets/work/` (about 1000px on the long side, compressed).
In `index.html`, each before/after pair is a `<figure class="ba-card">` inside `.ba-grid`
(files named `<thing>-before.jpg` / `<thing>-after.jpg`), and single "all done" shots are
`<figure class="finished-shot">` inside `.finished-grid`. Copy one, change the file names,
caption and `alt` text.

## Add reviews

Edit the `REVIEWS` array at the top of `script.js`:

```js
var REVIEWS = [
  { text: "They did an amazing job on our move-out clean!", name: "Jane D." },
  ...
];
```

Only use real reviews (for example, copied from the Facebook page with permission).

## Deploy

### GitHub Pages
Repo → Settings → Pages → "Deploy from a branch" → pick the branch and `/ (root)`. The site goes live at
`https://<user>.github.io/purelypayton/`.

### Vercel
```bash
npx vercel login
npx vercel --prod     # project name: purely-payton-cleaning, directory ./, no build settings
```
Run `npx vercel --prod` again after any change. Or import the GitHub repo in the Vercel dashboard so every push deploys automatically.

### Cloudflare Workers
The `purelypaytoncleaning` Worker is connected to this repo with production branch `main`, no build
command, deploy command `npx wrangler deploy` and root `/`. Every push to `main` deploys automatically.

## After changing styles.css or script.js

Bump the `?v=` number on the `styles.css` and `script.js` links in `index.html`
(for example to today's date). Otherwise browsers that visited before may keep
showing the old styles.
