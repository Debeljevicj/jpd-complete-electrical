'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import AddressField from '@/components/AddressField';
import SuccessModal from '@/components/SuccessModal';
import { URGENCY_OPTIONS, TIMEFRAME_OPTIONS, asksTimeframe, SERVICE_OPTIONS, SOURCE_OPTIONS, sendEnquiry } from '@/lib/enquiry';

/** [not picked, picked]. The words carry the meaning too, so colour is never the only cue. */
const URGENCY_COLOURS: Record<string, [string, string]> = {
    low: ['border-emerald-600/40 bg-emerald-50 text-emerald-900 hover:border-emerald-700', 'border-emerald-700 bg-emerald-700 text-white'],
    medium: ['border-amber-500/60 bg-amber-50 text-amber-950 hover:border-amber-600', 'border-amber-500 bg-amber-400 text-amber-950'],
    high: ['border-red-500/60 bg-red-50 text-red-800 hover:border-red-600', 'border-red-600 bg-red-600 text-white'],
    emergency: ['border-red-800/60 bg-red-100 text-red-950 hover:border-red-900', 'border-red-900 bg-red-900 text-white'],
};

/**
 * The enquiry form, the same one on the contact page and the home page.
 *
 * `start` shows only name, phone and email with a "Start your enquiry" button,
 * and opens the rest in place. `stepOnPhone` does the same on a phone
 * only, with every field showing from md up. Nothing is sent until the last button.
 */
