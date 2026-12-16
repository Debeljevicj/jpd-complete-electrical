import Link from 'next/link';
import EnquiryForm from '@/components/EnquiryForm';
import { Mail, Clock, MessageSquare, Phone, UserPlus, Zap } from 'lucide-react';

export default function ContactContent() {
    return (
        <>
            {/* The number on the left, the form on the right. On a phone the
                number comes first, then the form.

                No click handlers on the tel:, sms: or mailto: links: the
                delegated listener in Analytics tracks every tel: link on the site. */}
            <section className="navy-depth">
                <div className="container-custom py-8 md:py-20">
                    <div className="mx-auto grid max-w-6xl gap-8 md:gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
                        <div className="lg:pt-6">
                            <p className="eyebrow eyebrow-on-dark mb-5 phone:hidden">Contact</p>
                            <h1 className="display text-4xl md:text-6xl">Contact Your Adelaide Electrician</h1>
                            <p className="mt-5 max-w-sm text-lg leading-relaxed text-white/80 phone:hidden">
                                Rather talk it through, or is it urgent? You&apos;ll get Justin, not a call centre.
                            </p>

                            <p className="mt-9 text-sm font-semibold text-gold phone:hidden">Call or text Justin</p>
                            <a
                                href="tel:0435006420"
                                className="display mt-1 block text-5xl text-white transition-colors hover:text-gold phone:hidden md:text-7xl"
                            >
                                0435 006 420
                            </a>
                            {/* A phone taps a button rather than reads a number. */}
                            <a href="tel:0435006420" className="pill pill-gold mt-6 min-h-[54px] w-full text-[17px] md:hidden">
                                <Phone className="h-4 w-4" /> Call 0435 006 420
                            </a>
                            <p className="phone:hidden mt-4 flex max-w-sm items-start gap-2.5 text-sm leading-relaxed text-white/70">
                                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                                <span>
                                    For urgent electrical issues that can&apos;t wait, give us a call directly.{' '}
                                    <a href="#emergency" className="font-semibold text-white underline decoration-gold underline-offset-4">
                                        Is it an emergency?
                                    </a>
                                </span>
                            </p>

                            <div className="mt-6 flex flex-wrap gap-2.5 phone:mt-3 phone:grid phone:grid-cols-2">
                                <a href="sms:0435006420" className="pill pill-ghost-light border-white [--edge:#9DB4C3] min-h-[46px] px-3.5 text-base sm:px-5 sm:text-[15px]">
                                    <MessageSquare className="h-4 w-4" /> Text
                                </a>
                                <a href="mailto:admin@jpdcompleteelectrical.com.au" className="pill pill-ghost-light border-white [--edge:#9DB4C3] min-h-[46px] px-3.5 text-base sm:px-5 sm:text-[15px]">
                                    <Mail className="h-4 w-4" /> Email
                                </a>
                                <Link href="/card" className="pill pill-ghost-light border-white [--edge:#9DB4C3] phone:hidden min-h-[46px] px-3.5 text-base sm:px-5 sm:text-[15px]">
                                    <UserPlus className="h-4 w-4" /> Save number
                                </Link>
                            </div>

                            <Hours className="mt-8 border-t border-white/10 pt-6 phone:hidden" />
                        </div>

                        <div>
                        <div className="rounded-2xl bg-white p-5 text-navy shadow-2xl md:p-8">
                            <p className="eyebrow mb-3 phone:hidden">Send an enquiry</p>
                            <h2 className="display text-3xl phone:text-[2rem] text-navy">Get a free quote</h2>
                            <p className="mt-2 text-[17px] text-neutral-slate md:hidden">Justin replies, usually the same day.</p>
                            <p className="phone:hidden mt-3 text-sm leading-relaxed text-neutral-slate">
                                The easiest way to get a quote is the form below. Send a few details about the
                                job and Justin will come back to you, usually the same day. You can fill it in
                                whenever suits, which beats playing phone tag if you&apos;re at work.
                            </p>

                            <div className="mt-5 md:mt-6">
                                <EnquiryForm stepOnPhone />
                            </div>
                        </div>
                        <div className="mt-8 md:hidden">
                            <a href="#emergency" className="mb-5 flex items-center gap-2.5 text-sm font-semibold text-white underline decoration-gold underline-offset-4">
                                <Zap className="h-4 w-4 shrink-0 text-gold" /> Is it an emergency?
                            </a>
                            <Hours className="border-t border-white/10 pt-5" />
                        </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

/** Beside the number on a desktop; under the form on a phone. */
function Hours({ className }: { className: string }) {
    return (
        <ul className={`max-w-sm space-y-2 text-sm text-white/65 ${className}`}>
            {[
                'Monday - Friday: 7:00 AM - 5:00 PM',
                'Saturday - Sunday: By appointment',
                'Emergency services available after hours by appointment',
            ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-white/40" />
                    {line}
                </li>
            ))}
        </ul>
    );
}
