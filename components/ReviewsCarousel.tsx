import { Star, Facebook, Quote } from 'lucide-react';
import { reviews, averageRating, type Review } from '@/lib/reviews';
import AutoCarousel from './AutoCarousel';
import ReviewDate from './ReviewDate';
import SourceLogo from './SourceLogo';

/**
 * One review card. The same markup serves the phone swipe row and the desktop
 * grid; only the container around it changes with the viewport.
 */
function ReviewCard({ review }: { review: Review }) {
    return (
        <div className="flex-shrink-0 w-full sm:w-[calc(50%-8px)] md:w-auto snap-start bg-white p-5 md:p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col relative">
            <Quote className="absolute top-5 right-5 md:top-6 md:right-6 w-8 h-8 text-gold/10 fill-gold/10" />

            <div className="flex items-center gap-3 mb-3 md:mb-6">
                <SourceLogo source={review.source} />
                <div>
                    <h3 className="font-bold text-navy text-lg">{review.author}</h3>
                    <div className="text-xs text-neutral-slate flex items-center gap-1">
                        {review.source === 'Google' ? (
                            <span className="text-blue-500 font-semibold">Google Review</span>
                        ) : (
                            <span className="text-blue-800 font-semibold flex items-center gap-1">
                                <Facebook className="w-3 h-3" /> Facebook
                            </span>
                        )}
                        <span>• <ReviewDate publishedAt={review.publishedAt} fallback="Recommended" /></span>
                    </div>
                </div>
            </div>

            <div className="flex gap-1 mb-2 md:mb-4">
                {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                ))}
            </div>

            <p className="text-neutral-slate leading-relaxed text-sm line-clamp-5">
                "{review.content}"
            </p>
        </div>
    );
}

const googleCount = reviews.filter((r) => r.source === 'Google').length;

interface ReviewsCarouselProps {
    /**
     * Rows of cards on a tablet or desktop page. Three is the full block; the
     * home page shows two, so the fold is a taste of the reviews and the
     * arrows page through the rest.
     */
    rows?: 2 | 3;
}

export default function ReviewsCarousel({ rows = 3 }: ReviewsCarouselProps) {
    return (
        <div className="w-full relative group">
            <div className="text-center mb-4 md:mb-12">
                <div className="inline-flex items-center gap-2 phone:gap-1.5 bg-white px-4 py-2.5 md:px-6 md:py-3 rounded-full whitespace-nowrap shadow-md mb-4 border border-navy/5">
                    <span className="font-bold text-navy text-xl">{averageRating.toFixed(1)}</span>
                    <div className="flex gap-0.5 md:gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} className="w-4 h-4 md:w-5 md:h-5 fill-gold text-gold" />
                        ))}
                    </div>
                    <span className="text-neutral-slate ml-1 md:ml-2 phone:text-sm font-medium"><span className="phone:hidden">across </span>{googleCount} Google reviews</span>
                </div>
            </div>

            {/* On a phone: a row of full-width cards, one at a time. From md up: a
                grid that fills its rows top to bottom before starting the next
                column, moving along a column at a time. */}
            <AutoCarousel
                label="reviews"
                restMs={7000}
                trackClassName={`flex items-start md:grid md:items-stretch md:grid-flow-col ${rows === 2 ? 'md:grid-rows-2' : 'md:grid-rows-3'} md:auto-cols-[calc(50%-12px)] lg:auto-cols-[calc(33.333%-16px)] gap-4 md:gap-6`}
            >
                {reviews.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                ))}
            </AutoCarousel>
        </div>
    );
}
