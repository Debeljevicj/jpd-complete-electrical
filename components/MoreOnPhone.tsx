'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Long copy that folds away behind "Read more" on a phone and is simply there
 * from md up. The words are always in the page source, so search engines and
 * the desktop see no difference.
 */
export default function MoreOnPhone({ children, label = 'Read more' }: { children: ReactNode; label?: string }) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <div className={open ? '' : 'phone:hidden'}>{children}</div>
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4 md:hidden"
            >
                {open ? 'Show less' : label} <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
        </>
    );
}
