import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import AutoCarousel from './AutoCarousel';
import type { JobReport } from '@/data/job-reports';

/** Job write-ups in a row that moves along slowly. On a phone the next card peeks in. */
export default function JobsCarousel({ jobs }: { jobs: JobReport[] }) {
    return (
        <AutoCarousel label="jobs" restMs={6000} trackClassName="flex items-stretch gap-4 md:gap-6">
            {jobs.map((job) => (
                <Link
                    key={job.slug}
                    href={`/blog/${job.slug}`}
                    className="group flex w-[84%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm transition-shadow hover:shadow-lg md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                >
                    <div className="relative h-52 overflow-hidden md:h-60">
                        <Image
                            src={job.image}
                            alt={job.title}
                            fill
                            sizes="(max-width: 768px) 84vw, (max-width: 1200px) 50vw, 33vw"
                            loading="lazy"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                    </div>
                    <div className="flex flex-1 flex-col p-5 md:p-6">
                        <h3 className="mb-2 text-lg font-bold leading-snug text-navy md:text-xl">{job.title}</h3>
                        <p className="line-clamp-3 text-sm leading-relaxed text-neutral-slate">{job.excerpt}</p>
                        <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-bold text-navy underline-offset-4 group-hover:underline">
                            Read the job <ArrowRight className="h-4 w-4 text-gold-dark" />
                        </span>
                    </div>
                </Link>
            ))}
        </AutoCarousel>
    );
}
