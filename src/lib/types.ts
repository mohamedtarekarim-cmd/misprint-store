export type SizeKey = "S" | "M" | "L" | "XL" | "XXL";
export const SIZES: SizeKey[] = ["S", "M", "L", "XL", "XXL"];

export type Category = "PETTY / EX" | "COUPLES / FLEX" | "SIGNATURE" | "EGYPTIAN";
export const CATEGORIES: Category[] = ["PETTY / EX", "COUPLES / FLEX", "SIGNATURE", "EGYPTIAN"];

export type Badge = "BESTSELLER" | "LIMITED" | "NEW" | "COUPLE SET" | "SOLD OUT";

export type View = "back" | "front" | "detail" | "lifestyle";

export interface ColorWay {
  slug: string;
  label: string;
  hex: string; // garment colour
  ink: string; // print colour used on the back + chest mark
  inkLabel: string;
  stock: Record<SizeKey, number>;
  /** Photo views uploaded for this colour (set in products.ts, e.g. jet(stock(...), "back")). */
  photoViews?: View[];
  /** Resolved photo paths — built from photoViews. A view not listed here shows the mockup (no request, no 404). */
  images?: Partial<Record<View, string>>;
}

export interface ProductOption {
  label: string; // e.g. "FOR"
  values: { name: string; backQuote: string }[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  dropLabel: string;
  backQuote: string; // use \n for line breaks
  backSignoff?: string; // small line under the quote
  highlightTypoWord?: string;
  highlightStyle?: "wave" | "line";
  frontSignature: string;
  category: Category;
  isArabic: boolean;
  priceEGP: number;
  compareAtPriceEGP?: number;
  badges: Badge[];
  gsm: string;
  fit: string;
  blurb: string;
  colors: ColorWay[];
  pairedProductSlug?: string;
  option?: ProductOption;
}

export interface CartItem {
  key: string;
  slug: string;
  colorSlug: string;
  size: SizeKey;
  option?: string;
  qty: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: "Confirmed" | "Packed" | "Out for Delivery" | "Delivered";
  customer: {
    name: string;
    phone: string;
    email?: string;
    governorate: string;
    address: string;
    notes?: string;
  };
  payment: { method: "COD" | "InstaPay" | "Vodafone Cash"; reference?: string };
  items: {
    slug: string;
    name: string;
    colorLabel: string;
    colorSlug: string;
    size: SizeKey;
    option?: string;
    qty: number;
    unitEGP: number;
  }[];
  totals: {
    subtotalEGP: number;
    bundleDiscountEGP: number;
    promoDiscountEGP: number;
    shippingEGP: number;
    codFeeEGP: number;
    totalEGP: number;
  };
  promoCode?: string;
}


