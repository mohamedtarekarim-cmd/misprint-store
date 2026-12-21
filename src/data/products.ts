/**
 * ============================================================
 *  MISPRINT. — PRODUCT CATALOG  (single source of truth)
 *  Edit prices, stock, colours or add a hoodie right here.
 *  See HOW_TO_EDIT.md for a step-by-step guide.
 * ============================================================
 *
 * FIELD GUIDE
 *  id / slug            unique id + the page URL (/product/<slug>) — lowercase, dashes, no spaces
 *  name                 product title
 *  dropLabel            "DROP 01"
 *  backQuote            the statement printed on the back. Use \n to break lines.
 *  backSignoff          small line under the quote (optional)
 *  highlightTypoWord    word that gets the red spell-check underline (optional)
 *  highlightStyle       "wave" (spellcheck squiggle) or "line" (editorial straight underline)
 *  frontSignature       tiny left-chest mark — the same on every hoodie
 *  category             "PETTY / EX" | "COUPLES / FLEX" | "SIGNATURE" | "EGYPTIAN"
 *  isArabic             true if the back quote is Arabic
 *  priceEGP             price in Egyptian pounds
 *  compareAtPriceEGP    old price to show crossed out (optional — delete the line for no sale)
 *  badges               "BESTSELLER" | "LIMITED" | "NEW" | "COUPLE SET" | "SOLD OUT"
 *  gsm / fit            fabric + fit text
 *  colors               each colourway: hex (garment), ink (print colour), stock per size
 *  colors[].stock       stock per size for that colour: stock(S, M, L, XL, XXL)
 *  colors[].images      optional real photos for that colour — see PHOTOS below
 *  pairedProductSlug    slug of the hoodie to suggest as the "couple set" partner
 *
 * PHOTOS (per colour, per view — missing ones simply show the studio mockup, no 404s)
 *   1. Drop the file in public/images/products/ with this name:
 *        <slug>-<color-slug>-back.jpg     <slug>-<color-slug>-front.jpg
 *        <slug>-<color-slug>-detail.jpg   <slug>-<color-slug>-lifestyle.jpg
 *   2. Add the view name to that colour's helper call, e.g.  jet(stock(...), "back", "front")
 *      (views: "back" | "front" | "detail" | "lifestyle"). Only listed views load a photo.
 */
import type { ColorWay, Product, SizeKey, View } from "@/lib/types";

const FRONT = "MISPRINT. / PRINTED ON PURPOSE";
const CREAM_INK = "#EDE8DF";
const BLACK_INK = "#0E0E0E";

const stock = (S: number, M: number, L: number, XL: number, XXL: number): Record<SizeKey, number> => ({
  S,
  M,
  L,
  XL,
  XXL,
});

const jet = (s: Record<SizeKey, number>, ...photoViews: View[]): ColorWay => ({
  slug: "jet-black",
  label: "Jet Black",
  hex: "#0E0E0E",
  ink: CREAM_INK,
  inkLabel: "Cream print",
  stock: s,
  photoViews,
});
const ash = (s: Record<SizeKey, number>, ...photoViews: View[]): ColorWay => ({
  slug: "ash-grey",
  label: "Ash Grey",
  hex: "#C7C7C2",
  ink: BLACK_INK,
  inkLabel: "Black print",
  stock: s,
  photoViews,
});
const espresso = (s: Record<SizeKey, number>, ...photoViews: View[]): ColorWay => ({
  slug: "espresso-brown",
  label: "Espresso Brown",
  hex: "#2B1F1A",
  ink: CREAM_INK,
  inkLabel: "Cream print",
  stock: s,
  photoViews,
});
const cream = (s: Record<SizeKey, number>, ...photoViews: View[]): ColorWay => ({
  slug: "cream",
  label: "Off-White Cream",
  hex: "#EDE8DF",
  ink: BLACK_INK,
  inkLabel: "Black print",
  stock: s,
  photoViews,
});

/** Turns each colour's listed photo views into real file paths: /images/products/<slug>-<colour>-<view>.jpg */
const withPhotos = (list: Product[]): Product[] =>
  list.map((p) => ({
    ...p,
    colors: p.colors.map(({ photoViews, ...c }) => ({
      ...c,
      images: photoViews?.length ? Object.fromEntries(photoViews.map((v) => [v, `/images/products/${p.slug}-${c.slug}-${v}.jpg`])) : undefined,
    })),
  }));

