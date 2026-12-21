# MISPRINT. — Quick Launch Cheat Sheet (no coding needed)

Three places hold everything. Edit in any text editor, save, done.

| Change | File |
| --- | --- |
| Photos | drop files in `public/images/…` (+ one word in `src/data/products.ts`) |
| Products, prices, offers, stock, colours | `src/data/products.ts` |
| Brand, contact, payments, shipping, promo codes, USD rate | `src/config/store.config.ts` |
| Optional order webhook / site URL | `.env.local` (copy `.env.example`) |

> Tip: you can also ask Claude Code *"set Still Regerts It to 1,350 EGP"* and it edits these for you.

---

## 1. Photos — exact paths and names

Missing photos are fine: every slot falls back to the built-in studio mockup, and **no request is made for a photo that isn't listed**, so there are no 404s.

### Product photos (per colour, per view)
Folder: `public/images/products/` — file name: `<product-slug>-<color-slug>-<view>.jpg`

- **product-slug:** `biggest-fan`, `still-regerts-it`, `taken-out-of-context`, `her-biggest-headache`, `blocked-and-thriving`, `mafhoom-ghalat`
- **color-slug:** `jet-black`, `ash-grey`, `espresso-brown`, `cream`
- **view:** `back`, `front`, `detail`, `lifestyle`

Examples: `still-regerts-it-jet-black-back.jpg`, `biggest-fan-cream-front.jpg`

**Then tell the site the photo exists** — in `src/data/products.ts`, add the view names to that colour's line:

```ts
colors: [jet(stock(5, 10, 8, 6, 2), "back", "front"), ash(stock(3, 7, 5, 4, 1))],
```
Only the listed views load a photo; the rest keep the mockup. (Already done: Still Regerts It → Jet Black → `back`.)

Tips: portrait 4:5 (e.g. 1600 × 2000), `.jpg`.

### Hero photos
Folder: `public/images/hero/`. The hero's first slide uses **`hero-primary.jpg`** (the BACK view). To change it, replace that file (keep the name).
To give another hero slide its own photo, open `src/components/Hero.tsx`, find `SLIDES`, and add e.g. `hero: { back: "/images/hero/my-photo.jpg" }` to that slide. Slides without one use that colour's product photo, else the mockup.

### Lookbook photos
Put files in `public/images/lookbook/` and set `image: "/images/lookbook/look-01.jpg"` on the entry in `src/data/lookbook.ts`.

---

## 2. Prices, strikethrough offers, stock

In `src/data/products.ts`, each hoodie is one block:

```ts
priceEGP: 1290,            // selling price (EGP)
compareAtPriceEGP: 1490,   // crossed-out "was" price. Delete this line = no offer shown.
badges: ["LIMITED"],       // BESTSELLER, LIMITED, NEW, COUPLE SET, SOLD OUT
backQuote: "MY EX\nSTILL\nREGERTS\nIT",   // \n = new line
highlightTypoWord: "REGERTS",             // word that gets the spell-check underline (delete = none)
isArabic: false,
```

Launch defaults: every hoodie is `priceEGP: 890` with `compareAtPriceEGP: 1090` (shown crossed out). Change either number per hoodie; `DROP01` (10% off) is in `promoCodes` in `store.config.ts`.

**Stock** is per colour, per size, in the order **S, M, L, XL, XXL**:

```ts
jet(stock(5, 10, 8, 6, 2))   // 5 S, 10 M, 8 L, 6 XL, 2 XXL.  0 = sold out. 5 or fewer shows "Only N left".
```
Colours: `jet()`, `ash()`, `espresso()`, `cream()` — add/remove a line inside `colors: [ … ]`.

New hoodie: copy a whole `{ … },` block, give it a new `id`, `slug`, `name`, `backQuote`, `priceEGP`.

## 3. Promo codes, shipping, payments, contact

All in `src/config/store.config.ts`:

- **Promo codes:** `promoCodes` — one line per code. `{ code: "DROP01", type: "percent", value: 10, label: "…" }`. Types: `percent`, `flat` (EGP off), `shipping` (free shipping).
- **Shipping:** `shippingZones` (fee per zone, EGP), `freeShippingThresholdEGP`; the `governorates` list at the bottom maps each governorate to a zone (change a governorate's `zone` to re-price it).
- **Payments:** `payments: { cod, instapay, vodafoneCash, card }` (`true`/`false`), `instapayHandle`, `vodafoneCashNumber`, `codFeeEGP`.
- **Currency:** `defaultCurrency`, `usdPerEgp` (0.02 = 50 EGP per USD).
- **Contact:** `whatsappNumber` (`201001234567` — country code, no `+`, no leading 0), `whatsappDisplay`, `instagramHandle`, `tiktokHandle`, `supportEmail`.
- **Brand:** `brandName`, `tagline`, `announcements`.

### Orders to your phone/sheet (optional)
Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_ORDER_WEBHOOK_URL=https://…`. Without it, customers still send the order to you on WhatsApp from the confirmation page.

---

## 4. Run on your computer

```
npm install
npm run dev
```
Open http://localhost:3000. Check a production build any time with `npm run build`.

## 5. Deploy to Vercel (free, ~3 minutes)

1. Put the folder on GitHub: create a repository at github.com and upload/push this project (GitHub Desktop makes it one click). `.env.local` is git-ignored — never upload it.
2. Go to **vercel.com → Add New → Project → Import** your GitHub repository.
3. Framework is detected as **Next.js** — leave the defaults.
4. Open **Environment Variables** and add (optional): `NEXT_PUBLIC_ORDER_WEBHOOK_URL` and `NEXT_PUBLIC_SITE_URL` (your final address).
5. Press **Deploy**. You get `https://<name>.vercel.app`; add your own domain under **Settings → Domains**.

**Vercel environment variables (both optional):**

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_ORDER_WEBHOOK_URL` | your Google Sheets / Formspree / Discord webhook URL |
| `NEXT_PUBLIC_SITE_URL` | your live address, e.g. `https://misprint.store` (used for share previews, sitemap, canonical links) |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console HTML-tag code (only the `content="…"` value) |

SEO is automatic: `/robots.txt` and `/sitemap.xml` are generated from `src/app/robots.ts` and `src/app/sitemap.ts` (new hoodies you add to `products.ts` appear in the sitemap by themselves).

**Photo folders:** `public/images/products/` (per colour + view), `public/images/hero/` (`hero-primary.jpg`), `public/images/lookbook/`.

Every time you save a change and push to GitHub, the live site updates by itself. Changed an environment variable? Redeploy once.
