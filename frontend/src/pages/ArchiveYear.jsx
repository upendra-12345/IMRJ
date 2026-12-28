import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

import {
  BookOpen,
  Calendar,
  Search,
  Download,
  Eye,
  FileText,
  User,
  Building2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  BookMarked,
  Layers,
  Loader2,
  AlertCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";

// ==========================================
// HELPERS
// ==========================================

const getAuthorName = (paper) => {
  if (paper.authorName) return paper.authorName;

  if (Array.isArray(paper.authors)) {
    return paper.authors
      .map((author) =>
        typeof author === "string"
          ? author
          : author?.name || ""
      )
      .filter(Boolean)
      .join(", ");
  }

  return paper.author || "Author information unavailable";
};

const getKeywords = (keywords) => {
  if (Array.isArray(keywords)) {
    return keywords.filter(Boolean);
  }

  if (typeof keywords === "string") {
    return keywords
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getPublicationDate = (paper) =>
  paper.publishedAt ||
  paper.publicationDate ||
  paper.createdAt;

const getPdfUrl = (paperId, download = false) => {
  const url = `/api/submissions/published/${paperId}/pdf`;

  return download
    ? `${url}?download=true`
    : url;
};

const getVolumeNumber = (year) => {
  return year - 2025;
};

// ==========================================
// ARCHIVES COMPONENT
// ==========================================

export default function Archives() {

  const [papers, setPapers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [selectedYear, setSelectedYear] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const [expandedAbstracts, setExpandedAbstracts] =
    useState({});

  // ==========================================
  // FETCH ALL PUBLISHED PAPERS
  // ==========================================

  const fetchArchives = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/api/submissions/archives",
        { timeout: 20000 }
      );

      const fetchedPapers = Array.isArray(response.data)
        ? response.data
        : response.data?.papers || [];

      setPapers(fetchedPapers);

    } catch (err) {
      console.error("Archives Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load publication archives."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArchives();
  }, []);

  // ==========================================
  // GROUP PAPERS BY YEAR AND MONTH
  // ==========================================

  const groupedArchives = useMemo(() => {

    const groups = {};

    papers.forEach((paper) => {

      const publicationDate = getPublicationDate(paper);

      if (!publicationDate) return;

      const date = new Date(publicationDate);

      if (Number.isNaN(date.getTime())) return;

      const year = date.getFullYear();

      const month = date.getMonth();

      if (!groups[year]) {
        groups[year] = {};
      }

      if (!groups[year][month]) {
        groups[year][month] = [];
      }

      groups[year][month].push(paper);

    });

    return groups;

  }, [papers]);

  // ==========================================
  // AVAILABLE YEARS
  // ==========================================

  const years = useMemo(() => {

    return Object.keys(groupedArchives)
      .map(Number)
      .sort((a, b) => b - a);

  }, [groupedArchives]);

  // ==========================================
  // INITIAL SELECTED YEAR AND MONTH
  // ==========================================

  useEffect(() => {

    if (!years.length) return;

    if (
      selectedYear === null ||
      !groupedArchives[selectedYear]
    ) {

      setSelectedYear(years[0]);

      const months = Object.keys(
        groupedArchives[years[0]]
      ).map(Number);

      setSelectedMonth(Math.max(...months));

    }

  }, [years, groupedArchives, selectedYear]);

  // ==========================================
  // MONTH DATA
  // ==========================================

  const monthData = useMemo(() => {

    if (
      selectedYear === null ||
      !groupedArchives[selectedYear]
    ) {
      return [];
    }

    return Object.keys(groupedArchives[selectedYear])
      .map(Number)
      .sort((a, b) => b - a)
      .map((month) => ({
        month,
        name: new Date(
          selectedYear,
          month,
          1
        ).toLocaleDateString("en-IN", {
          month: "long",
        }),
        papers: groupedArchives[selectedYear][month],
      }));

  }, [selectedYear, groupedArchives]);

  // ==========================================
  // CURRENT MONTH PAPERS
  // ==========================================

  const selectedPapers = useMemo(() => {

    if (selectedYear === null || selectedMonth === null) {
      return [];
    }

    return groupedArchives[selectedYear]?.[selectedMonth] || [];

  }, [groupedArchives, selectedYear, selectedMonth]);

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredPapers = useMemo(() => {

    const search = searchTerm.trim().toLowerCase();

    if (!search) return selectedPapers;

    return selectedPapers.filter((paper) => {

      return (
        (paper.title || "").toLowerCase().includes(search) ||
        getAuthorName(paper).toLowerCase().includes(search) ||
        (paper.abstract || "").toLowerCase().includes(search) ||
        (paper.category || "").toLowerCase().includes(search) ||
        getKeywords(paper.keywords)
          .join(" ")
          .toLowerCase()
          .includes(search)
      );

    });

  }, [selectedPapers, searchTerm]);

  // ==========================================
  // TOGGLE ABSTRACT
  // ==========================================

  const toggleAbstract = (id) => {

    setExpandedAbstracts((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));

  };

  // ==========================================
  // SELECT YEAR
  // ==========================================

  const handleYearChange = (year) => {

    setSelectedYear(year);

    const months = Object.keys(
      groupedArchives[year] || {}
    ).map(Number);

    setSelectedMonth(
      months.length ? Math.max(...months) : null
    );

    setSearchTerm("");

  };

  // ==========================================
  // RENDER
  // ==========================================

  return (

    <main className="min-h-screen bg-[#FAF9F6] text-[#252B29]">

      {/* ==================================
          HERO SECTION
      ================================== */}

      <section className="relative overflow-hidden bg-gradient-to-br from-[#173D35] via-[#24574A] to-[#315F50] px-6 py-24 text-white">

        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/5 blur-3xl" />

        <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-[#B89B64]/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm">

            <BookMarked size={17} />

            IMRJ Publication Library

          </div>

          <h1 className="font-serif text-4xl font-bold sm:text-5xl md:text-6xl">

            Publication Archives

            <span className="mt-2 block text-[#D9C49B]">
              Volumes & Issues
            </span>

          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 md:text-lg">

            Explore the scholarly contributions published
            in the International Multidisciplinary Research
            Journal, organized by publication volume and
            monthly issues.

          </p>

          <div className="mt-9 flex flex-wrap gap-4">

            <div className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-3">

              <Layers size={19} className="text-[#D9C49B]" />

              <span className="text-sm">
                {years.length} Publication Volumes
              </span>

            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-3">

              <FileText size={19} className="text-[#D9C49B]" />

              <span className="text-sm">
                {papers.length} Published Papers
              </span>

            </div>

          </div>

        </div>

      </section>

      {/* ==================================
          ARCHIVE CONTENT
      ================================== */}

      <section className="mx-auto max-w-7xl px-6 py-16">

        {/* SECTION HEADING */}

        <div className="mb-10">

          <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#B89B64]">

            Browse Publications

          </p>

          <h2 className="font-serif text-3xl font-bold text-[#173D35] md:text-4xl">

            Journal Volumes

          </h2>

          <p className="mt-3 max-w-2xl leading-7 text-gray-600">

            Select a publication volume to explore its
            monthly issues and published research articles.

          </p>

        </div>

        {/* LOADING */}

        {loading && (

          <div className="flex flex-col items-center py-24">

            <Loader2
              size={40}
              className="animate-spin text-[#173D35]"
            />

            <p className="mt-4 text-gray-500">
              Loading publication archives...
            </p>

          </div>

        )}

        {/* ERROR */}

        {!loading && error && (

          <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center">

            <AlertCircle
              size={38}
              className="mx-auto text-red-500"
            />

            <h3 className="mt-4 text-xl font-bold text-red-700">
              Unable to Load Archives
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={fetchArchives}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#173D35] px-5 py-3 text-white"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

          </div>

        )}

        {/* EMPTY */}

        {!loading && !error && papers.length === 0 && (

          <div className="rounded-2xl border border-[#E7E3D9] bg-white py-20 text-center">

            <BookOpen
              size={48}
              className="mx-auto text-[#B89B64]"
            />

            <h3 className="mt-5 font-serif text-2xl font-bold text-[#173D35]">
              No Publications Available
            </h3>

            <p className="mt-3 text-gray-500">
              Published papers will appear here automatically.
            </p>

          </div>

        )}

        {/* ==================================
            VOLUME SELECTOR
        ================================== */}

        {!loading && !error && years.length > 0 && (

          <>

            <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {years.map((year) => {

                const volume = getVolumeNumber(year);

                const volumePapers = Object.values(
                  groupedArchives[year]
                ).flat();

                const active = selectedYear === year;

                return (

                  <button
                    key={year}
                    onClick={() => handleYearChange(year)}
                    className={`group rounded-2xl border p-6 text-left transition duration-300 ${
                      active
                        ? "border-[#173D35] bg-[#173D35] text-white shadow-xl"
                        : "border-[#E7E3D9] bg-white hover:-translate-y-1 hover:border-[#B89B64] hover:shadow-lg"
                    }`}
                  >

                    <div className="flex items-start justify-between">

                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                        active
                          ? "bg-white/10 text-[#D9C49B]"
                          : "bg-[#173D35]/10 text-[#173D35]"
                      }`}>

                        <BookOpen size={25} />

                      </div>

                      <span className={`text-xs font-bold uppercase tracking-widest ${
                        active
                          ? "text-[#D9C49B]"
                          : "text-[#B89B64]"
                      }`}>
                        Volume {volume}
                      </span>

                    </div>

                    <h3 className="mt-6 font-serif text-3xl font-bold">
                      {year}
                    </h3>

                    <p className={`mt-2 text-sm ${
                      active ? "text-white/70" : "text-gray-500"
                    }`}>
                      {volumePapers.length} Published Papers
                    </p>

                    <div className={`mt-5 flex items-center gap-2 text-sm font-semibold ${
                      active ? "text-[#D9C49B]" : "text-[#173D35]"
                    }`}>

                      {active ? "Selected Volume" : "Explore Volume"}

                      <ArrowRight size={16} />

                    </div>

                  </button>

                );

              })}

            </div>

            {/* ==================================
                SELECTED VOLUME
            ================================== */}

            {selectedYear !== null && (

              <div className="overflow-hidden rounded-2xl border border-[#E7E3D9] bg-white shadow-sm">

                {/* VOLUME HEADER */}

                <div className="bg-[#173D35] p-7 text-white md:p-9">

                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                    <div>

                      <p className="text-xs font-bold uppercase tracking-[3px] text-[#D9C49B]">

                        International Multidisciplinary Research Journal

                      </p>

                      <h3 className="mt-3 font-serif text-3xl font-bold md:text-4xl">

                        Volume {getVolumeNumber(selectedYear)}

                      </h3>

                      <p className="mt-2 text-white/70">

                        Annual Publications · {selectedYear}

                      </p>

                    </div>

                    <div className="rounded-xl border border-white/20 bg-white/10 p-5">

                      <BookOpen
                        size={26}
                        className="text-[#D9C49B]"
                      />

                      <p className="mt-3 font-serif text-3xl font-bold">

                        {Object.values(
                          groupedArchives[selectedYear]
                        ).flat().length}

                      </p>

                      <p className="text-xs text-white/70">
                        Total Papers
                      </p>

                    </div>

                  </div>

                </div>

                {/* MONTHLY TABS */}

                <div className="border-b border-[#E7E3D9] bg-[#FAF9F6] p-5 md:p-7">

                  <div className="mb-5">

                    <p className="text-xs font-bold uppercase tracking-[2px] text-[#B89B64]">
                      Monthly Issues
                    </p>

                    <h4 className="mt-2 font-serif text-2xl font-bold text-[#173D35]">
                      Browse by Month
                    </h4>

                  </div>

                  <div className="flex flex-wrap gap-3">

                    {monthData.map((item, index) => {

                      const active = selectedMonth === item.month;

                      return (

                        <button
                          key={item.month}
                          onClick={() => {
                            setSelectedMonth(item.month);
                            setSearchTerm("");
                          }}
                          className={`rounded-xl border px-5 py-3 text-left transition ${
                            active
                              ? "border-[#173D35] bg-[#173D35] text-white shadow-md"
                              : "border-[#E7E3D9] bg-white text-[#173D35] hover:border-[#B89B64]"
                          }`}
                        >

                          <span className={`block text-xs ${
                            active ? "text-white/60" : "text-gray-400"
                          }`}>
                            Tab {index + 1}
                          </span>

                          <span className="mt-1 block font-semibold">
                            {item.name}
                          </span>

                          <span className={`mt-1 block text-xs ${
                            active ? "text-[#D9C49B]" : "text-[#9A7B43]"
                          }`}>
                            {item.papers.length} Papers
                          </span>

                        </button>

                      );

                    })}

                  </div>

                </div>

                {/* ==================================
                    SELECTED MONTH PAPERS
                ================================== */}

                <div className="p-6 md:p-9">

                  {selectedMonth !== null && (

                    <>

                      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">

                        <div>

                          <p className="text-xs font-bold uppercase tracking-[2px] text-[#B89B64]">
                            Volume {getVolumeNumber(selectedYear)} · Issue {selectedMonth + 1}
                          </p>

                          <h3 className="mt-2 font-serif text-3xl font-bold text-[#173D35]">
                            {new Date(
                              selectedYear,
                              selectedMonth,
                              1
                            ).toLocaleDateString("en-IN", {
                              month: "long",
                              year: "numeric",
                            })}
                          </h3>

                          <p className="mt-2 text-sm text-gray-500">
                            {selectedPapers.length} research papers published
                          </p>

                        </div>

                        {/* SEARCH */}

                        <div className="flex items-center gap-3 rounded-xl border border-[#E7E3D9] bg-[#FAF9F6] px-4 py-3">

                          <Search size={18} className="text-gray-400" />

                          <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search papers..."
                            className="w-full bg-transparent text-sm outline-none md:w-60"
                          />

                        </div>

                      </div>

                      {/* PAPER LIST */}

                      {filteredPapers.length === 0 ? (

                        <div className="py-16 text-center">

                          <FileText
                            size={42}
                            className="mx-auto text-[#B89B64]"
                          />

                          <h4 className="mt-4 font-serif text-xl font-bold text-[#173D35]">
                            No Matching Papers
                          </h4>

                          <p className="mt-2 text-sm text-gray-500">
                            Try another search term.
                          </p>

                        </div>

                      ) : (

                        <div className="space-y-6">

                          {filteredPapers.map((paper) => {

                            const expanded = expandedAbstracts[paper._id];

                            const abstract = paper.abstract || "Abstract not available.";

                            const keywords = getKeywords(paper.keywords);

                            return (

                              <article
                                key={paper._id}
                                className="rounded-2xl border border-[#E7E3D9] bg-white p-6 transition hover:border-[#B89B64] hover:shadow-lg md:p-8"
                              >

                                {/* BADGES */}

                                <div className="flex flex-wrap items-center gap-3">

                                  <span className="rounded-full bg-[#173D35]/10 px-3 py-1.5 text-xs font-bold text-[#173D35]">
                                    {paper.category || "Research Paper"}
                                  </span>

                                  <span className="flex items-center gap-1 text-xs text-gray-500">
                                    <Calendar size={14} />
                                    {formatDate(getPublicationDate(paper))}
                                  </span>

                                </div>

                                {/* TITLE */}

                                <h4 className="mt-5 font-serif text-xl font-bold leading-snug text-[#173D35] md:text-2xl">
                                  {paper.title || "Untitled Research Paper"}
                                </h4>

                                {/* AUTHOR */}

                                <div className="mt-4 space-y-3 text-sm text-gray-500">

                                  <p className="flex items-center gap-2">
                                    <User size={16} className="text-[#B89B64]" />
                                    {getAuthorName(paper)}
                                  </p>

                                  {paper.institution && (

                                    <p className="flex items-center gap-2">
                                      <Building2 size={16} className="text-[#B89B64]" />
                                      {paper.institution}
                                    </p>

                                  )}

                                </div>

                                {/* ABSTRACT */}

                                <div className="mt-6 border-t border-[#E7E3D9] pt-5">

                                  <h5 className="mb-2 font-semibold text-[#173D35]">
                                    Abstract
                                  </h5>

                                  <p className="text-sm leading-7 text-gray-600">
                                    {expanded
                                      ? abstract
                                      : `${abstract.slice(0, 300)}${abstract.length > 300 ? "..." : ""}`}
                                  </p>

                                  {abstract.length > 300 && (

                                    <button
                                      onClick={() => toggleAbstract(paper._id)}
                                      className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#9A7B43]"
                                    >

                                      {expanded ? "Show Less" : "Read More"}

                                      {expanded
                                        ? <ChevronUp size={16} />
                                        : <ChevronDown size={16} />}

                                    </button>

                                  )}

                                </div>

                                {/* KEYWORDS */}

                                {keywords.length > 0 && (

                                  <div className="mt-5 flex flex-wrap gap-2">

                                    {keywords.map((keyword, index) => (

                                      <span
                                        key={index}
                                        className="rounded-full bg-[#F2F0E9] px-3 py-1.5 text-xs text-gray-600"
                                      >
                                        {keyword}
                                      </span>

                                    ))}

                                  </div>

                                )}

                                {/* DOI */}

                                {paper.doi && (

                                  <p className="mt-4 text-xs text-gray-500">
                                    DOI: {paper.doi}
                                  </p>

                                )}

                                {/* PDF ACTIONS */}

                                <div className="mt-7 flex flex-wrap gap-3 border-t border-[#E7E3D9] pt-5">

                                  <a
                                    href={getPdfUrl(paper._id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#173D35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24574A]"
                                  >
                                    <Eye size={17} />
                                    View Full Paper
                                  </a>

                                  <a
                                    href={getPdfUrl(paper._id, true)}
                                    className="inline-flex items-center gap-2 rounded-lg border border-[#173D35] px-5 py-3 text-sm font-semibold text-[#173D35] transition hover:bg-[#173D35] hover:text-white"
                                  >
                                    <Download size={17} />
                                    Download PDF
                                  </a>

                                </div>

                              </article>

                            );

                          })}

                        </div>

                      )}

                    </>

                  )}

                </div>

              </div>

            )}

          </>

        )}

      </section>

      {/* ==================================
          FOOTER CTA
      ================================== */}

      <section className="bg-[#F0EEE7] px-6 py-16">

        <div className="mx-auto max-w-4xl text-center">

          <Sparkles
            size={30}
            className="mx-auto text-[#B89B64]"
          />

          <h2 className="mt-5 font-serif text-3xl font-bold text-[#173D35]">
            Contribute to Academic Knowledge
          </h2>

          <p className="mt-4 leading-7 text-gray-600">
            Submit your research and become part of
            an interdisciplinary academic community.
          </p>

          <Link
            to="/submit-manuscript"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#173D35] px-7 py-3.5 font-semibold text-white transition hover:bg-[#24574A]"
          >
            Submit Your Research
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

    </main>
  );
}