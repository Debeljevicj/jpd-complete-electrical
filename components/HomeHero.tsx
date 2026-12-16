import Image from 'next/image';
import Link from 'next/link';
import { Phone, Star } from 'lucide-react';
import EnquiryForm from '@/components/EnquiryForm';
import YearsExperience from '@/components/YearsExperience';
import { yearsExperience } from '@/lib/experience';
import { reviews } from '@/lib/reviews';

const google = reviews.filter((r) => r.source === 'Google');
const rating = (google.reduce((t, r) => t + r.rating, 0) / google.length).toFixed(1);

const PHOTO = {
    src: '/images/justin_meter_box_switchboard.webp',
    alt: 'Justin Debeljevic working on a switchboard in a brick wall',
};

/**
 * Two layouts, both taken from JPD's Instagram. From xl it's the three pinned
 * posts: white panel, JPD mark, gold lines curving into navy, Justin on the
 * tools. On phones and tablets it's a job post: the photo first, fading into
 * navy with the words over the fade.
 */
export default function HomeHero() {
    return (
        <section className="relative isolate overflow-hidden bg-navy xl:bg-transparent xl:bg-gradient-to-br xl:from-white xl:via-white xl:to-[#E9EDF1]">
            {/* Phone and tablet photo */}
            <div className="absolute inset-x-0 top-0 -z-10 h-[104vw] max-h-[600px] overflow-hidden xl:hidden">
                <Image src={PHOTO.src} alt={PHOTO.alt} fill priority sizes="100vw" className="origin-[30%_40%] scale-[1.12] object-cover object-[50%_42%]" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent from-40% via-navy/80 via-70% to-navy" />
            </div>

            <Image
                src="/jpd-mark.png"
                alt=""
                aria-hidden
                width={488}
                height={188}
                className="pointer-events-none absolute -left-16 bottom-[-40px] -z-10 hidden w-[820px] max-w-none opacity-[0.05] xl:block"
            />

            <div className="container-custom xl:grid xl:min-h-[760px] xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-[22rem]">
                <div className="pb-8 pt-[min(79vw,440px)] text-white xl:sticky xl:top-[72px] xl:self-start xl:pb-[200px] xl:pt-[88px] xl:text-navy">
                    <h1 className="font-heading font-semibold">
                        <span className="phone:sr-only block text-[13px] font-semibold uppercase tracking-[0.14em] text-gold sm:text-base xl:text-[#856A26]">
                            Electrical work you can trust
                        </span>{' '}
                        {/* Two lines on a phone, sized to the screen so they fill it; three on a desktop. */}
                        <span className="mt-2.5 block text-[12vw] leading-[1.04] tracking-[-0.035em] sm:text-7xl xl:mt-6 xl:text-[5.1rem] xl:leading-[1.02]">
                            Reliable. <span className="xl:block">Honest.</span>{' '}
                            <span className="block text-gold xl:text-gold-dark">Professional.</span>
                        </span>
                    </h1>
                    <p className="mt-3 max-w-sm text-[17px] md:mt-4 leading-relaxed text-white/90 sm:text-lg xl:mt-7 xl:text-neutral-slate">
                        You&apos;ll deal with Justin, not a call centre.<span className="phone:hidden"> We show up, clean up and keep our promises.</span>
                    </p>
                    <div className="mt-6 gap-3 phone:grid md:flex xl:mt-9">
                        <a href="tel:0435006420" className="pill pill-gold px-6 phone:min-h-[54px] phone:text-[17px]">
                            <Phone className="h-4 w-4" /> Call Justin
                        </a>
                        <Link
                            href="/recent-work"
                            className="pill pill-hero px-6 phone:hidden"
                        >
                            See our work
                        </Link>
                    </div>
                    {/* A phone gets the one line of proof; the desktop has the room for all three. */}
                    <Link href="/reviews" className="mt-5 hidden items-center justify-center gap-2 text-sm text-white/90 phone:flex">
                        <Star className="h-4 w-4 fill-gold text-gold" aria-hidden />
                        <span>
                            <strong className="font-semibold text-white">{rating}</strong> from {google.length} Google reviews
                        </span>
                    </Link>
                    <dl className="phone:hidden mt-7 flex justify-between gap-3 sm:justify-start sm:gap-12 xl:mt-12 xl:gap-10">
                        {/* The desktop has this as the white card beside the photo. */}
                        <div className="flex flex-col-reverse justify-end xl:hidden">
                            <dt className={SMALL}>
                                <Link href="/reviews" className="underline decoration-white/40 underline-offset-4">{google.length} Google reviews</Link>
                            </dt>
                            <dd className={`${BIG} flex items-center gap-1.5`}>
                                {rating} <Star className="h-5 w-5 fill-gold text-gold" aria-label="stars" />
                            </dd>
                        </div>
                        <div className="flex flex-col-reverse justify-end">
                            <dt className={SMALL}>Years&apos; experience</dt>
                            <dd className={BIG}><YearsExperience built={yearsExperience()} /></dd>
                        </div>
                        <div className="flex flex-col-reverse justify-end">
                            <dt className={SMALL}><span className="hidden xl:inline">Licence </span>PGE296191</dt>
                            <dd className={BIG}>NECA<span className="hidden text-lg tracking-normal xl:inline"> member</span></dd>
                        </div>
                    </dl>
                </div>

                <div className="relative z-0">
                    {/* The desktop's navy half, from behind the form to the edge of the screen. */}
                    <div className="absolute -left-[20.5rem] bottom-0 right-[-50vw] top-10 -z-10 hidden xl:block">
                        {[44, 26, 10].map((gap, i) => (
                            <span
                                key={gap}
                                aria-hidden
                                className={`absolute bottom-0 right-0 rounded-tl-[220px] border-l border-t ${['border-navy/10', 'border-navy/15', 'border-gold'][i]}`}
                                style={{ top: -gap, left: -gap }}
                            />
                        ))}
                        <div className="absolute inset-0 overflow-hidden rounded-tl-[210px] bg-navy">
                            <div className="absolute left-0 top-0 h-[660px] w-[640px]">
                                <Image src={PHOTO.src} alt={PHOTO.alt} fill priority sizes="640px" className="object-cover object-[50%_24%]" />
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent from-55% to-navy" />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent from-50% to-navy" />
                            </div>
                        </div>
                    </div>

                    {/* Sits across the line between the two halves, like the pinned post. */}
                    <Link
                        href="/reviews"
                        className="absolute -left-[23rem] top-[540px] z-10 hidden items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-navy shadow-xl shadow-navy/20 xl:flex"
                    >
                        <span className="font-heading text-4xl font-semibold leading-none tracking-tight">{rating}</span>
                        <span>
                            <span className="flex gap-0.5 text-gold">
                                {[0, 1, 2, 3, 4].map((i) => (
                                    <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden />
                                ))}
                            </span>
                            <span className="mt-1 block text-[13px] leading-none text-neutral-slate">{google.length} Google reviews</span>
                        </span>
                    </Link>

                    <div className="pb-[120px] md:pb-[190px] xl:pt-[104px]">
                        <div className="rounded-2xl bg-white p-5 shadow-2xl shadow-black/30 sm:p-7">
                            <h2 className="font-heading text-2xl phone:text-[2rem] phone:leading-tight font-semibold tracking-tight text-navy">Get a free quote</h2>
                            <p className="mb-4 mt-1 text-sm phone:mb-5 phone:text-[17px] text-neutral-slate sm:mb-5">Justin replies, usually the same day.</p>
                            <EnquiryForm start />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

const BIG = 'font-heading text-[1.75rem] font-semibold leading-none tracking-tight xl:text-4xl';
const SMALL = 'mt-1.5 text-[13px] opacity-85 xl:text-sm';
