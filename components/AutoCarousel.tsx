'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface AutoCarouselProps {
    /** What's in it, for the button labels: "reviews", "jobs". */
    label: string;
    /** Classes that lay the cards out. The track already scrolls and snaps. */
    trackClassName: string;
    /** How long each set of cards sits still before the next one slides in. */
    restMs?: number;
    children: ReactNode;
}

const GLIDE_MS = 2200;
// Left alone this long after somebody swipes, scrolls or presses an arrow.
const HANDS_OFF_MS = 15000;

const ARROW =
    'hidden md:flex absolute top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white rounded-[10px] border-[1.5px] border-navy items-center justify-center text-navy hover:bg-navy hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer';

/**
 * A row of cards that moves along by itself, one column at a time, slowly.
 * It only moves while it's on screen, and it holds still while somebody is
 * reading (mouse over it or keyboard focus in it), has just moved it
 * themselves, has pressed Pause, or has asked their device for less motion.
 */
export default function AutoCarousel({ label, trackClassName, restMs = 6500, children }: AutoCarouselProps) {
    const box = useRef<HTMLDivElement>(null);
    const track = useRef<HTMLDivElement>(null);
    const stopGlide = useRef<() => void>(() => {});
    const handsOffUntil = useRef(0);
    const [playing, setPlaying] = useState(true);

    // No auto movement at all for people who've turned animations off.
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    }, []);

    useEffect(() => {
        const el = track.current;
        if (!el || !playing) return;

        let onScreen = false;
        const watcher = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), { threshold: 0.4 });
        watcher.observe(el);

        const glideTo = (to: number) => {
            const from = el.scrollLeft;
            const start = performance.now();
            let frame = 0;
            // Snapping would fight the glide, so it's off until the cards land.
            el.style.scrollSnapType = 'none';
            const stop = () => {
                cancelAnimationFrame(frame);
                el.style.scrollSnapType = '';
                stopGlide.current = () => {};
            };
            const step = (now: number) => {
                const t = Math.min(1, (now - start) / GLIDE_MS);
                el.scrollLeft = from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
                if (t < 1) frame = requestAnimationFrame(step);
                else stop();
            };
            stopGlide.current = stop;
            frame = requestAnimationFrame(step);
        };

        const timer = setInterval(() => {
            const reading = box.current?.matches(':hover, :has(:focus-visible)') && window.matchMedia('(hover: hover)').matches;
            if (!onScreen || document.hidden || reading || Date.now() < handsOffUntil.current) return;
            const cards = Array.from(el.children) as HTMLElement[];
            const next = cards.find((c) => c.offsetLeft > cards[0].offsetLeft);
            if (!next) return;
            const column = next.offsetLeft - cards[0].offsetLeft;
            const end = el.scrollWidth - el.clientWidth;
            // At the last card it goes back to the first.
            glideTo(el.scrollLeft >= end - 4 ? 0 : Math.min(end, (Math.round(el.scrollLeft / column) + 1) * column));
        }, restMs);

        return () => {
            clearInterval(timer);
            watcher.disconnect();
            stopGlide.current();
        };
    }, [playing, restMs]);

    const handsOn = () => {
        stopGlide.current();
        handsOffUntil.current = Date.now() + HANDS_OFF_MS;
    };

    const page = (direction: 1 | -1) => {
        handsOn();
        track.current?.scrollBy({ left: direction * track.current.clientWidth, behavior: 'smooth' });
    };

    return (
        <div ref={box}>
            <div className="relative md:px-12">
                <button type="button" onClick={() => page(-1)} className={`${ARROW} left-0`} aria-label={`Previous ${label}`}>
                    <ChevronLeft className="w-6 h-6" />
                </button>
                <button type="button" onClick={() => page(1)} className={`${ARROW} right-0`} aria-label={`More ${label}`}>
                    <ChevronRight className="w-6 h-6" />
                </button>
                <div
                    ref={track}
                    onPointerDown={handsOn}
                    onTouchStart={handsOn}
                    onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && handsOn()}
                    className={`relative z-10 overflow-x-auto snap-x snap-mandatory px-1 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${trackClassName}`}
                >
                    {children}
                </div>
            </div>
            <div className="mt-2 flex items-center justify-center gap-1 text-sm text-neutral-slate">
                <span className="md:hidden">Swipe to see more</span>
                <button
                    type="button"
                    onClick={() => setPlaying(!playing)}
                    aria-label={playing ? `Stop the ${label} moving` : `Let the ${label} move`}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-navy/60 hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
            </div>
        </div>
    );
}
