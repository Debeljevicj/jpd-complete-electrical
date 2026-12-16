import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Phone, CheckCircle2, MapPin, Clock, ShieldCheck, Wrench } from 'lucide-react';
import TrustBadges from './TrustBadges';
import Accordion from './Accordion';
import ServicePhotoGrid from './ServicePhotoGrid';
import RecentJobs from './RecentJobs';
import InlineCTA from './InlineCTA';
import ClosingCTA from './ClosingCTA';
import MoreOnPhone from './MoreOnPhone';
import SuburbHeroMap from './SuburbHeroMap';
import { serviceIndex } from '@/data/services';
import { suburbs as allSuburbs, suburbSlugByName, type Suburb } from '@/data/suburbs';
import { jobsForSuburb, jobsNearSuburb } from '@/data/job-reports';
import JsonLdBlocks from '@/components/JsonLdBlocks';

const SITE = 'https://jpdcompleteelectrical.com.au';
const PHONE = '0435 006 420';
const PHONE_HREF = 'tel:0435006420';

const whyPoints = [
    {
        icon: MapPin,
        title: 'Based in the same patch',
        body: 'We work out of Wynn Vale. Every suburb we cover is inside the Tea Tree Gully area or right on its edge, which means shorter drives and no travel padding in the price.',
    },
    {
        icon: Wrench,
        title: 'Owner-operated',
        body: 'Justin quotes the job, does the job, and answers the phone afterwards. Nothing gets lost between a salesperson and whoever turns up.',
    },
    {
        icon: ShieldCheck,
        title: 'Licensed and insured',
        body: 'Licence PGE296191, public liability insurance, and a Certificate of Compliance for Electrical Work on every job that requires one.',
    },
    {
        icon: Clock,
        title: 'We turn up when we say',
        body: 'You get a time, not a window that covers the whole day. If something changes, you hear about it from us first.',
    },
];

const suburbHrefs = Object.fromEntries(allSuburbs.map((s) => [s.name, `/${s.slug}/`]));

