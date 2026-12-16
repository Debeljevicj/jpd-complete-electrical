'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Facebook, Instagram, Menu, Phone, X } from 'lucide-react';

const SOCIAL = [
    { href: 'https://www.facebook.com/jpdcompleteelectrical', label: 'Facebook', Icon: Facebook },
    { href: 'https://www.instagram.com/jpdcompleteelectrical/', label: 'Instagram', Icon: Instagram },
];

/** Phones and tablets: a call button and a menu holding every page, in the logo's own row. */
export default function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => setOpen(false), [pathname]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <div className="flex items-center gap-1 lg:hidden">
            <a href="tel:0435006420" aria-label="Call Justin on 0435 006 420" className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-navy text-white">
                <Phone className="h-[18px] w-[18px]" />
            </a>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? 'Close menu' : 'Open menu'}
                className="-mr-2.5 flex h-11 w-11 items-center justify-center text-navy"
            >
                {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {open && (
                <>
                    <div className="fixed inset-0 top-[61px] z-0 bg-navy/50" onClick={() => setOpen(false)} aria-hidden />
                    <nav
                        id="mobile-menu"
                        aria-label="Main"
                        className="absolute inset-x-0 top-full z-10 max-h-[calc(100dvh-61px)] overflow-y-auto border-t border-navy/10 bg-white px-4 pb-5 pt-1 shadow-xl sm:px-6"
                    >
                        <ul>
                            {links.map(({ href, label }) => (
                                <li key={href} className="border-b border-navy/10">
                                    <Link
                                        href={href}
                                        onClick={() => setOpen(false)}
                                        aria-current={pathname.startsWith(href) ? 'page' : undefined}
                                        className="flex min-h-[50px] items-center font-heading text-lg font-medium text-navy aria-[current=page]:text-[#856A26]"
                                    >
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-4 flex items-center gap-3">
                            <Link href="/contact" onClick={() => setOpen(false)} className="pill pill-gold flex-1">
                                Get a free quote
                            </Link>
                            {SOCIAL.map(({ href, label, Icon }) => (
                                <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-12 w-12 items-center justify-center rounded-full border border-navy/20 text-navy">
                                    <Icon className="h-5 w-5" />
                                </a>
                            ))}
                        </div>
                    </nav>
                </>
            )}
        </div>
    );
}
