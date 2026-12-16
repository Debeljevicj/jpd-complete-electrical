import Link from 'next/link';
import ServiceCard from '@/components/ServiceCard';
import FAQ from '@/components/FAQ';
import Reveal from '@/components/Reveal';
import ServiceIcon from '@/components/ServiceIcon';
import ReviewsCarousel from '@/components/ReviewsCarousel';
import JobsCarousel from '@/components/JobsCarousel';
import WhereWeWork from '@/components/WhereWeWork';
import ClosingCTA from '@/components/ClosingCTA';
import { workCategories, jobsForCategory, homeJobs } from '@/lib/recent-work';
import { suburbs } from '@/data/suburbs';
import { reviews } from '@/lib/reviews';
import HomeHero from '@/components/HomeHero';
import { ArrowRight, Camera, Star } from 'lucide-react';

const suburbHrefs = Object.fromEntries(suburbs.map((s) => [s.name, `/${s.slug}/`]));

export default function Home() {
    return (
        // The gold lines round the services panel run off the right edge on purpose.
        <div className="overflow-x-clip">
            <HomeHero />

            {/* Services Snapshot */}
            <section className="relative z-10 -mt-[72px] rounded-tr-[72px] bg-neutral-offwhite py-14 md:-mt-[130px] md:rounded-tr-[130px] md:py-24">
                {/* This panel rises over the foot of the hero on the hero's own curve,
                    turned the other way, with the gold lines following it round. */}
                {[['border-gold', 9], ['border-gold/40', 20]].map(([line, gap]) => (
                    <span
                        key={line}
                        aria-hidden
                        className={`pointer-events-none absolute bottom-0 left-0 -z-10 rounded-tr-[82px] border-r-2 border-t-2 md:rounded-tr-[142px] ${line}`}
                        style={{ top: -Number(gap), right: -Number(gap) }}
                    />
                ))}
                <div className="container-custom">
                    <h2 className="display text-3xl text-navy md:text-5xl">Our Services</h2>
                    <p className="mb-8 mt-3 text-sm text-neutral-slate md:text-base">
                        Tap any of these to see real jobs we have done, with photos.
                    </p>
                    {/* Driven off lib/recent-work.ts rather than six hand-written cards, so
                        the grid, the archive pages and the sitemap cannot drift apart. Each
                        card links to its own archive of job write-ups. */}
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                        {workCategories.map((category, i) => {
                            const jobCount = jobsForCategory(category).length;
                            return (
                                <Reveal key={category.slug} delay={(i % 3) * 80}>
                                    <ServiceCard
                                        icon={<ServiceIcon name={category.icon} className="w-8 h-8" />}
                                        title={category.name}
                                        description={category.blurb}
                                        href={`/recent-work/${category.slug}`}
                                        linkLabel={jobCount > 0 ? `${jobCount} recent ${jobCount === 1 ? 'job' : 'jobs'}` : 'See the work'}
                                        compact
                                        photo={category.photo}
                                    />
                                </Reveal>
                            );
                        })}
                    </div>

                    <div className="mt-8">
                        <Link
                            href="/services"
                            className="inline-flex items-center gap-2 font-semibold text-navy underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark"
                        >
                            Browse every service we offer <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Reviews: cards you can page through, two rows at a time. */}
            <section className="bg-white py-14 md:py-24">
                <div className="container-custom">
                    <h2 className="display text-3xl text-navy md:text-5xl">What Our Clients Say</h2>
                    <div className="mt-6 md:mt-10">
                        <ReviewsCarousel rows={2} />
                    </div>
                    <div className="mt-4 text-center md:mt-8">
                        <Link href="/reviews" className="pill pill-ghost-light">
                            <Star className="h-4 w-4 fill-gold text-gold" /> Read all {reviews.length} reviews <ArrowRight className="h-4 w-4 text-gold-dark" />
                        </Link>
                    </div>
                </div>
            </section>

            <WhereWeWork hrefs={suburbHrefs} />

            {/* Recent jobs: hand-picked write-ups, each card going to the full article. */}
            <section className="bg-neutral-offwhite py-14 md:py-24">
                <div className="container-custom">
                    <h2 className="display text-3xl text-navy md:text-5xl">Recent Jobs</h2>
                    <p className="mb-8 mt-3 max-w-2xl text-sm text-neutral-slate md:text-base">
                        A few of the jobs we have written up, with photos of what was there
                        before and what it looked like when we left.<span className="phone:hidden"> There are plenty more where these came from.</span>
                    </p>
                    <JobsCarousel jobs={homeJobs()} />
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:flex sm:justify-center">
                        <Link href="/recent-work" className="pill pill-navy phone:px-3 phone:text-[15px]">
                            All recent work <ArrowRight className="h-4 w-4 text-gold" />
                        </Link>
                        <Link href="/gallery" className="pill pill-ghost-light phone:px-3 phone:text-[15px]">
                            <Camera className="h-4 w-4 text-gold-dark" /> Photo gallery
                        </Link>
                    </div>
                </div>
            </section>

            <FAQ />

            <ClosingCTA />
        </div>
    );
}
