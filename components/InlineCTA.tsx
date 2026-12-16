import Image from 'next/image';
import Link from 'next/link';
import { Phone, ArrowRight } from 'lucide-react';

const PHONE = '0435 006 420';
const PHONE_HREF = 'tel:0435006420';

interface InlineCTAProps {
    heading: string;
    body?: string;
    /** Where the secondary button goes. Defaults to the contact form. */
    quoteHref?: string;
    quoteLabel?: string;
    /** The colour of the section above it. The card straddles the join into the next one. */
    after?: 'white' | 'offwhite';
    /**
     * For inside an article: stacked, and without the photo.
     */
    boxed?: boolean;
}

/**
 * Mid-page conversion prompt for long pages.
 *
 * Measured on a suburb page at 375px: the page runs 12,700px, and there was a
 * 7,300px stretch — about nine phone screens — between the hero buttons and the
 * next chance to act, covering the local-relevance copy and the service grid.
 * That is the part of the page doing the persuading, and a reader who decided
 * halfway through had nothing to tap.
 *
 * Mobile specifics that matter here:
 * - Two buttons side by side, each half the width, so neither is a small target.
 * - min-h-[52px] keeps both above the ~48px touch-target guidance.
 * - Phone is the primary action, because for a trade the conversion is a call.
 * - No fixed positioning: the sticky bar already owns the bottom of the screen
 *   and a second floating element would fight it.
 */
export default function InlineCTA({
    heading,
    body,
    quoteHref = '/contact',
    quoteLabel = 'Get a Free Quote',
    after = 'offwhite',
    boxed = false,
}: InlineCTAProps) {
    const buttons = (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
            <a href={PHONE_HREF} className="pill pill-gold min-h-[52px] text-base phone:px-3">
                <Phone className="h-5 w-5 shrink-0" /> <span className="phone:hidden">{PHONE}</span><span className="md:hidden">Call Justin</span>
            </a>
            <Link href={quoteHref} className="pill pill-ghost-dark min-h-[52px] text-base phone:px-3">
                <span className="phone:hidden">{quoteLabel}</span><span className="md:hidden">Free quote</span> <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
        </div>
    );

    if (boxed) {
        return (
            <section className="navy-depth my-10 rounded-2xl px-6 py-7 shadow-[0_24px_40px_-24px_rgba(0,59,92,0.8)] md:px-8 md:py-9" aria-label="Contact JPD Complete Electrical">
                <h2 className="font-heading text-xl font-semibold leading-snug tracking-tight md:text-2xl">{heading}</h2>
                {body && <p className="mt-2 leading-relaxed text-white/80">{body}</p>}
                {buttons}
            </section>
        );
    }

    const first = after === 'white';
    return (
        <section
            className={first ? 'bg-[linear-gradient(#fff_50%,#F7F5F0_50%)]' : 'bg-[linear-gradient(#F7F5F0_50%,#fff_50%)]'}
            aria-label="Contact JPD Complete Electrical"
        >
            <div className="container-custom py-2">
                <div className="navy-depth no-curve grid rounded-3xl shadow-[0_34px_56px_-30px_rgba(0,59,92,0.85)] md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_400px]">
                    <div className="px-6 pb-8 pt-6 md:py-12 md:pl-10 lg:py-14 lg:pl-14">
                        <h2 className="display text-3xl md:text-4xl lg:text-5xl">{heading}</h2>
                        {body && <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">{body}</p>}
                        {buttons}
                    </div>
                    {/* Justin, fading into the navy. Above the words on a phone. */}
                    <div className="relative order-first h-56 md:order-none md:h-auto">
                        <Image
                            src={first ? '/images/justin_portrait_new.webp' : '/images/justin_meter_box_switchboard.webp'}
                            alt={first ? 'Justin Debeljevic, owner and electrician at JPD Complete Electrical' : 'Justin Debeljevic working on a switchboard'}
                            fill
                            sizes="(max-width: 767px) 100vw, 400px"
                            className={`object-cover [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] md:[mask-image:linear-gradient(to_right,transparent,#000_45%)] ${first ? 'origin-[45%_0%] scale-[1.12] object-[50%_14%]' : 'object-[30%_30%]'}`}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
