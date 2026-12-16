'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

/** A footer list. Folded behind its heading on phones, always open from md up. */
export default function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="border-b border-white/10 md:border-0">
            <h3 className="font-heading text-sm font-semibold tracking-normal text-white">
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    className="flex min-h-[46px] w-full items-center justify-between md:hidden"
                >
                    {title}
                    <ChevronDown className={`h-4 w-4 text-white/60 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                <span className="hidden md:block">{title}</span>
            </h3>
            <ul className={`${open ? 'grid' : 'hidden'} grid-cols-2 gap-x-5 pb-3 md:mt-2 md:grid md:pb-0`}>{children}</ul>
        </div>
    );
}
