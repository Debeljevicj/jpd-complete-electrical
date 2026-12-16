'use client';

// A client component only because the suburb data it reads lives in SuburbMap,
// which is one. Nothing here holds state.
import Image from 'next/image';
import Link from 'next/link';
import SuburbMap, { MapCredit, PAGE_SUBURBS, suburbShapes } from '@/components/SuburbMap';

interface WhereWeWorkProps {
    /** Suburb name to its page, for the map and the list under the copy. */
    hrefs: Record<string, string>;
}

// Nearest to Wynn Vale first, for the list of suburb pages under the copy.
const ORDER = suburbShapes
    .filter((s) => PAGE_SUBURBS.includes(s.name))
    .sort((a, b) => a.km - b.km)
    .map((s) => s.name);

const EVERY_SUBURB = suburbShapes.map((s) => s.name);

/**
 * "Wynn Vale based. All of Adelaide." A still map: Wynn Vale in gold, and every
 * suburb drawn carries its name, not only the fifteen with a page, so it reads
 * as the area we work in rather than a short list. The fifteen are links.
 *
 * It used to light up suburb by suburb on scroll. Justin found that didn't
 * come across as working (15 Nov 2026), so nothing here moves.
 */
export default function WhereWeWork({ hrefs }: WhereWeWorkProps) {
    return (
        <section className="relative isolate overflow-hidden bg-navy text-white">
            {/* Depth: a lighter blue glow behind the map, the JPD mark, and the gold curve from the hero. */}
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_75%_at_50%_72%,#0E5F8A_0%,transparent_75%)] lg:bg-[radial-gradient(48%_80%_at_72%_50%,#0E5F8A_0%,transparent_78%)]" />
            <Image
                src="/jpd-mark.png"
                alt=""
                aria-hidden
                width={488}
                height={188}
                className="pointer-events-none absolute -bottom-6 -left-12 -z-10 w-[420px] max-w-none opacity-[0.07] brightness-0 invert lg:-bottom-12 lg:w-[760px]"
            />
            {['border-gold/70', 'border-white/20', 'border-white/10'].map((line, i) => (
                <span
                    key={line}
                    aria-hidden
                    className={`pointer-events-none absolute -right-1 -top-1 -z-10 rounded-bl-[110px] border-b border-l lg:rounded-bl-[190px] ${line}`}
                    style={{ width: `calc(30% + ${i * 16}px)`, height: 96 + i * 16 }}
                />
            ))}
            <div className="container-custom py-16 md:py-24">
                <div className="mx-auto grid max-w-6xl items-center gap-6 md:gap-10 lg:grid-cols-[4fr_6fr] lg:gap-14">
                    <div className="relative z-10">
                        <p className="eyebrow eyebrow-on-dark mb-5">Where we work</p>
                        <h2 className="display text-4xl md:text-6xl">
                            Wynn Vale based. <span className="block text-gold">All of Adelaide.</span>
                        </h2>
                        <p className="mt-5 max-w-md text-base leading-relaxed text-white/75 md:text-lg">
                            The north-east is where we work most days and where we can usually get to you fastest. We take jobs right
                            across the metro area too.
                        </p>
                        <ul className="phone:hidden mt-7 flex flex-wrap gap-2 text-sm">
                            {ORDER.map((name) => (
                                <li key={name}>
                                    <Link href={hrefs[name]} className={`inline-flex min-h-[38px] items-center rounded-lg border px-3.5 font-medium transition-colors ${name === 'Wynn Vale' ? 'border-gold bg-gold text-navy' : 'border-white/15 bg-white/[0.08] text-white/90 hover:border-gold hover:text-gold'}`}>
                                        {name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <Link href="/service-areas" className="pill pill-gold mt-7 phone:hidden">
                            All areas
                        </Link>
                    </div>

                    <div>
                        <SuburbMap
                            title="Map of the Adelaide suburbs JPD works in most, with Wynn Vale highlighted"
                            frame={EVERY_SUBURB}
                            labelled={EVERY_SUBURB}
                            selected="Wynn Vale"
                            hrefs={hrefs}
                            raised
                        />
                        <Link href="/service-areas" className="pill pill-gold mt-4 w-full md:hidden">
                            Find your suburb
                        </Link>
                        <MapCredit className="mt-4 md:mt-2 text-white/40" />
                    </div>
                </div>
            </div>
        </section>
    );
}
