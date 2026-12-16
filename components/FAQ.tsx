import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import Accordion from './Accordion';
import { homepageFaqs } from '@/data/faqs';
import { jsonLd } from '@/lib/json-ld';

/**
 * Short FAQ block for the home page. The full set lives at /faq so the home page
 * does not carry twenty-five accordions between the featured work and the
 * closing call to action.
 */
export default function FAQ() {
    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: homepageFaqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
    };

    return (
        <section className="bg-gradient-to-b from-[#E6EDF2] to-white py-14 md:py-24">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }}
            />
            <div className="container-custom">
                <div className="grid gap-5 md:gap-8 lg:grid-cols-[4fr_6fr] lg:gap-12">
                    {/* Beside the questions, for the one that isn't there. Stays in view as the answers open. */}
                    <div className="navy-depth rounded-3xl px-6 py-7 shadow-[0_30px_50px_-28px_rgba(0,59,92,0.8)] md:p-10 lg:sticky lg:top-24 lg:self-start">
                        <p className="eyebrow eyebrow-on-dark mb-5 phone:hidden">Straight answers</p>
                        <h2 className="display text-3xl md:text-5xl">Common Questions</h2>
                        <p className="mt-3 md:mt-4 max-w-sm text-base leading-relaxed text-white/80">
                            The things people ask most before booking. No runaround.
                        </p>
                        <div className="phone:hidden mt-8 flex items-center gap-4 border-t border-white/15 pt-7">
                            <Image
                                src="/images/justin_portrait_new.webp"
                                alt=""
                                width={128}
                                height={128}
                                className="h-16 w-16 shrink-0 rounded-full object-cover object-[50%_10%] ring-2 ring-gold"
                            />
                            <p className="font-heading text-lg font-medium leading-snug">
                                Can&apos;t see yours? <span className="block text-gold">Ask Justin.</span>
                            </p>
                        </div>
                        <div className="phone:hidden mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
                            <a href="tel:0435006420" className="pill pill-gold">
                                <Phone className="h-4 w-4" /> 0435 006 420
                            </a>
                            <Link href="/faq" className="pill pill-ghost-dark">
                                See all questions <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>

                    <div>
                        <Accordion items={homepageFaqs} />
                        <Link href="/faq" className="pill pill-ghost-light mt-5 w-full md:hidden">
                            See all questions <ArrowRight className="h-4 w-4 text-gold-dark" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