export const products: Product[] = withPhotos([
  {
    id: "msp-001",
    slug: "biggest-fan",
    name: "“Biggest Fan” Hoodie",
    dropLabel: "DROP 01",
    backQuote: "MY GIRLFRIEND\nIS MY\nBIGGEST FAN",
    backSignoff: "— MISPRINT.",
    frontSignature: FRONT,
    category: "COUPLES / FLEX",
    isArabic: false,
    priceEGP: 890,
    compareAtPriceEGP: 1090,
    badges: ["BESTSELLER"],
    gsm: "420 GSM Heavyweight Fleece",
    fit: "Oversized Boxy",
    blurb: "The one that started it. Quiet on the chest, loud on the back, proud on purpose.",
    colors: [
      jet(stock(6, 12, 9, 7, 3)),
      espresso(stock(4, 8, 4, 5, 2)),
      cream(stock(5, 9, 6, 4, 2)),
    ],
    pairedProductSlug: "her-biggest-headache",
    option: {
      label: "WHO’S WEARING",
      values: [
        { name: "BOYFRIEND", backQuote: "MY GIRLFRIEND\nIS MY\nBIGGEST FAN" },
        { name: "GIRLFRIEND", backQuote: "MY BOYFRIEND\nIS MY\nBIGGEST FAN" },
      ],
    },
  },
  {
    id: "msp-002",
    slug: "still-regerts-it",
    name: "“Still Regerts It” Hoodie",
    dropLabel: "DROP 01",
    backQuote: "MY EX\nSTILL\nREGERTS\nIT",
    backSignoff: "*printed on purpose.",
    highlightTypoWord: "REGERTS",
    highlightStyle: "wave",
    frontSignature: FRONT,
    category: "PETTY / EX",
    isArabic: false,
    priceEGP: 890,
    compareAtPriceEGP: 1090,
    badges: ["LIMITED"],
    gsm: "420 GSM Heavyweight Fleece",
    fit: "Oversized Boxy",
    blurb: "Spelled wrong. Meant right. The typo is the point — the spellcheck squiggle is printed in.",
    colors: [jet(stock(5, 10, 8, 6, 2), "back"), ash(stock(3, 7, 5, 4, 1))], // jet-black back photo is uploaded
  },
  {
    id: "msp-003",
    slug: "taken-out-of-context",
    name: "“Taken Out Of Context” Hoodie",
    dropLabel: "DROP 01",
    backQuote: "TAKEN\nOUT OF\nCONTEXT.",
    backSignoff: "— MISPRINT.",
    highlightTypoWord: "CONTEXT.",
    highlightStyle: "line",
    frontSignature: FRONT,
    category: "SIGNATURE",
    isArabic: false,
    priceEGP: 890,
    compareAtPriceEGP: 1090,
    badges: ["NEW"],
    gsm: "420 GSM Heavyweight Fleece",
    fit: "Oversized Boxy",
    blurb: "Everything you said, framed by a red editor’s underline. Read it however you like.",
    colors: [jet(stock(7, 11, 10, 6, 3)), ash(stock(4, 8, 6, 4, 2)), espresso(stock(3, 6, 5, 3, 1))],
  },
  {
    id: "msp-004",
    slug: "her-biggest-headache",
    name: "“Her Biggest Headache” Couple Set",
    dropLabel: "DROP 01",
    backQuote: "MY GIRLFRIEND\nTOLD ME\nTO WEAR THIS",
    backSignoff: "— MISPRINT.",
    frontSignature: FRONT,
    category: "COUPLES / FLEX",
    isArabic: false,
    priceEGP: 890,
    compareAtPriceEGP: 1090,
    badges: ["COUPLE SET"],
    gsm: "420 GSM Heavyweight Fleece",
    fit: "Oversized Boxy",
    blurb: "The other half of the set. Wear it as proof that you listen. Sometimes.",
    colors: [cream(stock(5, 8, 7, 4, 2)), jet(stock(6, 9, 8, 5, 2))],
    pairedProductSlug: "biggest-fan",
  },
  {
    id: "msp-005",
    slug: "blocked-and-thriving",
    name: "“Blocked & Thriving” Hoodie",
    dropLabel: "DROP 01",
    backQuote: "10/10\nWOULD BLOCK\nMY EX AGAIN",
    backSignoff: "★★★★★",
    frontSignature: FRONT,
    category: "PETTY / EX",
    isArabic: false,
    priceEGP: 890,
    compareAtPriceEGP: 1090,
    badges: [],
    gsm: "420 GSM Heavyweight Fleece",
    fit: "Oversized Boxy",
    blurb: "A five-star review of the best decision you ever made. Printed large, no apology.",
    colors: [espresso(stock(4, 9, 7, 5, 2)), jet(stock(6, 10, 9, 6, 3))],
  },
  {
    id: "msp-006",
    slug: "mafhoom-ghalat",
    name: "“مفهوم غلط.” Hoodie",
    dropLabel: "DROP 01",
    backQuote: "مفهوم غلط.",
    backSignoff: "MISPRINT.",
    frontSignature: FRONT,
    category: "EGYPTIAN",
    isArabic: true,
    priceEGP: 890,
    compareAtPriceEGP: 1090,
    badges: ["LIMITED"],
    gsm: "420 GSM Heavyweight Fleece",
    fit: "Oversized Boxy",
    blurb: "“A wrong idea.” Our first Arabic statement — sharp, modern, unmistakably ours.",
    colors: [jet(stock(5, 9, 8, 5, 2)), ash(stock(3, 6, 5, 3, 1)), cream(stock(4, 7, 6, 4, 2))],
  },
]);






