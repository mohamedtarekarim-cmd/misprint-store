/**
 * LOOKBOOK — editorial campaign tiles.
 * To use real campaign photos: drop files into public/images/lookbook/ and set `image` below,
 * e.g. image: "/images/lookbook/look-01.jpg". Until then a studio scene is drawn automatically.
 */
export interface Look {
  id: string;
  title: string;
  caption: string;
  slug: string; // product to shop
  colorSlug: string;
  view: "front" | "back";
  tone: "ink" | "bone" | "stone" | "espresso";
  aspect: "tall" | "square" | "wide";
  hotspot: { x: number; y: number }; // % position of the "Shop this hoodie" tag
  image?: string;
}

export const looks: Look[] = [
  { id: "look-01", title: "Petty by design", caption: "Back print, front row.", slug: "still-regerts-it", colorSlug: "jet-black", view: "back", tone: "stone", aspect: "tall", hotspot: { x: 52, y: 44 } },
  { id: "look-02", title: "The Sada Front", caption: "Nothing to say. Until you turn around.", slug: "taken-out-of-context", colorSlug: "ash-grey", view: "front", tone: "ink", aspect: "square", hotspot: { x: 62, y: 36 } },
  { id: "look-03", title: "Couple set", caption: "Matching, but make it petty.", slug: "her-biggest-headache", colorSlug: "cream", view: "back", tone: "espresso", aspect: "tall", hotspot: { x: 50, y: 48 } },
  { id: "look-04", title: "مفهوم غلط.", caption: "A wrong idea, correctly printed.", slug: "mafhoom-ghalat", colorSlug: "jet-black", view: "back", tone: "bone", aspect: "wide", hotspot: { x: 50, y: 50 } },
  { id: "look-05", title: "Five stars", caption: "Would block again.", slug: "blocked-and-thriving", colorSlug: "espresso-brown", view: "back", tone: "stone", aspect: "square", hotspot: { x: 50, y: 46 } },
  { id: "look-06", title: "Biggest fan", caption: "Quietly loud.", slug: "biggest-fan", colorSlug: "cream", view: "back", tone: "ink", aspect: "tall", hotspot: { x: 50, y: 46 } },
];
