"use client";

import React, { useMemo, useState } from "react";
import { Star, ThumbsUp, Flag, X, MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/general/RatingStars";
import { submitPublicReviewAction } from "@/app/actions/public-business";

export interface PublicReviewItem {
  author: string;
  initials?: string;
  rating: number;
  date: string;
  text: string;
}

export function BusinessReviewsInteractive({
  businessId,
  businessName,
  initialReviews,
  initialRating,
  initialReviewsCount,
}: {
  businessId: string;
  businessName: string;
  initialReviews: PublicReviewItem[];
  initialRating: number;
  initialReviewsCount: number;
}) {
  const [reviews, setReviews] = useState<PublicReviewItem[]>(initialReviews);
  const [modalOpen, setModalOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helpfulMap, setHelpfulMap] = useState<Record<number, boolean>>({});

  const stats = useMemo(() => {
    const total = reviews.length || initialReviewsCount;
    const avg =
      reviews.length > 0
        ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
        : initialRating;

    const counts = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((r) => Math.round(r.rating) === star).length,
    }));

    return { total, avg, counts };
  }, [reviews, initialRating, initialReviewsCount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const created = await submitPublicReviewAction({
        businessId,
        authorName,
        rating,
        comment,
      });
      setReviews((prev) => [created, ...prev]);
      setAuthorName("");
      setRating(5);
      setComment("");
      setModalOpen(false);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border p-6">
        <div className="grid items-center gap-6 sm:grid-cols-[140px_1fr]">
          <div>
            <p className="text-sm font-semibold text-primary">
              Customer Reviews
            </p>
            <p className="mt-2 text-4xl font-bold text-primary">
              {stats.avg.toFixed(1)}
            </p>
            <div className="mt-1">
              <RatingStars rating={stats.avg} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {stats.total} {stats.total === 1 ? "review" : "reviews"}
            </p>
          </div>

          <ul className="space-y-1.5 text-xs">
            {stats.counts.map((row) => {
              const pct =
                reviews.length > 0 ? (row.count / reviews.length) * 100 : 0;
              return (
                <li key={row.star} className="flex items-center gap-2">
                  <span className="flex w-8 items-center gap-1 font-medium text-primary">
                    {row.star}{" "}
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-md bg-muted">
                    <div
                      className="h-full rounded-md bg-amber-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-6 text-right tabular-nums text-muted-foreground">
                    {row.count}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Share your experience banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-emerald-950">
            Share your experience
          </p>
          <p className="text-xs text-emerald-800">
            Help others by leaving a review for {businessName}
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => {
            setError(null);
            setModalOpen(true);
          }}
          className="rounded-md gap-1.5 shrink-0"
        >
          <MessageSquarePlus className="size-4" />
          Write a Review
        </Button>
      </div>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No reviews yet. Be the first to share your experience!
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r, idx) => (
            <li
              key={`${r.author}-${r.date}-${idx}`}
              className="rounded-xl border p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-md bg-emerald-50 text-sm font-bold text-emerald-800">
                    {r.initials || r.author.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {r.author}
                    </p>
                    <RatingStars rating={r.rating} className="size-3.5" />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{r.date}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-primary/80">
                {r.text}
              </p>
              <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <button
                  type="button"
                  onClick={() =>
                    setHelpfulMap((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                  className={`inline-flex items-center gap-1 hover:text-primary cursor-pointer ${
                    helpfulMap[idx] ? "font-semibold text-primary" : ""
                  }`}
                >
                  <ThumbsUp className="size-3.5" />
                  Helpful {helpfulMap[idx] ? "(1)" : ""}
                </button>
                <span className="inline-flex items-center gap-1 text-muted-foreground/80">
                  <Flag className="size-3.5" />
                  Report
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Write a Review Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-primary">
                  Write a Review
                </h3>
                <p className="text-xs text-muted-foreground">
                  Rate your experience with {businessName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium">
                  Your Rating *
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-0.5 cursor-pointer"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`size-6 transition-colors ${
                          star <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Grace Mwangi"
                  className="h-9 w-full rounded-md border px-3 text-sm focus:border-secondary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Your Review *
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details of your experience..."
                  className="w-full rounded-md border p-3 text-sm focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