export default function SuburbLandingPage({ suburb }: { suburb: Suburb }) {
    const { name, postcode, council, hook, intro, local, housing, localJobs, landmarks, nearby, faqs, slug } = suburb;
    const ownJobs = jobsForSuburb(slug);
    const nearJobs = jobsNearSuburb(
        slug,
        nearby.map((area) => suburbSlugByName[area]?.slice(1)).filter((s): s is string => Boolean(s))
    );

    // A Service scoped to this suburb, provided by the canonical business node in
    // JsonLd.tsx. Declaring a second Electrician per page would read as fifty
    // separate businesses rather than one operating across fifty areas.
    const localService = {
        '@context': 'https://schema.org',
        '@type': 'Service',
        '@id': `${SITE}/${slug}/#service`,
        name: `Electrician in ${name}, SA ${postcode}`,
        description: `Licensed, owner-operated electrician servicing ${name} and the surrounding ${council} area.`,
        url: `${SITE}/${slug}/`,
        serviceType: 'Electrician',
        provider: { '@id': `${SITE}/#business` },
        areaServed: [name, ...nearby].map((area) => ({
            '@type': 'Place',
            name: `${area}, South Australia`,
        })),
        hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `Electrical services in ${name}`,
            itemListElement: serviceIndex.map((service) => ({
                '@type': 'Offer',
                itemOffered: {
                    '@type': 'Service',
                    name: `${service.name} in ${name}`,
                    url: `${SITE}/${service.slug}/`,
                },
            })),
        },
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
            { '@type': 'ListItem', position: 2, name: 'Service Areas', item: `${SITE}/service-areas/` },
            { '@type': 'ListItem', position: 3, name: `Electrician ${name}`, item: `${SITE}/${slug}/` },
        ],
    };

    return (
        <>
            <JsonLdBlocks items={[localService, faqSchema, breadcrumbSchema]} />

            {/* Hero */}
            <section className="navy-depth">
                <div className="container-custom py-10 md:py-20">
                    <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[6fr_5fr] lg:gap-16">
                        {/*
                          * Flex column so the buttons can sit above the intro on phones and
                          * below it from md up. Measured at 375px, the intro pushed "Get a
                          * Free Quote" to ~740px, under the fold once Safari's bars take
                          * their share, and the sticky bar only appears after a scroll.
                          */}
                        <div className="relative z-10 flex flex-col">
                            <p className="eyebrow eyebrow-on-dark mb-5">
                                {name} SA {postcode}
                            </p>
                            <h1 className="display text-5xl md:text-7xl">
                                Electrician <span className="block">{name}</span>
                            </h1>
                            <p className="mt-4 font-heading text-xl font-medium leading-snug text-gold md:text-2xl">{hook}</p>
                            <p className="order-last mt-6 max-w-xl text-base leading-relaxed text-white/75 md:order-none md:mb-8 md:mt-5 md:text-lg">
                                {intro}
                            </p>
                            <div className="mt-6 grid grid-cols-2 gap-3 sm:flex md:mt-0">
                                <Link href="/contact" className="pill pill-gold phone:px-3">
                                    <span><span className="phone:hidden">Get a free</span><span className="md:hidden">Free</span> quote</span> <ArrowRight className="h-4 w-4" />
                                </Link>
                                <a href={PHONE_HREF} className="pill pill-ghost-dark phone:px-3">
                                    <Phone className="h-4 w-4 flex-shrink-0" /> <span className="phone:hidden">{PHONE}</span><span className="md:hidden">Call Justin</span>
                                </a>
                            </div>
                        </div>
                        <SuburbHeroMap name={name} hrefs={suburbHrefs} />
                    </div>
                </div>
            </section>

            {/* Trust badges */}
            <div className="bg-white border-b border-gray-100 py-4">
                <div className="container-custom">
                    <TrustBadges className="justify-center" />
                </div>
            </div>

            {/* Local intro */}
            <section className="section-padding bg-white">
                <div className="container-custom">
                    <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:gap-16">
                        <div className="relative mx-auto w-full max-w-md lg:order-2 lg:max-w-none lg:self-start">
                            <div className="absolute -bottom-3 -right-3 h-full w-full rounded-3xl bg-gold/30" aria-hidden />
                            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-xl lg:aspect-[4/5]">
                                <Image
                                    src="/images/switchboard_fault_finding.webp"
                                    alt={`Switchboard work by JPD Complete Electrical near ${name}, Adelaide`}
                                    fill
                                    sizes="(max-width: 1023px) 448px, 460px"
                                    loading="lazy"
                                    className="object-cover"
                                    style={{ objectPosition: 'center 35%' }}
                                />
                            </div>
                        </div>
                        <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-navy mb-6 gold-underline">
                            Your Local {name} Electrician
                        </h2>
                        <p className="text-neutral-slate text-base md:text-lg leading-relaxed mb-4">{local[0]}</p>
                        <MoreOnPhone label={`More about ${name}`}>
                        {local.slice(1).map((paragraph) => (
                            <p key={paragraph.slice(0, 40)} className="text-neutral-slate text-base md:text-lg leading-relaxed mb-4">
                                {paragraph}
                            </p>
                        ))}
                        {landmarks.length > 0 && (
                            <p className="text-neutral-slate text-base md:text-lg leading-relaxed">
                                We work right across the suburb, including around {landmarks.slice(0, -1).join(', ')} and{' '}
                                {landmarks[landmarks.length - 1]}.
                            </p>
                        )}
                        </MoreOnPhone>
                        </div>
                    </div>
                </div>
            </section>

            {/*
              * First mid-page CTA. Measured at 375px, this page runs ~12,700px and had a
              * 7,300px stretch — about nine phone screens — between the hero buttons and
              * the next chance to act. This lands right after the local-relevance copy,
              * which is the earliest point a reader searching "electrician {suburb}" has
              * what they came for.
              */}
            <InlineCTA
                after="white"
                heading={`Need an electrician in ${name}?`}
                body={
                    slug === 'electrician-wynn-vale'
                        ? "We're based in Wynn Vale, so your job is just around the corner rather than a trip across town. Free quotes, fixed prices."
                        : `We're based in Wynn Vale, so ${name} is a short drive rather than a trip across town. Free quotes, fixed prices.`
                }
            />

            {/* Services */}
            <section className="section-padding bg-neutral-offwhite">
                <div className="container-custom">
                    <div className="max-w-3xl mb-10">
                        <h2 className="text-2xl md:text-3xl font-bold text-navy mb-4 gold-underline">
                            Electrical Services in {name}
                        </h2>
                        <p className="text-neutral-slate text-base md:text-lg leading-relaxed">
                            Everything below is work we do in {name} regularly, for homeowners, landlords, builders and
                            small business. Tap any service for detail on what is involved and what drives the price.
                        </p>
                    </div>

                    <ServicePhotoGrid suburbName={name} />
                </div>
            </section>

            {/* Second mid-page CTA, after the service grid. Not on a phone: the grid is
                short there now, and the bar along the bottom always has both buttons. */}
            <div className="phone:hidden">
                <InlineCTA
                    heading="Found the job you need doing?"
                    body="Tell us what's going on and we'll give you a straight answer on what it involves and what it costs."
                />
            </div>

            {/* What we see locally */}
            <section className="section-padding bg-white">
                <div className="container-custom">
                    <div className="max-w-3xl mb-10">
                        <h2 className="text-2xl md:text-3xl font-bold text-navy mb-4 gold-underline">
                            What We See Most in {name} Homes
                        </h2>
                        <p className="text-neutral-slate text-base md:text-lg leading-relaxed">
                            {name} is {housing.charAt(0).toLowerCase() + housing.slice(1)}. The age of the housing is the
                            single biggest thing that decides what electrical work a street actually needs, and here is
                            what that means in practice.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
                        {localJobs.map((job) => (
                            <div key={job.title} className="card phone:p-4">
                                <div className="flex items-start gap-3">
                                    <CheckCircle2 className="w-6 h-6 text-gold shrink-0 mt-0.5" />
                                    <div>
                                        <h3 className="font-bold text-navy mb-1 md:mb-2">{job.title}</h3>
                                        <MoreOnPhone>
                                        <p className="text-neutral-slate leading-relaxed">{job.body}</p>
                                        {job.link && (
                                            <Link
                                                href={job.link.href}
                                                className="inline-block mt-3 text-navy font-bold underline underline-offset-4 hover:text-gold transition-colors"
                                            >
                                                {job.link.label} →
                                            </Link>
                                        )}
                                        </MoreOnPhone>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Emergency */}
            <section className="section-padding navy-depth mark-right">
                <div className="container-custom">
                    <div className="grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:py-6">
                        <div>
                            <p className="eyebrow eyebrow-on-dark mb-5">Can&apos;t wait?</p>
                            <h2 className="display text-4xl md:text-5xl">Emergency Electrician in {name}</h2>
                            <a href={PHONE_HREF} className="btn btn-gold mt-7 hidden text-lg lg:inline-flex">
                                <Phone className="w-5 h-5" />
                                Call {PHONE}
                            </a>
                        </div>
                        <div>
                        <p className="text-base md:text-lg text-white/85 leading-relaxed mb-4">
                            Some electrical problems can wait until next week and some genuinely can't. If you have lost
                            power completely, have a breaker or safety switch that won't stay on, can smell burning
                            near the switchboard, have a sparking outlet, or have had water get into anything electrical,
                            call us straight away on{' '}
                            <a href={PHONE_HREF} className="text-gold font-semibold underline underline-offset-4">
                                {PHONE}
                            </a>
                            .
                        </p>
                        <p className="text-base md:text-lg text-white/85 leading-relaxed mb-4">
                            If something is visibly wrong, sparking, smoking or wet, turn the main switch off at the
                            board first, then call.<span className="phone:hidden"> We would rather you did that than waited for us with a hazard live.</span>
                        </p>
                        <p className="text-base md:text-lg text-white/85 leading-relaxed mb-8 phone:hidden">
                            We're based in Wynn Vale, so {name} is a short drive rather than a trip across town. We will
                            also tell you honestly on the phone whether it needs someone right now or whether it can
                            safely hold until the morning, because a callout you did not need is not a good outcome for
                            either of us.
                        </p>
                        <a href={PHONE_HREF} className="btn btn-gold w-full text-lg sm:w-auto lg:hidden">
                            <Phone className="w-5 h-5" />
                            Call {PHONE}
                        </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why choose */}
            <section className="section-padding bg-white">
                <div className="container-custom">
                    <h2 className="text-2xl md:text-3xl font-bold text-navy mb-8 gold-underline">
                        Why {name} Chooses JPD Complete Electrical
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {whyPoints.map(({ icon: Icon, title, body }) => (
                            <div key={title} className="flex items-start gap-4">
                                <div className="w-11 h-11 rounded-lg bg-navy flex items-center justify-center shrink-0">
                                    <Icon className="w-5 h-5 text-gold" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-navy mb-1">{title}</h3>
                                    <p className="text-neutral-slate leading-relaxed">{body}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQs */}
            <section className="section-padding bg-neutral-offwhite">
                <div className="container-custom max-w-4xl">
                    <h2 className="text-2xl md:text-3xl font-bold text-navy mb-8 gold-underline">
                        {name} Electrician FAQs
                    </h2>
                    <Accordion items={faqs} />
                </div>
            </section>

            {/* Nearby */}
            <section className="section-padding bg-white">
                <div className="container-custom">
                    <div className="max-w-3xl mb-6">
                        <h2 className="text-2xl md:text-3xl font-bold text-navy mb-4 gold-underline">
                            Also Servicing Near {name}
                        </h2>
                        <p className="text-neutral-slate text-base md:text-lg leading-relaxed">
                            {name} sits in the {council} area, and we cover the suburbs around it just as regularly.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-8">
                        {nearby.map((area) => {
                            const href = suburbSlugByName[area];
                            return href ? (
                                <Link
                                    key={area}
                                    href={href}
                                    className="chip"
                                >
                                    <span className="phone:hidden">Electrician&nbsp;</span>{area}
                                </Link>
                            ) : (
                                <span
                                    key={area}
                                    className="chip"
                                >
                                    {area}
                                </span>
                            );
                        })}
                    </div>
                    <Link href="/service-areas" className="text-navy font-bold underline underline-offset-4 hover:text-gold">
                        See every suburb we cover →
                    </Link>
                </div>
            </section>

            {/* Real jobs done in this suburb. Renders nothing until one is written up. */}
            <RecentJobs
                jobs={ownJobs}
                limit={9}
                heading={`Recent Work in ${name}`}
                intro={`Jobs we have actually done in ${name}, with photos and what was involved.`}
            />

            {/* Topped up from next door while a suburb has fewer than three of its own,
                so St Agnes and Modbury carry real local work instead of nothing. Each
                card names its own suburb, so nothing here claims a job happened in this one. */}
            {ownJobs.length < 3 && (
                <RecentJobs
                    jobs={nearJobs}
                    limit={3}
                    heading={`Recent Work Near ${name}`}
                    intro={`Jobs from the suburbs around ${name}, on the same kind of housing and the same kind of work.`}
                />
            )}

            <ClosingCTA />
        </>
    );
}
