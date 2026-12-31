import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  BookOpen,
  Search,
  SlidersHorizontal,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Library,
  ArrowRight,
  Sparkles,
  BookMarked,
  GraduationCap,
  X,
} from "lucide-react";

import { getPublishedEbooks } from "../services/ebookService";
import EbookCard from "../components/ebooks/EbookCard";

const Ebooks = () => {
  const [ebooks, setEbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState("");

  // ==========================================
  // FETCH PUBLISHED EBOOKS
  // ==========================================

  const fetchEbooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublishedEbooks();

      const ebookList =
        response?.ebooks ||
        response?.data?.ebooks ||
        response?.data ||
        [];

      if (!Array.isArray(ebookList)) {
        throw new Error("Invalid eBook response from server.");
      }

      setEbooks(ebookList);
    } catch (err) {
      setError(
        err.message || "Unable to load eBooks. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEbooks();
  }, []);

  // ==========================================
  // CATEGORIES
  // ==========================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        ebooks
          .map((ebook) => ebook.category)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [ebooks]);

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredEbooks = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return ebooks.filter((ebook) => {
      const matchesCategory =
        selectedCategory === "All" ||
        ebook.category === selectedCategory;

      const authorName = ebook.author?.name || "";

      const keywords = Array.isArray(ebook.keywords)
        ? ebook.keywords.join(" ")
        : "";

      const searchableText = [
        ebook.title,
        ebook.description,
        ebook.category,
        ebook.publisher,
        authorName,
        keywords,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !searchTerm || searchableText.includes(searchTerm);

      return matchesCategory && matchesSearch;
    });
  }, [ebooks, search, selectedCategory]);

  const monthlyEbooks = useMemo(() => {
    const groups = new Map();
    filteredEbooks.forEach((ebook) => {
      const dateValue = ebook.publicationDate || ebook.publishedAt;
      const date = dateValue ? new Date(dateValue) : null;
      if (!date || Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(ebook);
    });
    return [...groups.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, items]) => ({
        key,
        label: new Date(Number(key.slice(0, 4)), Number(key.slice(5)) - 1, 1)
          .toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
        ebooks: items,
      }));
  }, [filteredEbooks]);

  useEffect(() => {
    if (!monthlyEbooks.some((month) => month.key === selectedMonth)) {
      setSelectedMonth(monthlyEbooks[0]?.key || "");
    }
  }, [monthlyEbooks, selectedMonth]);

  // ==========================================
  // FEATURED AND OTHER EBOOKS
  // ==========================================

  const featuredEbooks = filteredEbooks.filter(
    (ebook) => ebook.isFeatured
  );

  const remainingEbooks = filteredEbooks.filter(
    (ebook) => !ebook.isFeatured
  );

  const activeMonth = monthlyEbooks.find((month) => month.key === selectedMonth);

  const isFiltering = Boolean(
    search.trim() || selectedCategory !== "All"
  );

  // ==========================================
  // RESET FILTERS
  // ==========================================

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="bg-[#FAF9F6] min-h-screen overflow-hidden">

      {/* ======================================
          HERO SECTION
      ====================================== */}

      <section className="relative bg-[#173D35] text-white overflow-hidden">

        {/* Background Effects */}

        <div className="absolute inset-0 pointer-events-none">

          <div className="absolute -top-40 -right-40 w-[550px] h-[550px] rounded-full border border-white/[0.07]" />

          <div className="absolute -top-20 -right-20 w-[400px] h-[400px] rounded-full border border-white/[0.08]" />

          <div className="absolute bottom-[-200px] left-[-100px] w-[500px] h-[500px] rounded-full border border-white/[0.06]" />

          <div className="absolute inset-0 bg-gradient-to-br from-[#173D35] via-[#173D35] to-[#102B26]" />

          <div className="absolute top-20 left-1/3 w-64 h-64 bg-[#B89B64]/10 rounded-full blur-[100px]" />

          <div className="absolute bottom-10 right-1/4 w-72 h-72 bg-[#24574A]/30 rounded-full blur-[100px]" />

        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">

          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Hero Content */}

            <div className="relative z-10">

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D1BC91]/30 bg-white/[0.07] text-[#D1BC91] text-xs sm:text-sm tracking-wider mb-8">

                <Sparkles size={15} />

                IMRJ DIGITAL LIBRARY

              </div>

              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[1.12]">

                Knowledge

                <br />

                Beyond

                <br />

                <span className="text-[#D1BC91] italic">
                  Boundaries.
                </span>

              </h1>

              <p className="mt-7 text-white/65 text-base sm:text-lg leading-relaxed max-w-xl">

                Explore a curated collection of academic
                publications, intellectual perspectives,
                and multidisciplinary research resources
                from the IMRJ digital library.

              </p>

              <div className="mt-9 flex flex-wrap gap-4">

                <a
                  href="#ebook-library"
                  className="group inline-flex items-center gap-3 bg-[#D1BC91] text-[#173D35] px-7 py-4 rounded-xl font-semibold hover:bg-[#E4D3AF] transition-all duration-300 hover:-translate-y-1 shadow-xl shadow-black/10"
                >
                  Explore Collection

                  <ArrowRight
                    size={18}
                    className="group-hover:translate-x-1 transition-transform"
                  />

                </a>

                <Link
                  to="/submit-manuscript"
                  className="inline-flex items-center gap-2 border border-white/25 px-7 py-4 rounded-xl hover:bg-white/10 transition-all duration-300"
                >
                  Publish with IMRJ
                </Link>

              </div>

              {/* Statistics */}

              <div className="flex flex-wrap gap-10 mt-14 pt-8 border-t border-white/10">

                <div>
                  <p className="text-3xl font-serif text-[#D1BC91]">
                    {ebooks.length.toString().padStart(2, "0")}
                  </p>

                  <p className="text-xs text-white/50 mt-2 uppercase tracking-widest">
                    Publications
                  </p>
                </div>

                <div>
                  <p className="text-3xl font-serif text-[#D1BC91]">
                    {categories.length - 1}
                  </p>

                  <p className="text-xs text-white/50 mt-2 uppercase tracking-widest">
                    Categories
                  </p>
                </div>

                <div>
                  <p className="text-3xl font-serif text-[#D1BC91]">
                    Open
                  </p>

                  <p className="text-xs text-white/50 mt-2 uppercase tracking-widest">
                    Knowledge
                  </p>
                </div>

              </div>

            </div>

            {/* 3D BOOK SHOWCASE */}

            <div className="relative h-[400px] sm:h-[480px] flex items-center justify-center perspective-[1200px]">

              {/* Ambient Glow */}

              <div className="absolute w-72 h-72 bg-[#D1BC91]/10 rounded-full blur-[80px]" />

              {/* Decorative Book 1 */}

              <div
                className="absolute left-[5%] top-[17%] w-36 h-52 sm:w-44 sm:h-64 rounded-r-lg shadow-2xl transition-all duration-700 hover:-translate-y-5 hover:rotate-0"
                style={{
                  transform: "rotateY(-28deg) rotateZ(-12deg)",
                  background:
                    "linear-gradient(135deg, #315F50, #173D35)",
                  boxShadow: "12px 20px 35px rgba(0,0,0,0.35)",
                }}
              >

                <div className="absolute inset-2 border border-[#D1BC91]/40 flex flex-col items-center justify-center text-center p-3">

                  <BookOpen
                    size={28}
                    className="text-[#D1BC91] mb-5"
                  />

                  <p className="font-serif text-sm sm:text-base leading-relaxed text-[#F5EBDD]">
                    RESEARCH
                    <br />
                    & INNOVATION
                  </p>

                  <div className="w-10 h-px bg-[#D1BC91] my-4" />

                  <p className="text-[8px] tracking-[0.2em] text-white/60">
                    IMRJ EDITION
                  </p>

                </div>

                <div className="absolute top-0 left-0 w-3 h-full bg-black/20" />

              </div>

              {/* Decorative Book 2 */}

              <div
                className="absolute z-10 left-[30%] top-[7%] w-40 h-60 sm:w-48 sm:h-72 rounded-r-lg transition-all duration-700 hover:-translate-y-5"
                style={{
                  transform: "rotateY(-12deg) rotateZ(5deg)",
                  background:
                    "linear-gradient(145deg, #E9D8B8, #B89B64)",
                  boxShadow: "15px 25px 40px rgba(0,0,0,0.35)",
                }}
              >

                <div className="absolute inset-2 border border-[#173D35]/30 flex flex-col items-center justify-center text-center p-4">

                  <GraduationCap
                    size={34}
                    className="text-[#173D35] mb-6"
                  />

                  <p className="font-serif text-lg sm:text-xl text-[#173D35] leading-tight">
                    ADVANCED
                    <br />
                    KNOWLEDGE
                  </p>

                  <div className="w-12 h-px bg-[#173D35]/50 my-5" />

                  <p className="text-[9px] tracking-[0.2em] text-[#173D35]/70">
                    ACADEMIC COLLECTION
                  </p>

                </div>

                <div className="absolute top-0 left-0 w-3 h-full bg-[#173D35]/15" />

              </div>

              {/* Decorative Book 3 */}

              <div
                className="absolute right-[3%] bottom-[10%] w-32 h-48 sm:w-40 sm:h-60 rounded-r-lg transition-all duration-700 hover:-translate-y-5"
                style={{
                  transform: "rotateY(-30deg) rotateZ(13deg)",
                  background:
                    "linear-gradient(145deg, #263E48, #13272E)",
                  boxShadow: "15px 20px 35px rgba(0,0,0,0.4)",
                }}
              >

                <div className="absolute inset-2 border border-[#D1BC91]/30 flex flex-col items-center justify-center text-center p-3">

                  <Library
                    size={27}
                    className="text-[#D1BC91] mb-5"
                  />

                  <p className="font-serif text-sm sm:text-base text-white leading-relaxed">
                    MODERN
                    <br />
                    PERSPECTIVES
                  </p>

                  <div className="w-10 h-px bg-[#D1BC91] my-4" />

                  <p className="text-[8px] tracking-widest text-white/50">
                    IMRJ
                  </p>

                </div>

                <div className="absolute top-0 left-0 w-3 h-full bg-black/20" />

              </div>

              {/* Floating Decorative Elements */}

              <div className="absolute top-[5%] right-[10%] text-[#D1BC91] animate-pulse">
                <Sparkles size={25} />
              </div>

              <div className="absolute bottom-[12%] left-[10%] text-[#D1BC91]/60">
                <Sparkles size={18} />
              </div>

              <div className="absolute right-[12%] top-[35%] w-3 h-3 rounded-full bg-[#D1BC91]/70 blur-[1px]" />

              <div className="absolute bottom-[5%] left-[35%] w-2 h-2 rounded-full bg-white/50" />

            </div>

          </div>

        </div>

        {/* Bottom Border */}

        <div className="h-px bg-gradient-to-r from-transparent via-[#D1BC91]/40 to-transparent" />

      </section>

      {/* ======================================
          LIBRARY SECTION
      ====================================== */}

      <section
        id="ebook-library"
        className="max-w-7xl mx-auto px-6 py-20 sm:py-24"
      >

        {/* Section Heading */}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">

          <div>

            <div className="flex items-center gap-2 text-[#B89B64] text-xs font-semibold uppercase tracking-[0.25em]">

              <span className="w-8 h-px bg-[#B89B64]" />

              The IMRJ Collection

            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173D35] mt-5">

              Explore the Library

            </h2>

            <p className="text-gray-500 mt-4 max-w-xl leading-relaxed">

              Discover scholarly publications and carefully
              curated resources across diverse academic
              disciplines.

            </p>

          </div>

          <div className="text-sm text-gray-500">

            <span className="text-3xl font-serif text-[#173D35]">
              {filteredEbooks.length}
            </span>

            <span className="ml-2">
              Available Publications
            </span>

          </div>

        </div>

        {/* ======================================
            SEARCH AND FILTERS
        ====================================== */}

        <div className="bg-white rounded-2xl border border-[#E9E5DB] p-4 sm:p-6 mb-14 shadow-[0_10px_40px_rgba(23,61,53,0.04)]">

          <div className="flex flex-col lg:flex-row gap-4">

            {/* Search */}

            <div className="relative flex-1">

              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89B64]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search publications, authors, keywords..."
                className="w-full pl-12 pr-12 py-4 bg-[#FAF9F6] rounded-xl border border-[#E9E5DB] outline-none text-sm focus:border-[#24574A] focus:ring-4 focus:ring-[#24574A]/5 transition"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#173D35]"
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}

            </div>

            {/* Category */}

            <div className="relative lg:w-72">

              <SlidersHorizontal
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89B64] pointer-events-none"
              />

              <select
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value)
                }
                className="w-full appearance-none pl-12 pr-4 py-4 bg-[#FAF9F6] rounded-xl border border-[#E9E5DB] outline-none text-sm focus:border-[#24574A] cursor-pointer"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

            </div>

          </div>

          <div className="flex justify-between items-center mt-5 text-xs sm:text-sm text-gray-500">

            <p>
              Showing{" "}
              <span className="font-semibold text-[#173D35]">
                {filteredEbooks.length}
              </span>{" "}
              publications
            </p>

            {isFiltering && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 text-[#24574A] font-semibold hover:text-[#173D35]"
              >
                <X size={15} />
                Clear Filters
              </button>
            )}

          </div>

        </div>

        {/* ======================================
            LOADING
        ====================================== */}

        {loading && (
          <div className="py-28 flex flex-col items-center justify-center">

            <LoaderCircle className="w-10 h-10 text-[#24574A] animate-spin" />

            <p className="mt-5 text-gray-500 text-sm">
              Curating your digital library...
            </p>

          </div>
        )}

        {/* ======================================
            ERROR
        ====================================== */}

        {!loading && error && (
          <div className="bg-white border border-red-200 rounded-2xl p-12 text-center">

            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-5" />

            <h3 className="text-2xl font-serif text-[#173D35]">
              Library Temporarily Unavailable
            </h3>

            <p className="text-gray-500 mt-3">
              {error}
            </p>

            <button
              onClick={fetchEbooks}
              className="mt-7 inline-flex items-center gap-2 bg-[#173D35] text-white px-6 py-3 rounded-xl hover:bg-[#24574A] transition"
            >
              <RefreshCw size={17} />
              Try Again
            </button>

          </div>
        )}

        {/* ======================================
            EBOOK CONTENT
        ====================================== */}

        {!loading && !error && (

          <>

            {/* FEATURED EBOOKS */}

            {!isFiltering && featuredEbooks.length > 0 && (

              <section className="mb-24">

                <div className="flex items-end justify-between gap-4 mb-9">

                  <div>

                    <div className="flex items-center gap-2 text-[#B89B64] text-xs uppercase tracking-[0.2em] font-semibold">

                      <Sparkles size={15} />

                      Editor's Selection

                    </div>

                    <h3 className="font-serif text-3xl sm:text-4xl text-[#173D35] mt-3">

                      Featured Publications

                    </h3>

                    <p className="text-gray-500 mt-3 text-sm">
                      Discover selected publications from our library.
                    </p>

                  </div>

                  <span className="hidden sm:flex items-center gap-2 text-xs text-[#24574A] border border-[#24574A]/20 px-4 py-2 rounded-full">
                    <BookMarked size={15} />
                    Selected Reads
                  </span>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">

                  {featuredEbooks.map((ebook) => (

                    <EbookCard
                      key={ebook._id}
                      ebook={ebook}
                    />

                  ))}

                </div>

              </section>

            )}

            {/* ALL PUBLICATIONS */}

            <section>

              <div className="mb-9">

                <div className="flex items-center gap-2 text-[#B89B64] text-xs uppercase tracking-[0.2em] font-semibold">

                  <Library size={15} />

                  Digital Archive

                </div>

                <h3 className="font-serif text-3xl sm:text-4xl text-[#173D35] mt-3">

                  {isFiltering
                    ? "Search Results"
                    : "Explore More Publications"}

                </h3>

                <p className="text-gray-500 mt-3 text-sm">
                  {isFiltering
                    ? `Found ${filteredEbooks.length} matching publications.`
                    : "Browse publications grouped by their publication month."}
                </p>

              </div>

              {monthlyEbooks.length > 0 ? (
                <>
                  <div className="mb-8 flex gap-3 overflow-x-auto border-b border-[#E9E5DB] pb-3">
                    {monthlyEbooks.map((month) => (
                      <button
                        key={month.key}
                        type="button"
                        onClick={() => setSelectedMonth(month.key)}
                        aria-pressed={selectedMonth === month.key}
                        className={`shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition ${selectedMonth === month.key ? "bg-[#173D35] text-white" : "bg-[#FAF9F6] text-[#173D35] hover:bg-[#E9F0EC]"}`}
                      >
                        {month.label}
                        <span className="ml-2 opacity-70">{month.ebooks.length}</span>
                      </button>
                    ))}
                  </div>
                  {activeMonth?.ebooks.length ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                      {activeMonth.ebooks.map((ebook) => (
                        <EbookCard key={ebook._id} ebook={ebook} />
                      ))}
                    </div>
                  ) : null}
                </>
              ) : (

                <div className="bg-white border border-[#E9E5DB] rounded-2xl py-20 px-6 text-center">

                  <BookOpen className="w-12 h-12 text-[#B89B64] mx-auto mb-5" />

                  <h3 className="font-serif text-2xl text-[#173D35]">
                    {isFiltering
                      ? "No Matching Publications"
                      : "More Publications Coming Soon"}
                  </h3>

                  <p className="text-gray-500 mt-3 max-w-md mx-auto text-sm leading-relaxed">

                    {isFiltering
                      ? "Try another search term or select a different category."
                      : "Our digital library is growing. Explore our featured publications in the meantime."}

                  </p>

                  {isFiltering && (

                    <button
                      onClick={clearFilters}
                      className="mt-6 text-[#24574A] font-semibold text-sm hover:underline"
                    >
                      Clear Filters
                    </button>

                  )}

                </div>

              )}

            </section>

          </>

        )}

      </section>

      {/* ======================================
          BOTTOM CTA
      ====================================== */}

      <section className="relative bg-[#173D35] overflow-hidden">

        <div className="absolute inset-0 pointer-events-none">

          <div className="absolute -right-20 -top-40 w-96 h-96 rounded-full border border-white/[0.07]" />

          <div className="absolute -left-20 -bottom-40 w-96 h-96 rounded-full border border-white/[0.07]" />

          <div className="absolute top-0 left-1/2 w-72 h-72 bg-[#B89B64]/10 blur-[100px] rounded-full" />

        </div>

        <div className="relative max-w-5xl mx-auto px-6 py-20 text-center">

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#D1BC91]/10 border border-[#D1BC91]/20 text-[#D1BC91] mb-7">

            <BookOpen size={27} />

          </div>

          <p className="text-[#D1BC91] text-xs uppercase tracking-[0.25em] font-semibold">
            Share Your Knowledge
          </p>

          <h2 className="font-serif text-3xl sm:text-5xl text-white mt-5 leading-tight">

            Have a Book to Share?

          </h2>

          <p className="text-white/60 mt-5 max-w-xl mx-auto leading-relaxed">

            Contribute to the world of academic knowledge.
            Share your research, ideas, and intellectual
            contributions with the wider community.

          </p>

          <Link
            to="/submit-manuscript"
            className="inline-flex items-center gap-3 mt-9 bg-[#D1BC91] text-[#173D35] px-8 py-4 rounded-xl font-semibold hover:bg-[#E4D3AF] hover:-translate-y-1 transition-all duration-300"
          >

            Connect with IMRJ

            <ArrowRight size={18} />

          </Link>

        </div>

      </section>

    </main>
  );
};

export default Ebooks;
