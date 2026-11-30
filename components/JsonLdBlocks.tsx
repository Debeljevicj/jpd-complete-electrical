import { jsonLd } from '@/lib/json-ld';

/**
 * Structured data, one <script> block per item.
 *
 * A single block holding a list is valid, but some readers in visitors'
 * browsers assume an object at the top and throw on a list (seen in Clarity,
 * 17 Nov 2026: reading "@context" off the list). Google reads either the same.
 */
export default function JsonLdBlocks({ items }: { items: unknown[] }) {
    return (
        <>
            {items.filter(Boolean).map((item, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(item) }} />
            ))}
        </>
    );
}
