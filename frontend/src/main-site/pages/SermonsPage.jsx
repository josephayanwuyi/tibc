import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { apiRequest } from "../../shared/lib/api";
import Navbar from "../components/Navbar";
import GiveBanner from "../components/GiveBanner";
import Footer from "../components/Footer";
import { EmptyState, LoadingSpinner, StatusBanner } from "../../shared/components/UIPrimitives";
import featuredFallbackImg from "../../shared/assets/b9d5c538ecbbbe91.png";
import playWhiteIcon from "../../shared/assets/b40319e72cb26488.svg";
import playTerracottaIcon from "../../shared/assets/e111478e154ad781.svg";

function formatShortDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function SermonsPage() {
  const [sermons, setSermons] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/sermons/series/")
      .then((list) => setSeriesOptions(Array.isArray(list) ? list : []))
      .catch(() => {});

    apiRequest("/sermons/?featured=true")
      .then((res) => {
        const first = res?.results?.[0] || null;
        if (first) setFeatured(first);
        else {
          return apiRequest("/sermons/?page=1").then((allRes) => {
            setFeatured(allRes?.results?.[0] || null);
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    if (searchQuery) params.set("search", searchQuery);
    if (selectedSeries && selectedSeries !== "All") params.set("series", selectedSeries);

    apiRequest(`/sermons/?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setSermons(res?.results || []);
        setTotalCount(res?.count || 0);
        setHasNext(Boolean(res?.next));
        setHasPrev(Boolean(res?.previous));
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load sermons.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, searchQuery, selectedSeries]);

  const totalPages = Math.max(1, Math.ceil(totalCount / 6));

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f6] text-[#221a17]">
      <Navbar />

      <main className="flex-1">
        {/* Dark Header + Featured Sermon */}
        <section className="bg-[#140c0a] px-5 pb-16 pt-12 sm:px-8 lg:px-20 lg:pb-20 lg:pt-16">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 lg:px-16">
            <div className="grid grid-cols-1 items-end gap-6 border-b border-[#55433e] pb-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-[12px] font-medium uppercase tracking-[1.2px] text-[#ffb5a0]">
                  MEDIA &amp; TEACHING ARCHIVE
                </p>
                <h1 className="mt-2 font-display text-[40px] leading-[44px] sm:text-[56px] sm:leading-[60px] uppercase text-[#feede9]">
                  SERMONS &amp; MESSAGES
                </h1>
              </div>
              <p className="lg:col-span-5 text-[16px] leading-[25px] text-[#dbc1ba]">
                Weekly scripture teachings from Sunday service. Available to watch on YouTube and study throughout the week.
              </p>
            </div>

            {featured && (
              <article className="grid grid-cols-1 overflow-hidden rounded-[8px] border border-[#55433e] bg-[#261e1b] lg:grid-cols-12">
                <div className="lg:col-span-7 min-h-[260px] bg-[#1b1412]">
                  <img
                    src={featured.resolved_thumbnail_url || featuredFallbackImg}
                    alt={featured.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="lg:col-span-5 flex flex-col justify-between gap-6 p-6 sm:p-8">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <span className="rounded-[4px] bg-[#7e331d] px-2.5 py-1 text-[12px] font-medium text-[#feede9]">
                        Latest Message
                      </span>
                      <span className="text-[12px] text-[#dbc1ba]">
                        {formatShortDate(featured.sermon_date)}
                      </span>
                    </div>
                    <h2 className="font-display text-[30px] leading-[34px] uppercase text-[#feede9]">
                      {featured.title}
                    </h2>
                    <p className="text-[13px] text-[#ffb5a0]">
                      {featured.preacher}
                      {featured.scripture_reference ? ` · ${featured.scripture_reference}` : ""}
                      {featured.series ? ` · ${featured.series}` : ""}
                    </p>
                    <p className="text-[15px] leading-[23px] text-[#dbc1ba]">{featured.summary}</p>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#55433e] pt-4">
                    <Link
                      to={`/sermons/${featured.slug}`}
                      className="inline-flex items-center gap-2 rounded-[4px] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#221a17] hover:bg-[#feede9]"
                    >
                      <span className="text-[#7e331d]">▶</span>
                      <span>Watch Sermon</span>
                    </Link>
                    <span className="text-[12px] text-[#dbc1ba]">
                      {featured.duration_label || "38 min"} · YouTube
                    </span>
                  </div>
                </div>
              </article>
            )}
          </div>
        </section>

        {/* Filter & Archive Grid */}
        <section className="bg-[#fff8f6] px-5 py-14 sm:px-8 lg:px-20 lg:py-20">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-10 lg:px-16">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="w-full max-w-[380px]">
                <label
                  htmlFor="sermon-search"
                  className="block text-[12px] font-semibold text-[#221a17] mb-1.5"
                >
                  Search sermons
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#55433e]" />
                  <input
                    id="sermon-search"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search by title, scripture, or preacher..."
                    className="w-full rounded-[4px] border border-[#dbc1ba] bg-white py-2.5 pl-10 pr-4 text-[14px] text-[#221a17] placeholder:text-[#55433e]/60 focus:border-[#7e331d] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {["All", ...seriesOptions].map((seriesName) => {
                  const active = selectedSeries === seriesName;
                  return (
                    <button
                      key={seriesName}
                      type="button"
                      onClick={() => {
                        setSelectedSeries(seriesName);
                        setPage(1);
                      }}
                      className={`rounded-[4px] border px-4 py-2 text-[13px] font-semibold transition ${
                        active
                          ? "border-[#7e331d] bg-[#7e331d] text-white"
                          : "border-[#dbc1ba] bg-white text-[#221a17] hover:bg-[#fff1ed]"
                      }`}
                    >
                      {seriesName === "All" ? "All Series" : seriesName}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && <StatusBanner message={error} />}

            {loading ? (
              <LoadingSpinner label="Loading sermon archive..." />
            ) : sermons.length === 0 ? (
              <EmptyState
                title="No Sermons Found"
                description="Try clearing your search filter or choosing another series."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setSearchQuery("");
                      setSelectedSeries("All");
                      setPage(1);
                    }}
                    className="rounded-[4px] bg-[#7e331d] px-4 py-2 text-[14px] font-semibold text-white"
                  >
                    Reset Filters
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {sermons.map((sermon) => (
                    <article
                      key={sermon.id}
                      className="flex flex-col overflow-hidden rounded-[8px] border border-[#dbc1ba] bg-white transition hover:border-[#7e331d]"
                    >
                      <Link to={`/sermons/${sermon.slug}`} className="block aspect-[16/10] bg-[#fbeae6]">
                        <img
                          src={sermon.resolved_thumbnail_url || featuredFallbackImg}
                          alt={sermon.title}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2 text-[12px]">
                            <span className="font-semibold text-[#7e331d]">
                              {sermon.series || "Sunday Teaching"}
                            </span>
                            <span className="text-[#55433e]">{formatShortDate(sermon.sermon_date)}</span>
                          </div>
                          <h3 className="font-display text-[22px] leading-[26px] uppercase text-[#221a17]">
                            <Link to={`/sermons/${sermon.slug}`} className="hover:text-[#7e331d]">
                              {sermon.title}
                            </Link>
                          </h3>
                          <p className="text-[13px] text-[#55433e]">
                            {sermon.preacher}
                            {sermon.scripture_reference ? ` · ${sermon.scripture_reference}` : ""}
                          </p>
                        </div>
                        <Link
                          to={`/sermons/${sermon.slug}`}
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#7e331d] hover:text-[#682816]"
                        >
                          <img src={playTerracottaIcon} alt="" className="size-4" />
                          <span>Watch Sermon</span>
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Pagination */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#dbc1ba] pt-6">
                  <p className="text-[13px] text-[#55433e]">
                    Showing {sermons.length} of {totalCount} archived sermons
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!hasPrev}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="rounded-[4px] border border-[#dbc1ba] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#55433e] disabled:opacity-40"
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => setPage(pNum)}
                        className={`size-8 rounded-[4px] border text-[13px] font-semibold ${
                          page === pNum
                            ? "border-[#7e331d] bg-[#7e331d] text-white"
                            : "border-[#dbc1ba] bg-white text-[#221a17] hover:bg-[#fff1ed]"
                        }`}
                      >
                        {pNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={!hasNext}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-[4px] border border-[#dbc1ba] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#221a17] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        <GiveBanner />
      </main>

      <Footer />
    </div>
  );
}
