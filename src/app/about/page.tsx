import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/ui";
import { storeConfig } from "@/config/store.config";

export const metadata: Metadata = { title: "Our story", description: "Why MISPRINT.? Clean fronts, loud backs, printed on purpose — born in Egypt.", alternates: { canonical: "/about" } };

const STANDARDS = [
  { t: "420 GSM cotton fleece", d: "Heavyweight, brushed inside, built to hold its shape wash after wash." },
  { t: "Oversized boxy cut", d: "Dropped shoulder, wide body, ribbed cuffs and hem. It’s meant to be big." },
  { t: "One fixed chest mark", d: "7 cm, left chest, every hoodie. Never louder than the back." },
];

export default function AboutPage() {
  return (
    <>
      <section className="on-dark -mt-0 bg-ink text-bone">
        <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-8 md:py-32">
          <p className="label mb-5 text-bone/60">OUR STORY</p>
          <h1 className="display text-[18vw] sm:text-[14vw] md:text-[10vw]">WHY<br />MISPRINT.?</h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-bone/75">Because the best things get said by accident, and the best accidents are planned.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 md:grid-cols-12 md:px-8 md:py-28">
        <Reveal className="md:col-span-5">
          <h2 className="display text-5xl md:text-6xl">THE IDEA</h2>
        </Reveal>
        <Reveal className="space-y-5 text-lg leading-relaxed text-ink/80 md:col-span-7" delay={0.1}>
          <p>A misprint is a mistake that made it onto the page. We took that idea and flipped it: every hoodie we make is a mistake you meant.</p>
          <p>The front is completely clean — we call it <em>sada</em> — carrying only a small left-chest mark. The back is where we get loud: petty, funny, tender, Egyptian, unapologetic. Statements you can read from behind.</p>
          <p>Born in Egypt, built for anywhere. Our tagline is the brief: <span className="spell">Printed On Purpose</span>.</p>
        </Reveal>
      </section>

      <section className="border-y border-ink bg-bone">
        <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-8">
          <h2 className="display mb-10 text-5xl md:text-6xl">FABRIC STANDARDS</h2>
          <div className="grid gap-px bg-stone md:grid-cols-3">
            {STANDARDS.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.08} className="care-tag bg-bone p-6 md:p-8">
                <p className="label mb-6 text-[10px] text-ink/50">Nº 0{i + 1}</p>
                <p className="display text-3xl">{s.t}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 md:grid-cols-12 md:px-8 md:py-28">
        <Reveal className="md:col-span-5">
          <h2 className="display text-5xl md:text-6xl">THE DROP MODEL</h2>
        </Reveal>
        <Reveal className="space-y-5 text-lg leading-relaxed text-ink/80 md:col-span-7" delay={0.1}>
          <p>We release in numbered drops — small, sharp, and focused. Drop 01 is live now: six statements, up to three colourways each.</p>
          <p>Want first access to Drop 02? Join the waitlist with your email or WhatsApp number — you’ll hear before everyone else.</p>
          <div className="flex flex-col gap-3 pt-3 sm:flex-row">
            <Link href="/shop" className="btn">SHOP DROP 01</Link>
            <a href={`https://instagram.com/${storeConfig.instagramHandle}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">FOLLOW @{storeConfig.instagramHandle.toUpperCase()}</a>
          </div>
        </Reveal>
      </section>
    </>
  );
}