export default function EnquiryForm({ start = false, stepOnPhone = false }: { start?: boolean; stepOnPhone?: boolean }) {
    const formRef = useRef<HTMLFormElement>(null);
    const [open, setOpen] = useState(!start);
    const [more, setMore] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        urgency: '',
        timeframe: '',
        service: '',
        address: '',
        message: '',
        source: '',
    });

    const [status, setStatus] = useState<string>("");
    const [showModal, setShowModal] = useState(false);
    const [submittedUrgency, setSubmittedUrgency] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!open) {
            setOpen(true);
            return;
        }
        setStatus("sending");

        const botcheck = new FormData(e.target as HTMLFormElement).get("botcheck");
        if (await sendEnquiry(formData, botcheck)) {
            setSubmittedUrgency(formData.urgency);
            setStatus("success");
            setFormData({
                name: '',
                phone: '',
                email: '',
                urgency: '',
                timeframe: '',
                service: '',
                address: '',
                message: '',
                source: '',
            });
            setShowModal(true);
            setOpen(!start);
            setMore(false);
        } else {
            setStatus("error");
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const field =
        'w-full rounded-lg border border-navy/15 bg-white px-3.5 py-3 text-base phone:min-h-[56px] phone:px-4 phone:text-lg text-navy outline-none transition placeholder:text-neutral-slate/70 focus:border-transparent focus:ring-2 focus:ring-gold';
    const label = 'mb-1.5 block text-sm phone:mb-2 phone:text-[17px] font-semibold text-navy';
    const optional = <span className="ml-1 text-xs phone:text-[15px] font-normal text-neutral-slate">optional</span>;

    // On a phone the contact form asks who you are first, then the rest.
    const nextStep = () => {
        const form = formRef.current;
        if (!form) return;
        for (const name of ['name', 'phone', 'email']) {
            const input = form.elements.namedItem(name) as HTMLInputElement;
            if (!input.checkValidity()) {
                input.reportValidity();
                return;
            }
        }
        setMore(true);
        setTimeout(() => form.querySelector<HTMLInputElement>('input[name="urgency"]')?.focus({ preventScroll: true }), 0);
    };

    // Opened by the button: carry on from the first new question.
    useEffect(() => {
        if (start && open) formRef.current?.querySelector<HTMLInputElement>('input[name="urgency"]')?.focus({ preventScroll: true });
    }, [start, open]);

    return (
        <>
            <SuccessModal isOpen={showModal} onClose={() => setShowModal(false)} urgency={submittedUrgency} />
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" data-clarity-mask="true">
                {/*
                  * Web3Forms honeypot. Bots fill every field they find, so a
                  * submission with this populated is rejected server-side.
                  * Hidden with CSS rather than type="hidden" because bots skip
                  * hidden inputs; tabIndex and aria-hidden keep it away from
                  * keyboard and screen-reader users.
                  */}
                <input
                    type="checkbox"
                    name="botcheck"
                    className="hidden"
                    style={{ display: 'none' }}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                />
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="name" className={label}>Full name *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            autoComplete="name"
                            className={field}
                        />
                    </div>
                    <div>
                        <label htmlFor="phone" className={label}>Phone *</label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            autoComplete="tel"
                            className={field}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="email" className={label}>Email *</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        autoComplete="email"
                        className={field}
                    />
                </div>

                {open ? (
                    <>
                {stepOnPhone && !more && (
                    <button type="button" onClick={nextStep} className="pill pill-gold min-h-[56px] w-full text-lg md:hidden">
                        Next <ArrowRight className="h-4 w-4" />
                    </button>
                )}
                <div className={`space-y-5 ${stepOnPhone && !more ? 'phone:hidden' : ''}`}>
                {/* The same four values the dropdown sent, as tiles: one tap
                    instead of two, and the reply time is readable before choosing. */}
                <fieldset>
                    <legend className={label}>How urgent is it? *</legend>
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                        {URGENCY_OPTIONS.map((o) => (
                    <label
                        key={o.value}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-lg border-2 px-3 py-2.5 phone:min-h-[56px] phone:items-center phone:px-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold has-[:focus-visible]:ring-offset-2 ${
                            URGENCY_COLOURS[o.value][formData.urgency === o.value ? 1 : 0]
                        }`}
                    >
                        <input
                            type="radio"
                            name="urgency"
                            value={o.value}
                            checked={formData.urgency === o.value}
                            onChange={handleChange}
                            required
                            // The phone keyboard's Go button tries to send from the first step: show the rest instead.
                            onInvalid={() => { if (stepOnPhone && !more) nextStep(); }}
                            className="mt-1 h-3.5 w-3.5 shrink-0 accent-current outline-none phone:sr-only"
                        />
                        <span>
                            <span className="block text-sm phone:text-[17px] font-semibold">{o.tile}</span>
                            <span className="block text-xs phone:text-[15px]">{o.note}</span>
                        </span>
                    </label>
                ))}
                    </div>
                </fieldset>

                {asksTimeframe(formData.urgency) && (
                    <fieldset className="animate-fade-in">
                        <legend className={label}>How soon do you want the work done? {optional}</legend>
                        <div className="grid grid-cols-2 gap-2.5">
                            {TIMEFRAME_OPTIONS.map((t) => (
                                <label
                                    key={t}
                                    className={`flex min-h-[46px] cursor-pointer items-center justify-center rounded-lg border-2 px-2.5 py-2 text-center text-sm phone:min-h-[56px] phone:px-1.5 phone:text-base font-semibold leading-snug transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold has-[:focus-visible]:ring-offset-2 ${
                                        formData.timeframe === t ? 'border-navy bg-navy text-white' : 'border-navy/15 text-navy hover:border-navy/50'
                                    }`}
                                >
                                    <input type="radio" name="timeframe" value={t} checked={formData.timeframe === t} onChange={handleChange} className="sr-only" />
                                    {t}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                )}

                <div>
                    <label htmlFor="service" className={label}>Kind of work {optional}</label>
                    <select
                        id="service"
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        className={field}
                    >
                        <option value="">Select a service...</option>
                        {SERVICE_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="address" className={label}>Address of the job {optional}</label>
                    <AddressField
                        value={formData.address}
                        onChange={(address) => setFormData((f) => ({ ...f, address }))}
                        className={field}
                    />
                </div>

                <div>
                    <label htmlFor="message" className={label}>What needs doing? {optional}</label>
                    <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        rows={4}
                        className={`${field} resize-y`}
                        placeholder="e.g. Old fuse board, power keeps tripping when the heater's on. House is 1970s."
                    />
                </div>

                <div>
                    <label htmlFor="source" className={label}>How did you find us? {optional}</label>
                    <select
                        id="source"
                        name="source"
                        value={formData.source}
                        onChange={handleChange}
                        className={field}
                    >
                        <option value="">Select one...</option>
                        {SOURCE_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </div>

                {status === 'error' && (
                    <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                        <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                        <p className="text-sm">Something went wrong sending your message. Please try again, or call us directly on <a href="tel:0435006420" className="font-semibold underline">0435 006 420</a>.</p>
                    </div>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <button
                        type="submit"
                        disabled={status === 'sending'}
                        className="pill pill-gold w-full shrink-0 phone:min-h-[56px] phone:text-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                        {status === 'sending' ? (
                            <>
                                Sending... <Loader2 className="h-4 w-4 animate-spin" />
                            </>
                        ) : (
                            <>
                                Send enquiry <ArrowRight className="h-4 w-4" />
                            </>
                        )}
                    </button>
                    <p className="text-xs phone:text-[15px] leading-relaxed text-neutral-slate">
                        Your details are only used to reply to you and do the job.{' '}
                        <Link href="/privacy" className="underline hover:text-gold-dark">Privacy policy</Link>
                    </p>
                </div>
                </div>
                    </>
                ) : (
                    <button type="submit" className="pill pill-gold w-full phone:min-h-[56px] phone:text-lg">
                        Start your enquiry <ArrowRight className="h-4 w-4" />
                    </button>
                )}
            </form>
        </>
    );
}
