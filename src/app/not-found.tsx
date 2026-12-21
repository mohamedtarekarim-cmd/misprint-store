import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-28 text-center">
      <p className="label mb-4 text-ink/60">ERROR 404</p>
      <h1 className="display text-7xl md:text-9xl">
        PAGE <span className="spell">MISSPRINTED</span>.
      </h1>
      <p className="mt-6 max-w-md text-ink/70">This one wasn’t on purpose. The page you’re after doesn’t exist.</p>
      <Link href="/shop" className="btn mt-8">BACK TO THE SHOP</Link>
    </section>
  );
}
