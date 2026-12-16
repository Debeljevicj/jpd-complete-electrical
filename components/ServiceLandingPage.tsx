import { Fragment } from 'react';
import Link from 'next/link';
import { Phone, Check, ArrowRight, Receipt, MapPin } from 'lucide-react';
import TrustBadges from './TrustBadges';
import PhotoSlot from './PhotoSlot';
import Accordion from './Accordion';
import ServiceIcon from './ServiceIcon';
import RecentJobs from './RecentJobs';
import FeaturedJob from './FeaturedJob';
import MoreOnPhone from './MoreOnPhone';
import JobPhotoStrip from './JobPhotoStrip';
import ClosingCTA from './ClosingCTA';
import { serviceBySlug, type Service } from '@/data/services';
import { suburbs } from '@/data/suburbs';
import { workForService, stripCount } from '@/lib/service-work';
import { workCategories, jobsForCategory } from '@/lib/recent-work';
import JsonLdBlocks from '@/components/JsonLdBlocks';

const SITE = 'https://jpdcompleteelectrical.com.au';
const PHONE = '0435 006 420';
const PHONE_HREF = 'tel:0435006420';

export default function ServiceLandingPage({ service }: { service: Service }) {
    const { slug, name, icon, photo, h1, intro, sections, priceFactors, faqs, related, description } = service;

    const { featured, gridJobs, gridLimit, photos } = workForService(slug);
    // The recent-work archive this service files into, for the "see every job" link.
    const category = workCategories.find((c) => c.services.includes(slug));

    // The photo strip sits after the first body section, so the sections below it
    // shift one step in the white/off-white alternation to keep it unbroken.
    const hasStrip = stripCount(photos) > 0;
    const sectionBg = (index: number) =>
        (index + (hasStrip && index > 0 ? 1 : 0)) % 2 === 0 ? 'bg-white' : 'bg-neutral-offwhite';

    const serviceSchema = {
        '@context': 'https://schema.org',
        '@type': 'Service',
        '@id': `${SITE}/${slug}/#service`,
        name,
        description,
        serviceType: name,
        url: `${SITE}/${slug}/`,
        // Reference the canonical business node from JsonLd.tsx rather than redeclaring it.
        provider: { '@id': `${SITE}/#business` },
        areaServed: suburbs.map((s) => ({
            '@type': 'Place',
            name: `${s.name}, South Australia`,
        })),
    };

    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${SITE}/${slug}/#faq`,
        mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
    };

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE}/services/` },
            { '@type': 'ListItem', position: 3, name, item: `${SITE}/${slug}/` },
        ],
    };

    return (
        <>
            <JsonLdBlocks items={[serviceSchema, faqSchema, breadcrumbSchema]} />

            {/* Hero */}
            <section className="navy-depth py-10 md:py-20">
                <div className="container-custom">
                    {/* Buttons above the intro on phones, below it from md up. Same
                        reason as the suburb hero: at 375px the intro left them at
                        ~600-700px, under the fold once the browser's bars are drawn. */}
                    {/* With a job photo, it sits beside the text from lg up and under it
                        below that, so the buttons stay where the comment above put them. */}
                    <div className={photo ? 'grid gap-10 lg:gap-12 items-center lg:grid-cols-[1.15fr_1fr]' : ''}>
                    <div className="max-w-3xl flex flex-col min-w-0">
                        <div className="phone:hidden self-start inline-flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full border border-white/20 mb-5">
                            <ServiceIcon name={icon} className="w-4 h-4 text-gold" />
                            <span className="text-xs font-semibold tracking-wide uppercase text-gold">{name}</span>
                        </div>
                        <h1 className="display text-4xl md:text-6xl mb-5 md:mb-4">{h1}</h1>
                        <p className="order-last md:order-none text-base md:text-xl text-gray-300 leading-relaxed mt-6 md:mt-0 md:mb-8">
                            {intro}
                        </p>
                        <div className="grid grid-cols-2 sm:flex sm:flex-row gap-3 sm:gap-4">
                            <a
                                href={PHONE_HREF}
                                className="btn btn-gold text-sm sm:text-base md:text-lg px-3 sm:px-6 md:px-8 py-3 inline-flex items-center justify-center gap-2"
                            >
                                <Phone className="w-5 h-5 flex-shrink-0" />
                                <span className="sm:hidden">Call Now</span>
                                <span className="hidden sm:inline">Call {PHONE}</span>
                            </a>
                            <Link
                                href="/contact"
                                className="btn btn-glass text-sm sm:text-base md:text-lg px-3 sm:px-6 md:px-8 py-3"
                            >
                                Get a Free Quote
                            </Link>
                        </div>
                    </div>
                    {photo && (
                        <figure className="min-w-0">
                            <PhotoSlot
                                src={photo.src}
                                alt={photo.alt}
                                focus={photo.focus}
                                variant="hero"
                                sizes="(max-width: 1023px) 100vw, 560px"
                                priority
                                className="rounded-xl ring-1 ring-white/15 shadow-2xl"
                            />
                            <figcaption className="mt-3 text-sm text-gray-300 flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-gold shrink-0" aria-hidden />
                                {photo.suburb ? `Our work in ${photo.suburb}` : 'Our work'}
                            </figcaption>
                        </figure>
                    )}
                    </div>
                </div>
            </section>

            {/* Trust badges */}
            <div className="bg-white border-b border-gray-100 py-4">
                <div className="container-custom">
                    <TrustBadges className="justify-center" />
                </div>
            </div>

            {/* Body sections */}
            {sections.map((section, index) => (
                <Fragment key={section.heading}>
                    <section className={`section-padding ${sectionBg(index)}`}>
                        <div className="container-custom">
                            {/* Heading to the left of its copy from lg, so a run of these doesn't leave half the page empty. */}
                            <div className="grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:py-6">
                                <h2 className="display gold-underline self-start text-3xl text-navy md:text-4xl lg:sticky lg:top-28">
                                    {section.heading}
                                </h2>
                                <div>
                                <Copy paragraphs={section.body.slice(0, 1)} />
                                {section.body.length > 1 && (
                                    <MoreOnPhone>
                                        <Copy paragraphs={section.body.slice(1)} />
                                    </MoreOnPhone>
                                )}
                                {section.bullets && (
                                    <ul className="mt-6 space-y-3">
                                        {section.bullets.map((bullet) => (
                                            <li key={bullet} className="card flex items-start gap-3 p-4 md:p-4 phone:rounded-none phone:border-0 phone:border-b phone:border-navy/10 phone:bg-transparent phone:px-0 phone:pb-3 phone:pt-0 phone:shadow-none">
                                                <span className="mt-0.5 flex h-6 w-6 md:h-7 md:w-7 shrink-0 items-center justify-center rounded-full bg-navy">
                                                    <Check className="h-4 w-4 text-gold" />
                                                </span>
                                                <span className="text-neutral-slate text-base md:text-lg leading-relaxed">{bullet}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Real job photos break up the text early, rather than waiting
                        for the job cards at the foot of the page. */}
                    {index === 0 && (
                        <JobPhotoStrip photos={photos} heading={`Photos From Our ${name} Jobs`} />
                    )}
                </Fragment>
            ))}

            {/* What drives the price: the pitch on the left, the factors as a ruled list on the right */}
            <section className="bg-warm-50">
                <div className="container-custom py-14 md:py-24">
                    <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[2fr_3fr] md:gap-16">
                        <div>
                            <p className="eyebrow mb-5">Price</p>
                            <h2 className="display text-3xl text-navy md:text-5xl">What Drives the Price</h2>
                            <p className="mt-5 text-base leading-relaxed text-neutral-slate md:text-lg">
                                We aren&apos;t going to publish a headline figure that turns into something else once we&apos;re on
                                site. What we&apos;ll do is tell you exactly what moves the number, so you can see where your
                                job is likely to sit before you call.
                            </p>
                            <a href={PHONE_HREF} className="pill pill-ghost-light mt-7">
                                <Phone className="h-4 w-4" />
                                Call {PHONE}
                            </a>
                        </div>
                        <div>
                            <ul className="border-t-2 border-navy">
                                {priceFactors.map((factor) => (
                                    <li key={factor} className="border-b border-navy/10 py-4 font-heading text-base font-medium leading-snug text-navy md:text-lg">
                                        {factor}
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-6 border-l-2 border-gold pl-4 text-sm leading-relaxed text-neutral-slate">
                                Quotes are free, fixed, and state what&apos;s included and excluded. If we think something might
                                turn up once we open things up, you hear about it before we start rather than on the invoice.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Suburb coverage */}
            <section className="section-padding bg-white">
                <div className="container-custom">
                    <div className="max-w-3xl mb-8">
                        <h2 className="text-2xl md:text-3xl font-bold text-navy mb-4 gold-underline">
                            Where We Do This Work
                        </h2>
                        <p className="text-neutral-slate text-base md:text-lg leading-relaxed">
                            We service all of Adelaide. Being based in Wynn Vale, these are the suburbs we're in most
                            often and where we can usually get to you fastest. Pick yours for local detail, and if you
                            are somewhere else in the metro area, just call and ask.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {suburbs.map((s) => (
                            <Link
                                key={s.slug}
                                href={`/${s.slug}`}
                                className="chip"
                            >
                                <span className="phone:hidden">{name}&nbsp;</span>{s.name}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQs */}
            <section className="section-padding bg-neutral-offwhite">
                <div className="container-custom max-w-4xl">
                    <h2 className="text-2xl md:text-3xl font-bold text-navy mb-8 gold-underline">
                        Common Questions About {name}
                    </h2>
                    <Accordion items={faqs} />
                </div>
            </section>

            {/* Related services */}
            {related.length > 0 && (
                <section className="section-padding bg-white">
                    <div className="container-custom">
                        <h2 className="text-2xl md:text-3xl font-bold text-navy mb-8 gold-underline">
                            Related Services
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                            {related.map((relatedSlug) => {
                                const relatedService = serviceBySlug[relatedSlug];
                                if (!relatedService) return null;
                                return (
                                    <Link
                                        key={relatedSlug}
                                        href={`/${relatedSlug}`}
                                        className="card group hover:border-gold hover:shadow-md transition-all phone:p-4"
                                    >
                                        <div className="w-11 h-11 rounded-lg bg-navy flex items-center justify-center mb-3 group-hover:bg-gold transition-colors">
                                            <ServiceIcon
                                                name={relatedService.icon}
                                                className="w-5 h-5 text-gold group-hover:text-navy transition-colors"
                                            />
                                        </div>
                                        <h3 className="font-bold text-navy mb-1 group-hover:text-gold transition-colors">
                                            {relatedService.name}
                                        </h3>
                                        <p className="phone:hidden text-sm text-neutral-slate leading-snug mb-3">
                                            {relatedService.blurb}
                                        </p>
                                        <span className="inline-flex items-center gap-1 text-sm font-bold text-navy group-hover:text-gold">
                                            Read more <ArrowRight className="w-4 h-4" />
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {featured && <FeaturedJob job={featured} serviceSlug={slug} />}

            {/* Real jobs, where one is written up for this service. Sits immediately
                before the CTA so the proof is the last thing read before the ask. */}
            <RecentJobs
                jobs={gridJobs}
                limit={gridLimit}
                angleFor={slug}
                heading="Recent Work"
                intro={`Real ${name} jobs from around Adelaide, with photos and what was actually involved.`}
                more={
                    category && {
                        href: `/recent-work/${category.slug}`,
                        label:
                            category.slug === 'everyday-electrical'
                                ? `See all ${jobsForCategory(category).length} everyday electrical jobs`
                                : `See all ${jobsForCategory(category).length} jobs in ${category.name}`,
                    }
                }
            />

            <ClosingCTA />
        </>
    );
}

function Copy({ paragraphs }: { paragraphs: string[] }) {
    return (
        <>
            {paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="mb-4 text-base leading-relaxed text-neutral-slate md:text-lg">
                    {paragraph}
                </p>
            ))}
        </>
    );
}
