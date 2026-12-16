'use client';

import { Phone, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function StickyMobileCTA() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            // Show after scrolling down 100px
            setIsVisible(window.scrollY > 100);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!isVisible) return null;

    return (
        <>
            {/* Mobile/Tablet View */}
            <div className="fixed bottom-0 left-0 right-0 z-[100] bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] md:hidden">
                <div className="px-3 pt-3 grid grid-cols-2 gap-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0.75rem))' }}>
                    <a
                        href="tel:0435006420"
                        className="btn btn-primary px-4"
                    >
                        <Phone className="w-5 h-5" />
                        Call Now
                    </a>
                    <a
                        href="/contact"
                        className="btn btn-gold px-4"
                    >
                        <Calendar className="w-5 h-5" />
                        Get Quote
                    </a>
                </div>
            </div>
        </>
    );
}
