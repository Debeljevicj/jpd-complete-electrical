'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Phone } from 'lucide-react';
import MobileMenu from './MobileMenu';

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { href: '/about', label: 'About' },
        { href: '/services', label: 'Services' },
        { href: '/service-areas', label: 'Areas' },
        { href: '/recent-work', label: 'Our work' },
        { href: '/gallery', label: 'Gallery' },
        { href: '/reviews', label: 'Reviews' },
    ];

    return (
        <header
            className={`sticky top-0 z-50 border-b border-navy/10 bg-white transition-shadow duration-300 ${isScrolled ? 'shadow-md shadow-navy/5' : ''}`}
        >
            <div className="container-custom">
                <div className="flex items-center justify-between py-2 lg:py-3">
                    {/* Logo box matches the artwork's 5.55:1 aspect, so there is no dead
                        letterbox space above and below to throw the alignment out. */}
                    <Link href="/" className="relative h-9 w-48 md:h-10 md:w-56 shrink-0 lg:mr-8">
                        <Image
                            src="/Side By Side Blue Logo Transparent Background.png"
                            alt="JPD Complete Electrical"
                            fill
                            className="object-contain object-left"
                            priority
                        />
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden flex-1 lg:block">
                        <div className="flex items-center justify-between gap-6">
                            <nav className="flex flex-1 items-center justify-center gap-5 xl:gap-8">
                                {navLinks.map((link) => {
                                    const isActive = pathname.startsWith(link.href);

                                    return (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            className={`${link.href === '/gallery' ? 'hidden xl:block ' : ''}whitespace-nowrap text-[15px] font-medium text-navy underline-offset-8 decoration-2 decoration-gold hover:underline ${isActive ? 'underline' : ''}`}
                                        >
                                            {link.label}
                                        </Link>
                                    );
                                })}
                            </nav>
                            <div className="flex items-center gap-2.5">
                                <Link href="/contact" className="pill pill-ghost-light min-h-[44px] px-5">
                                    Contact
                                </Link>
                                <a href="tel:0435006420" className="pill pill-navy min-h-[44px] px-5">
                                    <Phone className="h-4 w-4" /> 0435 006 420
                                </a>
                            </div>
                        </div>
                    </div>

                    <MobileMenu links={[...navLinks, { href: '/blog', label: 'Guides' }, { href: '/faq', label: 'FAQs' }, { href: '/contact', label: 'Contact' }]} />
                </div>
            </div>
        </header>
    );
}
