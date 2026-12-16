import Link from 'next/link';
import Image from 'next/image';
import SectionHeading from '@/components/SectionHeading';
import { blogPosts } from '@/data/blog-posts';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { shareMeta } from '@/lib/share';

export const metadata = {
    title: 'Electrical Tips & News | JPD Complete Electrical Blog',
    description: 'Expert electrical advice, safety tips, and industry news for Adelaide homeowners and businesses.',
    alternates: {
        canonical: '/blog',
    },
    ...shareMeta({
        title: 'Electrical Tips & News | JPD Complete Electrical Blog',
        description: 'Expert electrical advice, safety tips, and industry news for Adelaide homeowners and businesses.',
        path: '/blog/',
    }),
};

export default function BlogPage() {
    return (
        <div className="bg-neutral-offwhite min-h-screen">
            {/* Hero */}
            <section className="navy-depth py-10 md:py-20">
                <div className="container-custom">
                    <p className="eyebrow eyebrow-on-dark mb-5">Guides &amp; job write-ups</p>
                    <h1 className="display mb-4 text-4xl md:text-7xl">Our Blog</h1>
                    <p className="text-xl text-gold">Expert Advice & Electrical Tips</p>
                </div>
            </section>

            {/* Blog Grid */}
            <section className="section-padding">
                <div className="container-custom">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
                        {blogPosts.map((post) => (
                            <article key={post.slug} className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow border border-gray-100 flex flex-col phone:flex-row phone:shadow-none phone:border-navy/10">
                                <Link href={`/blog/${post.slug}`} className="relative h-48 w-full block group phone:h-auto phone:min-h-[104px] phone:w-28 phone:shrink-0">
                                    <Image
                                        src={post.image}
                                        alt={post.title}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        style={{ objectPosition: post.imageFocus ?? '50% 50%' }}
                                    />
                                    <div className="phone:hidden absolute top-4 left-4 bg-gold text-navy text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                                        {post.category}
                                    </div>
                                </Link>
                                <div className="p-6 flex flex-col flex-grow phone:min-w-0 phone:justify-center phone:px-4 phone:py-3">
                                    <div className="flex items-center gap-4 text-xs text-neutral-slate mb-3 phone:order-last phone:mb-0 phone:mt-1.5">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {post.date}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <User className="w-3 h-3" />
                                            {post.author}
                                        </div>
                                    </div>
                                    <Link href={`/blog/${post.slug}`}>
                                        <h2 className="text-xl font-bold text-navy mb-3 hover:text-gold transition-colors line-clamp-3 md:min-h-[5.25rem] phone:mb-0 phone:text-[15px] phone:leading-snug">
                                            {post.title}
                                        </h2>
                                    </Link>
                                    <p className="phone:hidden text-neutral-slate text-sm mb-4 line-clamp-3 flex-grow">
                                        {post.excerpt}
                                    </p>
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        className="phone:hidden text-navy font-bold text-sm uppercase tracking-wide flex items-center gap-1 hover:text-gold transition-colors mt-auto"
                                    >
                                        Read Article <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
