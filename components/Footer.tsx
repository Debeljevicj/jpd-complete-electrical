import Link from 'next/link';
import Image from 'next/image';
import FooterGroup from '@/components/FooterGroup';
import { Mail, Facebook, Instagram } from 'lucide-react';
import { serviceIndex } from '@/data/services';
import { suburbs } from '@/data/suburbs';

/** Highest-intent services and a short list of suburbs, so the footer links carry weight rather than listing everything. */
const footerServices = serviceIndex.slice(0, 6);
// The suburb pages Search Console had nearest page one in Oct 2026, rather than the
// seven biggest by population, which left St Agnes and Fairview Park out sitewide.
const footerSuburbs = [
    'electrician-wynn-vale',
    'electrician-st-agnes',
    'electrician-golden-grove',
    'electrician-greenwith',
    'electrician-fairview-park',
    'electrician-modbury',
    'electrician-redwood-park',
]
    .map((slug) => suburbs.find((s) => s.slug === slug))
    .filter((s): s is (typeof suburbs)[number] => Boolean(s));

const companyLinks = [
    { href: '/about', label: 'About Justin' },
    { href: '/recent-work', label: 'Our work' },
    { href: '/reviews', label: 'Reviews' },
    { href: '/blog', label: 'Guides' },
    { href: '/faq', label: 'FAQs' },
    { href: '/contact', label: 'Contact' },
    { href: '/card', label: 'Save my contact' },
];

const linkClass = 'block py-2 text-sm text-white/75 transition-colors hover:text-gold md:py-[3px]';
const allClass = 'block py-2 text-sm font-semibold text-gold transition-colors hover:text-white md:py-[3px]';

const social = [
    { href: 'https://www.facebook.com/jpdcompleteelectrical', label: 'Facebook', Icon: Facebook, external: true },
    { href: 'https://www.instagram.com/jpdcompleteelectrical/', label: 'Instagram', Icon: Instagram, external: true },
    { href: 'mailto:admin@jpdcompleteelectrical.com.au', label: 'Email', Icon: Mail, external: false },
];

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-navy text-white">
            <div className="container-custom pt-8">
                <div className="grid gap-x-10 gap-y-5 md:grid-cols-3 lg:grid-cols-[0.9fr_1.7fr_1.2fr_1.1fr]">
                    {/* Logo and number share a row until there's width for a column. */}
                    <div className="flex items-center justify-between gap-5 md:col-span-3 lg:col-span-1 lg:block">
                        <div className="relative h-12 w-24 shrink-0">
                            <Image
                                src="/Stacked White Logo Transparent Background.png"
                                alt="JPD Complete Electrical"
                                fill
                                sizes="96px"
                                className="object-contain object-left"
                            />
                        </div>
                        <div className="text-right lg:mt-3 lg:text-left">
                            <a href="tel:0435006420" className="font-heading text-xl font-semibold tracking-tight transition-colors hover:text-gold">
                                0435 006 420
                            </a>
                            <p className="text-[13px] text-white/70">Mon to Fri, 7am to 5pm</p>
                        </div>
                    </div>

                    <div className="md:contents">
                        <FooterGroup title="Services">
                            {footerServices.map((service) => (
                                <li key={service.slug}>
                                    <Link href={`/${service.slug}`} className={linkClass}>
                                        {service.name}
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link href="/services" className={allClass}>
                                    All {serviceIndex.length} services
                                </Link>
                            </li>
                        </FooterGroup>

                        <FooterGroup title="Areas">
                            {footerSuburbs.map((suburb) => (
                                <li key={suburb.slug}>
                                    <Link href={`/${suburb.slug}`} className={linkClass} aria-label={`Electrician ${suburb.name}`}>
                                        {suburb.name}
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link href="/service-areas" className={allClass}>
                                    All areas
                                </Link>
                            </li>
                        </FooterGroup>

                        <FooterGroup title="JPD">
                            {companyLinks.map(({ href, label }) => (
                                <li key={href}>
                                    <Link href={href} className={linkClass}>
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </FooterGroup>
                    </div>
                </div>

                {/* pb-24 on phones clears the sticky call bar. */}
                <div className="mt-5 flex flex-col gap-3 pb-24 text-[13px] text-white/70 md:mt-6 md:flex-row md:items-center md:justify-between md:border-t md:border-white/10 md:py-3">
                    <p>&copy; {currentYear} JPD Complete Electrical · Licence PGE296191 · NECA member · Wynn Vale SA</p>
                    <div className="flex items-center gap-4">
                        <Link href="/privacy" className="transition-colors hover:text-gold">
                            Privacy
                        </Link>
                        {/* Internal tools. Cloudflare Access sits in front of it, so
                            anyone else who follows it just meets a login screen. */}
                        <a href="https://portal.jpdcompleteelectrical.com.au" className="transition-colors hover:text-gold" rel="noopener noreferrer">
                            Staff login
                        </a>
                        <span className="ml-auto flex md:ml-2">
                            {social.map(({ href, label, Icon, external }) => (
                                <a
                                    key={label}
                                    href={href}
                                    aria-label={label}
                                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                    className="flex h-10 w-10 items-center justify-center transition-colors hover:text-gold"
                                >
                                    <Icon className="h-4 w-4" />
                                </a>
                            ))}
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
