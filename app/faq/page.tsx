import type { Metadata } from 'next';
import ClosingCTA from '@/components/ClosingCTA';
import Link from 'next/link';
import { Phone, HelpCircle } from 'lucide-react';
import TrustBadges from '@/components/TrustBadges';
import Accordion from '@/components/Accordion';
import { faqGroups, allFaqs } from '@/data/faqs';
import { shareMeta } from '@/lib/share';
import JsonLdBlocks from '@/components/JsonLdBlocks';

const SITE = 'https://jpdcompleteelectrical.com.au';
const PHONE = '0435 006 420';
const PHONE_HREF = 'tel:0435006420';

export const metadata: Metadata = {
    title: 'Electrician FAQs Adelaide | Costs, Safety, Compliance | JPD',
    description:
        'Straight answers on electrician costs, callout fees, switchboards, safety switches, smoke alarms and compliance. Licensed Adelaide electrician.',
    alternates: { canonical: '/faq' },
    ...shareMeta({
        title: 'Electrician FAQs Adelaide | JPD Complete Electrical',
        description: 'Straight answers on costs, safety switches, switchboards, smoke alarms, EV chargers and compliance from a licensed Adelaide electrician.',
        path: '/faq/',
    }),
};

export default function FaqPage() {
    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${SITE}/faq/#faq`,
        mainEntity: allFaqs.map((faq) => ({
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
            { '@type': 'ListItem', position: 2, name: 'FAQs', item: `${SITE}/faq/` },
        ],
    };

    return (
        <>
            <JsonLdBlocks items={[faqSchema, breadcrumbSchema]} />

            {/* Hero */}
            <section className="navy-depth py-14 md:py-16">
                <div className="container-custom">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full border border-white/20 mb-5">
                            <HelpCircle className="w-4 h-4 text-gold" />
                            <span className="text-xs font-semibold tracking-wide uppercase text-gold">
                                {allFaqs.length} questions answered
                            </span>
                        </div>
                        <h1 className="display text-4xl md:text-6xl mb-4">
                            Electrician FAQs
                        </h1>
                        <p className="text-lg md:text-xl text-gray-300 leading-relaxed mb-8">
                            Costs, callout fees, licensing, safety switches, switchboards and the questions that come up
                            on nearly every job. If yours isn't here, ring and ask.
                        </p>
                        <a
                            href={PHONE_HREF}
                            className="btn btn-gold text-base md:text-lg px-6 md:px-8 py-2.5 md:py-3 inline-flex items-center justify-center gap-2"
                        >
                            <Phone className="w-5 h-5" />
                            Call {PHONE}
                        </a>
                    </div>
                </div>
            </section>

            <div className="bg-white border-b border-gray-100 py-4">
                <div className="container-custom">
                    <TrustBadges className="justify-center" />
                </div>
            </div>

            {/* Jump links */}
            <section className="bg-white pt-10">
                <div className="container-custom max-w-4xl">
                    <div className="flex flex-wrap gap-2 phone:-mx-4 phone:flex-nowrap phone:overflow-x-auto phone:px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {faqGroups.map((group) => (
                            <a
                                key={group.title}
                                href={`#${group.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                                className="chip shrink-0"
                            >
                                {group.title}
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* Groups */}
            <section className="section-padding bg-white">
                <div className="container-custom max-w-4xl space-y-12">
                    {faqGroups.map((group, index) => (
                        <div
                            key={group.title}
                            id={group.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                            className="scroll-mt-28"
                        >
                            <h2 className="text-2xl md:text-3xl font-bold text-navy mb-6 gold-underline">
                                {group.title}
                            </h2>
                            {/* Only the first group starts expanded so the page does not open as a wall of text. */}
                            <Accordion items={group.items} defaultOpen={index === 0 ? 0 : null} />
                        </div>
                    ))}
                </div>
            </section>

            <ClosingCTA />
        </>
    );
}
