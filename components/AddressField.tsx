'use client';

import { useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { suggestAddresses } from '@/lib/address-suggest.mjs';

type StreetList = Parameters<typeof suggestAddresses>[0];

interface Props {
    value: string;
    onChange: (address: string) => void;
    className: string;
}

/**
 * The optional job address. Suggests streets as they type, from a list on our
 * own site that's only fetched once someone taps into the box. If it can't be
 * fetched this is a plain text box. `street-address` lets the phone or browser
 * offer the address it already has saved.
 */
export default function AddressField({ value, onChange, className }: Props) {
    const list = useRef<StreetList | null>(null);
    const loading = useRef(false);
    const typed = useRef('');
    const [options, setOptions] = useState<string[]>([]);
    const [active, setActive] = useState(-1);

    const refresh = (text: string) => {
        typed.current = text;
        setActive(-1);
        setOptions(list.current ? suggestAddresses(list.current, text) : []);
    };

    const load = async () => {
        if (list.current || loading.current) return;
        loading.current = true;
        try {
            const res = await fetch('/data/streets.json');
            if (res.ok) {
                list.current = await res.json();
                // They may have typed most of it while it was coming down.
                if (typed.current) refresh(typed.current);
            }
        } catch {
            // Offline: they can still type it.
        }
        loading.current = false;
    };

    const pick = (address: string) => {
        typed.current = '';
        onChange(address);
        setOptions([]);
        setActive(-1);
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (!options.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActive((active + step + options.length) % options.length);
        } else if (e.key === 'Enter' && active >= 0) {
            e.preventDefault();
            pick(options[active]);
        } else if (e.key === 'Escape') {
            setOptions([]);
        }
    };

    return (
        <div className="relative">
            <input
                type="text"
                id="address"
                name="address"
                value={value}
                onFocus={load}
                onChange={(e) => {
                    onChange(e.target.value);
                    refresh(e.target.value);
                }}
                onKeyDown={onKeyDown}
                onBlur={() => {
                    typed.current = '';
                    setOptions([]);
                }}
                autoComplete="street-address"
                placeholder="Start typing your street address"
                role="combobox"
                aria-expanded={options.length > 0}
                aria-controls="address-options"
                aria-autocomplete="list"
                aria-activedescendant={active >= 0 ? `address-option-${active}` : undefined}
                className={className}
            />
            <ul
                id="address-options"
                role="listbox"
                aria-label="Matching addresses"
                hidden={!options.length}
                className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-lg border border-navy/15 bg-white py-1 shadow-xl"
            >
                {options.map((o, i) => (
                    <li
                        key={o}
                        id={`address-option-${i}`}
                        role="option"
                        aria-selected={i === active}
                        // mousedown, because a click lands after the blur has closed the list
                        onMouseDown={(e) => {
                            e.preventDefault();
                            pick(o);
                        }}
                        className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[15px] text-navy ${i === active ? 'bg-gold/20' : 'hover:bg-navy/5'}`}
                    >
                        <MapPin className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden /> {o}
                    </li>
                ))}
            </ul>
        </div>
    );
}
