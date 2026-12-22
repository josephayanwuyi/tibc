import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Share2 } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import Navbar from "../components/Navbar";
import GiveBanner from "../components/GiveBanner";
import Footer from "../components/Footer";
import { EmptyState, LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";
import fallbackThumb from "../../shared/assets/b9d5c538ecbbbe91.png";

function formatLongDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatShortDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function SermonDetailPage() {
  const { slug } = useParams();
  const [sermon, setSermon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/sermons/${slug}/`)
      .then((res) => {
        if (active) {
          setSermon(res);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Sermon not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: sermon?.title, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <Navbar />

      <main className="flex-1">
        {loading ? (
          <div className="bg-[#140c0a] py-20">
            <LoadingSpinner dark label="Loading sermon..." />
          </div>
        ) : error || !sermon ? (
          <div className="mx-auto max-w-[900px] px-6 py-20">
            <StatusBanner message={error || "Sermon could not be loaded."} />
            <div className="mt-6">
              <EmptyState
                title="Sermon Unavailable"
                description="This teaching may have been unpublished or moved."
                action={
                  <Link
                    to="/sermons"
                    className="inline-flex rounded-[4px] bg-[#7e331d] px-4 py-2 text-[14px] font-semibold text-white"
                  >
                    Back to Sermons
                  </Link>
                }
              />
            </div>
          </div>
        ) : (
          <>
            {/* Dark Video Player Theater */}
            <section className="bg-[#140c0a] px-5 pb-14 pt-8 sm:px-8 lg:px-20">
              <div className="mx-auto flex max-w-[1280px] flex-col gap-6 lg:px-16">
                <Link
                  to="/sermons"
                  className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#dbc1ba] hover:text-[#feede9]"
                >
                  <ArrowLeft className="size-4" />
                  <span>Back to Sermons</span>
                </Link>

                <div className="overflow-hidden rounded-[8px] border border-[#55433e] bg-[#261e1b]">
                  <div className="aspect-video w-full bg-black">
                    {sermon.youtube_embed_url ? (
                      <iframe
                        src={sermon.youtube_embed_url}
                        title={sermon.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <img
                        src={sermon.resolved_thumbnail_url || fallbackThumb}
                        alt={sermon.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Sermon Notes & Metadata */}
            <section className="bg-[#fff8f6] px-5 py-14 sm:px-8 lg:px-20 lg:py-20">
              <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 lg:grid-cols-12 lg:px-16">
                <aside className="lg:col-span-4 flex flex-col gap-6 border-t border-[#dbc1ba] pt-6">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#55433e]">
                      PREACHER
                    </p>
                    <p className="mt-1 text-[16px] font-semibold text-[#221a17]">{sermon.preacher}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#55433e]">
                      DATE
                    </p>
                    <p className="mt-1 text-[16px] font-semibold text-[#221a17]">
                      {formatLongDate(sermon.sermon_date)}
                    </p>
                  </div>
                  {(sermon.scripture_reference || sermon.series) && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#55433e]">
                        SCRIPTURE &amp; SERIES
                      </p>
                      <p className="mt-1 text-[16px] font-semibold text-[#221a17]">
                        {[sermon.scripture_reference, sermon.series].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-2 rounded-[4px] border border-[#dbc1ba] bg-white px-4 py-2 text-[13px] font-semibold text-[#221a17] hover:bg-[#fff1ed]"
                    >
                      {copied ? <Check className="size-4 text-[#48695f]" /> : <Share2 className="size-4" />}
                      <span>{copied ? "Link Copied" : "Share Sermon"}</span>
                    </button>
                  </div>
                </aside>

                <article className="lg:col-span-8 flex flex-col gap-5">
                  <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#7e331d]">
                    SERMON NOTES
                  </p>
                  <h1 className="font-display text-[36px] leading-[40px] sm:text-[44px] sm:leading-[48px] uppercase text-[#221a17]">
                    {sermon.title}
                  </h1>
                  <p className="text-[18px] leading-[28px] text-[#221a17]">{sermon.summary}</p>
                  {(sermon.notes || "")
                    .split(/\n\n+/)
                    .filter(Boolean)
                    .map((p, idx) => (
                      <p key={idx} className="text-[16px] leading-[26px] text-[#55433e]">
                        {p}
                      </p>
                    ))}
                </article>
              </div>
            </section>

            {/* Related Sermons */}
            {sermon.related_sermons?.length > 0 && (
              <section className="bg-[#fbeae6]/50 px-5 py-14 sm:px-8 lg:px-20 lg:py-20">
                <div className="mx-auto flex max-w-[1280px] flex-col gap-8 lg:px-16">
                  <div className="flex items-center justify-between border-b border-[#dbc1ba] pb-4">
                    <h2 className="font-display text-[32px] uppercase text-[#221a17]">
                      RELATED SERMONS
                    </h2>
                    <Link
                      to="/sermons"
                      className="text-[14px] font-semibold text-[#7e331d] hover:underline"
                    >
                      All Sermons
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {sermon.related_sermons.map((rel) => (
                      <Link
                        key={rel.id}
                        to={`/sermons/${rel.slug}`}
                        className="flex flex-col overflow-hidden rounded-[8px] border border-[#dbc1ba] bg-white hover:border-[#7e331d]"
                      >
                        <div className="aspect-[16/10] bg-[#fbeae6]">
                          <img
                            src={rel.resolved_thumbnail_url || fallbackThumb}
                            alt={rel.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-5 flex flex-col gap-1.5">
                          <span className="text-[12px] font-medium text-[#7e331d]">
                            {formatShortDate(rel.sermon_date)}
                          </span>
                          <h3 className="font-display text-[20px] uppercase text-[#221a17]">
                            {rel.title}
                          </h3>
                          <p className="text-[13px] text-[#55433e]">
                            {rel.preacher}
                            {rel.scripture_reference ? ` · ${rel.scripture_reference}` : ""}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        <GiveBanner />
      </main>

      <Footer />
    </div>
  );
}
