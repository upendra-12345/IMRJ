import { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import {
  BookOpen,
  FileText,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Download,
  Quote,
  Search,
  RefreshCw,
  Eye,
  Building2,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Globe,
  Sparkles,
  AlertCircle,
  Loader2,
  Layers,
  BookMarked,
  Clock,
  ExternalLink,
  Fingerprint,
  Library,
  Users,
  MoveUpRight,
  Hash,
} from "lucide-react";

// ==========================================
// API CONFIGURATION
// ==========================================

const BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

const API_URL = BASE_URL
  ? `${BASE_URL}/api/submissions`
  : "/api/submissions";

// ==========================================
// HELPERS
// ==========================================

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

const getAuthorName = (paper) => {
  if (paper.authorName) return paper.authorName;

  if (Array.isArray(paper.authors)) {
    return paper.authors
      .map((author) => {
        if (typeof author === "string") return author;

        return (
          author?.name ||
          author?.authorName ||
          author?.fullName ||
          ""
        );
      })
      .filter(Boolean)
      .join(", ");
  }

  if (typeof paper.authors === "string") {
    return paper.authors;
  }

  return paper.author || "Author information unavailable";
};

const getAuthorLabel = (paper) => {
  let authors = [];

  if (Array.isArray(paper.authors)) {
    authors = paper.authors.filter((author) =>
      typeof author === "string"
        ? author.trim()
        : Boolean(
            author?.name ||
              author?.authorName ||
              author?.fullName
          )
    );
  } else {
    const value =
      paper.authorName ||
      paper.authors ||
      paper.author ||
      "";

    authors = String(value)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return authors.length > 1 ? "Authors" : "Author";
};

const getInstitution = (paper) => {
  return paper.institution || paper.authorInstitution || "";
};

const formatDate = (date) => {
  if (!date) return "Recently published";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Recently published";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getMonthKey = (date) => {
  if (!date) return null;

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return null;

  return `${parsed.getFullYear()}-${String(
    parsed.getMonth() + 1
  ).padStart(2, "0")}`;
};

const formatMonth = (key) => {
  const [year, month] = key.split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const getNextPublicationDate = () => {
  const today = new Date();

  let year = today.getFullYear();
  let month = today.getMonth();

  if (today.getDate() > 25) month++;

  if (month > 11) {
    month = 0;
    year++;
  }

  return new Date(year, month, 25);
};

const getPdfUrl = (id, download = false) => {
  const url = `${API_URL}/published/${id}/pdf`;

  return download ? `${url}?download=true` : url;
};

// ==========================================
// GROUP PAPERS BY PUBLICATION MONTH
// ==========================================

const groupPapersByMonth = (papers) => {
  const groups = {};

  papers.forEach((paper) => {
    const date =
      paper.publishedAt || paper.publicationDate;

    const key = getMonthKey(date);

    if (!key) return;

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(paper);
  });

  return Object.entries(groups)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, monthPapers], index) => ({
      id: key,
      label: `TAB ${String(index + 1).padStart(2, "0")}`,
      month: formatMonth(key),
      papers: monthPapers,
    }));
};

// ==========================================
// REUSABLE SECTION LABEL
// ==========================================

function SectionLabel({ children }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="h-px w-8 bg-[#B89B64]" />
      <span className="text-[11px] font-bold uppercase tracking-[3px] text-[#A48752]">
        {children}
      </span>
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function CurrentIssue() {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [expandedAbstracts, setExpandedAbstracts] = useState({});

  const nextPublicationDate = getNextPublicationDate();

  // ==========================================
  // FETCH ALL PUBLISHED PAPERS
  // ==========================================

  const fetchPapers = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/current-issue`,
        {
          timeout: 20000,
          signal,
        }
      );

      const data = response.data;

      const fetchedPapers = Array.isArray(data)
        ? data
        : Array.isArray(data?.papers)
        ? data.papers
        : Array.isArray(data?.data)
        ? data.data
        : [];

      const publishedPapers = fetchedPapers.filter(
        (paper) =>
          paper.status === "Accepted" &&
          (paper.publishedAt || paper.publicationDate)
      );

      setPapers(publishedPapers);

    } catch (err) {
      if (
        axios.isCancel(err) ||
        err.code === "ERR_CANCELED"
      ) {
        return;
      }

      console.error("Publication API Error:", err);

      if (err.response) {
        setError(
          err.response.data?.message ||
            `Server returned ${err.response.status}.`
        );
      } else if (err.request) {
        setError(
          "Unable to connect to the server. Please try again."
        );
      } else {
        setError("Something went wrong while loading publications.");
      }

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchPapers(controller.signal);

    return () => controller.abort();
  }, [fetchPapers]);

  // ==========================================
  // MONTHLY ISSUES
  // ==========================================

  const monthlyIssues = useMemo(
    () => groupPapersByMonth(papers),
    [papers]
  );

  useEffect(() => {
    if (!monthlyIssues.length) {
      setSelectedMonth("");
      return;
    }

    setSelectedMonth((previous) => {
      return monthlyIssues.some(
        (issue) => issue.id === previous
      )
        ? previous
        : monthlyIssues[0].id;
    });
  }, [monthlyIssues]);

  const activeIssue = monthlyIssues.find(
    (issue) => issue.id === selectedMonth
  );

  // ==========================================
  // SEARCH WITHIN SELECTED ISSUE
  // ==========================================

  const filteredPapers = useMemo(() => {
    if (!activeIssue) return [];

    const search = searchTerm.trim().toLowerCase();

    if (!search) return activeIssue.papers;

    return activeIssue.papers.filter((paper) => {
      const searchableText = [
        paper.title,
        paper.abstract,
        getAuthorName(paper),
        getInstitution(paper),
        paper.doi,
        getKeywords(paper.keywords).join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }, [activeIssue, searchTerm]);

  const toggleAbstract = (id) => {
    setExpandedAbstracts((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen overflow-hidden bg-[#FAF9F6] text-[#252B29]">

      {/* ======================================
          PREMIUM HERO
      ====================================== */}

      <section className="relative overflow-hidden bg-[#173D35]">

        {/* Decorative background */}

        <div className="pointer-events-none absolute inset-0">

          <div className="absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full border border-white/[0.07]" />

          <div className="absolute -right-20 -top-20 h-[400px] w-[400px] rounded-full border border-white/[0.07]" />

          <div className="absolute -bottom-48 -left-32 h-[500px] w-[500px] rounded-full bg-[#B89B64]/10 blur-[100px]" />

          <div className="absolute right-[20%] top-[20%] h-64 w-64 rounded-full bg-[#B89B64]/10 blur-[100px]" />

          <div className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "radial-gradient(#ffffff 1px, transparent 1px)",
              backgroundSize: "25px 25px",
            }}
          />

        </div>

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-24 md:pb-32 md:pt-32">

          <div className="max-w-4xl">

            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.07] px-5 py-2.5 backdrop-blur-md">

              <BookOpen size={16} className="text-[#D9C49B]" />

              <span className="text-[11px] font-semibold uppercase tracking-[2.5px] text-white/80">
                International Multidisciplinary Research Journal
              </span>

            </div>

            <SectionLabel>
              Research & Scholarship
            </SectionLabel>

            <h1 className="font-serif text-5xl font-bold leading-[1.12] tracking-tight text-white sm:text-6xl md:text-7xl">

              Advancing Ideas.

              <span className="mt-2 block font-normal italic text-[#D9C49B]">
                Connecting Knowledge.
              </span>

            </h1>

            <p className="mt-8 max-w-2xl text-base leading-8 text-white/70 md:text-lg">

              Explore peer-reviewed scholarly contributions,
              interdisciplinary perspectives and research
              publications from the International
              Multidisciplinary Research Journal.

            </p>

            <div className="mt-10 flex flex-wrap gap-4">

              <a
                href="#published-issues"
                className="group inline-flex items-center gap-3 rounded-lg bg-[#B89B64] px-7 py-4 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#c6aa76]"
              >
                Explore Publications

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />

              </a>

              <Link
                to="/submit-manuscript"
                className="inline-flex items-center gap-3 rounded-lg border border-white/25 px-7 py-4 text-sm font-semibold text-white transition duration-300 hover:border-white hover:bg-white/10"
              >
                Submit Research

                <ArrowUpRight size={18} />

              </Link>

            </div>

            {/* Hero footer */}

            <div className="mt-16 flex flex-wrap gap-x-10 gap-y-5 border-t border-white/15 pt-7">

              {[
                "Peer Reviewed",
                "Open Access",
                "Multidisciplinary Research",
              ].map((item) => (

                <div
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium tracking-wide text-white/60"
                >

                  <span className="h-1.5 w-1.5 rounded-full bg-[#B89B64]" />

                  {item}

                </div>

              ))}

            </div>

          </div>

        </div>

        {/* Bottom decorative edge */}

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#B89B64] to-transparent opacity-70" />

      </section>

      {/* ======================================
          JOURNAL INFORMATION
      ====================================== */}

      <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-6">

        <div className="grid overflow-hidden rounded-2xl border border-[#E9E3D7] bg-white shadow-[0_15px_45px_rgba(23,61,53,0.07)] md:grid-cols-3">

          <div className="flex items-start gap-5 p-7 md:p-8">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#173D35]/10 text-[#173D35]">
              <Calendar size={23} />
            </div>

            <div>

              <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#A48752]">
                Publication Schedule
              </p>

              <h3 className="mt-2 font-serif text-xl font-bold text-[#173D35]">
                Monthly
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                New issues published on the 25th of every month.
              </p>

              <p className="mt-3 text-xs font-semibold text-[#173D35]">
                Next: {formatDate(nextPublicationDate)}
              </p>

            </div>

          </div>

          <div className="border-y border-[#E9E3D7] p-7 md:border-x md:border-y-0 md:p-8">

            <div className="flex items-start gap-5">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B89B64]/15 text-[#9A7B43]">
                <Globe size={23} />
              </div>

              <div>

                <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#A48752]">
                  Accessibility
                </p>

                <h3 className="mt-2 font-serif text-xl font-bold text-[#173D35]">
                  Open Access
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Research accessible to readers and scholars.
                </p>

              </div>

            </div>

          </div>

          <div className="p-7 md:p-8">

            <div className="flex items-start gap-5">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#173D35]/10 text-[#173D35]">
                <GraduationCap size={25} />
              </div>

              <div>

                <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#A48752]">
                  Academic Standards
                </p>

                <h3 className="mt-2 font-serif text-xl font-bold text-[#173D35]">
                  Peer Reviewed
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Promoting scholarly quality and research integrity.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ======================================
          INTRODUCTION
      ====================================== */}

      <section className="mx-auto max-w-7xl px-6 py-24">

        <div className="grid items-center gap-14 md:grid-cols-2">

          <div>

            <SectionLabel>
              About The Journal
            </SectionLabel>

            <h2 className="font-serif text-4xl font-bold leading-tight text-[#173D35] md:text-5xl">

              Knowledge Without Boundaries.

            </h2>

            <p className="mt-7 text-[15px] leading-8 text-gray-600">

              The International Multidisciplinary Research Journal
              provides a scholarly platform for researchers,
              academicians and professionals to communicate
              original research, innovative ideas and
              interdisciplinary findings.

            </p>

            <p className="mt-5 text-[15px] leading-8 text-gray-600">

              Explore our monthly publication archive to
              discover research articles, review their
              abstracts and access full-text publications.

            </p>

            <div className="mt-8 inline-flex items-center gap-3 text-sm font-bold text-[#173D35]">

              <span className="h-px w-10 bg-[#B89B64]" />

              Connecting Knowledge with Innovation

            </div>

          </div>

          {/* Editorial feature panel */}

          <div className="relative">

            <div className="absolute -right-3 -top-3 h-full w-full rounded-2xl border border-[#B89B64]/40" />

            <div className="relative overflow-hidden rounded-2xl bg-[#173D35] p-9 text-white shadow-xl md:p-12">

              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />

              <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/10" />

              <div className="relative">

                <div className="mb-9 flex h-14 w-14 items-center justify-center rounded-xl bg-[#B89B64]">
                  <Library size={28} />
                </div>

                <p className="text-xs font-bold uppercase tracking-[3px] text-[#D9C49B]">
                  Our Mission
                </p>

                <h3 className="mt-4 font-serif text-3xl font-bold leading-snug md:text-4xl">
                  Research that inspires progress.
                </h3>

                <p className="mt-6 text-sm leading-8 text-white/65">
                  Encouraging academic collaboration,
                  interdisciplinary exploration and the
                  responsible advancement of knowledge.
                </p>

                <div className="mt-10 border-t border-white/15 pt-6">

                  <p className="font-serif text-xl italic text-[#D9C49B]">
                    "Connecting Knowledge with Innovation"
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ======================================
          PUBLICATION ARCHIVE
      ====================================== */}

      <section
        id="published-issues"
        className="relative bg-[#F1EFE8] py-24"
      >

        <div className="mx-auto max-w-7xl px-6">

          {/* Heading */}

          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>

              <SectionLabel>
                Explore Our Publications
              </SectionLabel>

              <h2 className="font-serif text-4xl font-bold text-[#173D35] md:text-5xl">
                Publication Archive
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-gray-600">
                Discover previously published scholarly articles,
                organized chronologically by publication month.
              </p>

            </div>

            {!loading && !error && (

              <div className="flex gap-3">

                <div className="rounded-xl border border-[#E3DED2] bg-white px-5 py-4">

                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Published Issues
                  </p>

                  <p className="mt-1 font-serif text-3xl font-bold text-[#173D35]">
                    {monthlyIssues.length}
                  </p>

                </div>

                <div className="rounded-xl border border-[#E3DED2] bg-white px-5 py-4">

                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Research Papers
                  </p>

                  <p className="mt-1 font-serif text-3xl font-bold text-[#173D35]">
                    {papers.length}
                  </p>

                </div>

              </div>

            )}

          </div>

          {/* Loading */}

          {loading && (

            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5E0D5] bg-white py-24">

              <Loader2
                size={38}
                className="animate-spin text-[#173D35]"
              />

              <p className="mt-5 text-sm text-gray-500">
                Loading publication archive...
              </p>

            </div>

          )}

          {/* Error */}

          {!loading && error && (

            <div className="rounded-2xl border border-red-200 bg-white p-12 text-center">

              <AlertCircle
                size={38}
                className="mx-auto text-red-500"
              />

              <h3 className="mt-5 font-serif text-2xl font-bold text-[#173D35]">
                Unable to Load Publications
              </h3>

              <p className="mt-3 text-sm text-gray-500">
                {error}
              </p>

              <button
                onClick={() => fetchPapers()}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#173D35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#24574A]"
              >
                <RefreshCw size={16} />
                Try Again
              </button>

            </div>

          )}

          {/* Empty */}

          {!loading && !error && monthlyIssues.length === 0 && (

            <div className="rounded-2xl border border-[#E5E0D5] bg-white px-6 py-20 text-center">

              <BookMarked
                size={42}
                className="mx-auto text-[#B89B64]"
              />

              <h3 className="mt-5 font-serif text-2xl font-bold text-[#173D35]">
                No Publications Available
              </h3>

              <p className="mt-3 text-sm text-gray-500">
                Published research will appear here once available.
              </p>

            </div>

          )}

          {/* ==================================
              MONTHLY ISSUE CARDS
          ================================== */}

          {!loading && !error && monthlyIssues.length > 0 && (

            <>

              <div className="mb-9 flex items-center gap-3">

                <Layers size={20} className="text-[#A48752]" />

                <h3 className="font-serif text-2xl font-bold text-[#173D35]">
                  Browse By Month
                </h3>

                <span className="h-px flex-1 bg-[#DED9CD]" />

              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {monthlyIssues.map((issue) => {

                  const active =
                    selectedMonth === issue.id;

                  return (

                    <button
                      key={issue.id}
                      onClick={() => {
                        setSelectedMonth(issue.id);
                        setSearchTerm("");
                      }}
                      className={`group relative overflow-hidden rounded-2xl border p-7 text-left transition-all duration-300 hover:-translate-y-2 ${
                        active
                          ? "border-[#173D35] bg-[#173D35] text-white shadow-[0_15px_30px_rgba(23,61,53,0.18)]"
                          : "border-[#E5E0D5] bg-white text-[#173D35] shadow-sm hover:border-[#B89B64] hover:shadow-lg"
                      }`}
                    >

                      {/* Decorative circle */}

                      <div className={`absolute -right-12 -top-12 h-36 w-36 rounded-full border transition-all duration-500 group-hover:scale-125 ${
                        active
                          ? "border-white/10"
                          : "border-[#173D35]/5"
                      }`} />

                      <div className="relative">

                        <div className="flex items-center justify-between">

                          <span className={`rounded-md px-3 py-1.5 text-[10px] font-bold tracking-[2px] ${
                            active
                              ? "bg-[#B89B64] text-white"
                              : "bg-[#F2F0E9] text-[#9A7B43]"
                          }`}>
                            {issue.label}
                          </span>

                          <span className={`flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold ${
                            active
                              ? "border-white/20 bg-white/10 text-[#D9C49B]"
                              : "border-[#E9E4D9] bg-[#FAF9F6] text-[#173D35]"
                          }`}>
                            {String(issue.papers.length).padStart(2, "0")}
                          </span>

                        </div>

                        <h4 className="mt-8 font-serif text-2xl font-bold leading-tight">
                          {issue.month.split(" ")[0]}
                        </h4>

                        <p className={`mt-1 text-lg font-medium ${
                          active ? "text-[#D9C49B]" : "text-gray-400"
                        }`}>
                          {issue.month.split(" ")[1]}
                        </p>

                        <div className={`mt-7 flex items-center justify-between border-t pt-5 ${
                          active
                            ? "border-white/15"
                            : "border-[#EEEAE2]"
                        }`}>

                          <span className={`text-xs ${
                            active ? "text-white/65" : "text-gray-500"
                          }`}>
                            {issue.papers.length} Published Papers
                          </span>

                          <ArrowUpRight
                            size={18}
                            className={`transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 ${
                              active
                                ? "text-[#D9C49B]"
                                : "text-[#B89B64]"
                            }`}
                          />

                        </div>

                      </div>

                    </button>

                  );

                })}

              </div>

              {/* ==================================
                  ACTIVE ISSUE HEADER
              ================================== */}

              {activeIssue && (

                <div className="relative mt-16 overflow-hidden rounded-2xl bg-[#173D35] shadow-[0_20px_45px_rgba(23,61,53,0.14)]">

                  <div className="absolute inset-0">

                    <div className="absolute -right-20 -top-40 h-96 w-96 rounded-full border border-white/[0.07]" />

                    <div className="absolute -right-5 -top-24 h-72 w-72 rounded-full border border-white/[0.07]" />

                    <div className="absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[#B89B64]/10 blur-[80px]" />

                  </div>

                  <div className="relative flex flex-col justify-between gap-8 p-8 md:flex-row md:items-center md:p-12">

                    <div>

                      <div className="flex items-center gap-3">

                        <span className="h-px w-8 bg-[#B89B64]" />

                        <span className="text-[11px] font-bold tracking-[3px] text-[#D9C49B]">
                          CURRENTLY VIEWING · {activeIssue.label}
                        </span>

                      </div>

                      <h3 className="mt-5 font-serif text-4xl font-bold text-white md:text-5xl">
                        {activeIssue.month}
                      </h3>

                      <p className="mt-4 text-sm text-white/60">
                        International Multidisciplinary Research Journal
                      </p>

                      <div className="mt-7 flex flex-wrap gap-5">

                        <span className="flex items-center gap-2 text-xs text-white/70">
                          <Calendar size={15} className="text-[#D9C49B]" />
                          Monthly Publication
                        </span>

                        <span className="flex items-center gap-2 text-xs text-white/70">
                          <BookOpen size={15} className="text-[#D9C49B]" />
                          Peer Reviewed
                        </span>

                      </div>

                    </div>

                    <div className="flex items-center gap-5 rounded-xl border border-white/15 bg-white/[0.08] p-6 backdrop-blur-md md:min-w-52">

                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#B89B64]/20 text-[#D9C49B]">
                        <FileText size={27} />
                      </div>

                      <div>

                        <p className="text-[10px] font-bold uppercase tracking-[2px] text-white/55">
                          Total Papers
                        </p>

                        <p className="mt-1 font-serif text-4xl font-bold text-[#D9C49B]">
                          {activeIssue.papers.length}
                        </p>

                      </div>

                    </div>

                  </div>

                </div>

              )}

              {/* ==================================
                  RESEARCH ARTICLES
              ================================== */}

              {activeIssue && (

                <div className="mt-16">

                  {/* Heading and search */}

                  <div className="mb-9 flex flex-col justify-between gap-6 md:flex-row md:items-end">

                    <div>

                      <SectionLabel>
                        {activeIssue.month}
                      </SectionLabel>

                      <h3 className="font-serif text-3xl font-bold text-[#173D35] md:text-4xl">
                        Research Articles
                      </h3>

                      <p className="mt-3 text-sm text-gray-500">
                        Explore the scholarly contributions in this issue.
                      </p>

                    </div>

                    <div className="w-full md:w-80">

                      <div className="flex items-center gap-3 rounded-xl border border-[#E5E0D5] bg-white px-4 py-3.5 shadow-sm transition focus-within:border-[#B89B64] focus-within:shadow-md">

                        <Search size={18} className="shrink-0 text-[#A48752]" />

                        <input
                          type="text"
                          placeholder="Search this issue..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
                        />

                        {searchTerm && (

                          <button
                            onClick={() => setSearchTerm("")}
                            className="text-xs font-bold text-[#A48752]"
                          >
                            Clear
                          </button>

                        )}

                      </div>

                    </div>

                  </div>

                  {/* Result count */}

                  <div className="mb-7 flex items-center justify-between">

                    <p className="text-xs text-gray-500">
                      Showing {filteredPapers.length} of {activeIssue.papers.length} articles
                    </p>

                    <span className="rounded-full bg-[#173D35]/10 px-4 py-2 text-[11px] font-bold text-[#173D35]">
                      {activeIssue.label}
                    </span>

                  </div>

                  {/* No search results */}

                  {filteredPapers.length === 0 && (

                    <div className="rounded-2xl border border-[#E5E0D5] bg-white p-14 text-center">

                      <Search size={35} className="mx-auto text-[#B89B64]" />

                      <h4 className="mt-5 font-serif text-2xl font-bold text-[#173D35]">
                        No Matching Articles
                      </h4>

                      <p className="mt-3 text-sm text-gray-500">
                        Try another title, author or keyword.
                      </p>

                    </div>

                  )}

                  {/* ==================================
                      PAPER CARDS
                  ================================== */}

                  <div className="space-y-7">

                    {filteredPapers.map((paper, index) => {

                      const paperId = paper._id;

                      const keywords = getKeywords(paper.keywords);

                      const expanded =
                        expandedAbstracts[paperId];

                      const abstract =
                        paper.abstract || "Abstract not available.";

                      return (

                        <article
                          key={paperId || index}
                          className="group relative overflow-hidden rounded-2xl border border-[#E9E3D8] bg-white p-7 shadow-[0_5px_20px_rgba(23,61,53,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C9B58B] hover:shadow-[0_15px_40px_rgba(23,61,53,0.08)] md:p-10"
                        >

                          {/* Left accent */}

                          <div className="absolute left-0 top-0 h-full w-1 origin-top scale-y-0 bg-[#B89B64] transition-transform duration-300 group-hover:scale-y-100" />

                          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">

                            <div className="flex-1">

                              {/* Metadata */}

                              <div className="mb-6 flex flex-wrap items-center gap-3">

                                <span className="inline-flex items-center gap-2 rounded-full bg-[#173D35]/[0.07] px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[#173D35]">

                                  <BookOpen size={13} />

                                  Research Article

                                </span>

                                <span className="flex items-center gap-2 text-xs text-gray-500">

                                  <Calendar size={14} className="text-[#A48752]" />

                                  {formatDate(
                                    paper.publishedAt ||
                                    paper.publicationDate
                                  )}

                                </span>

                              </div>

                              {/* Title */}

                              <h4 className="font-serif text-2xl font-bold leading-snug text-[#173D35] transition-colors duration-300 group-hover:text-[#315F50] md:text-[27px]">

                                {paper.title || "Untitled Research Paper"}

                              </h4>

                              {/* Author */}

                              <div className="mt-6 flex items-start gap-3">

                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B89B64]/15 text-[#987A43]">

                                  <Users size={17} />

                                </div>

                                <div>

                                  <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-gray-400">
                                    {getAuthorLabel(paper)}
                                  </p>

                                  <p className="mt-1 text-sm font-semibold leading-6 text-[#173D35]">
                                    {getAuthorName(paper)}
                                  </p>

                                </div>

                              </div>

                              {/* Institution */}

                              {getInstitution(paper) && (

                                <div className="mt-4 flex items-start gap-3">

                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#173D35]/[0.07] text-[#173D35]">

                                    <Building2 size={16} />

                                  </div>

                                  <div>

                                    <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-gray-400">
                                      Affiliation
                                    </p>

                                    <p className="mt-1 text-sm leading-6 text-gray-600">
                                      {getInstitution(paper)}
                                    </p>

                                  </div>

                                </div>

                              )}

                              {/* Abstract */}

                              <div className="mt-8 rounded-xl border border-[#EEEAE2] bg-[#FAF9F6] p-6">

                                <div className="mb-3 flex items-center gap-2">

                                  <FileText
                                    size={16}
                                    className="text-[#A48752]"
                                  />

                                  <h5 className="text-xs font-bold uppercase tracking-[1.5px] text-[#173D35]">
                                    Abstract
                                  </h5>

                                </div>

                                <p className="text-sm leading-8 text-gray-600">

                                  {expanded
                                    ? abstract
                                    : `${abstract.slice(0, 350)}${
                                        abstract.length > 350 ? "..." : ""
                                      }`}

                                </p>

                                {abstract.length > 350 && (

                                  <button
                                    onClick={() => toggleAbstract(paperId)}
                                    className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#987A43] transition hover:text-[#173D35]"
                                  >

                                    {expanded ? (
                                      <>
                                        Show Less
                                        <ChevronUp size={15} />
                                      </>
                                    ) : (
                                      <>
                                        Read Full Abstract
                                        <ChevronDown size={15} />
                                      </>
                                    )}

                                  </button>

                                )}

                              </div>

                              {/* Keywords */}

                              {keywords.length > 0 && (

                                <div className="mt-7">

                                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[1.5px] text-gray-400">
                                    Research Keywords
                                  </p>

                                  <div className="flex flex-wrap gap-2">

                                    {keywords.map((keyword, keyIndex) => (

                                      <span
                                        key={keyIndex}
                                        className="rounded-md border border-[#E9E3D8] bg-white px-3 py-2 text-xs text-gray-600 transition hover:border-[#B89B64] hover:bg-[#F2F0E9]"
                                      >
                                        {keyword}
                                      </span>

                                    ))}

                                  </div>

                                </div>

                              )}

                              {/* Publication details */}

                              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#EEEAE2] pt-6">

                                {paper.volume && (

                                  <span className="flex items-center gap-2 text-xs text-gray-500">

                                    <BookMarked
                                      size={14}
                                      className="text-[#A48752]"
                                    />

                                    Volume {paper.volume}

                                  </span>

                                )}

                                {paper.issue && (

                                  <span className="flex items-center gap-2 text-xs text-gray-500">

                                    <Hash
                                      size={14}
                                      className="text-[#A48752]"
                                    />

                                    Issue {paper.issue}

                                  </span>

                                )}

                                {paper.doi && (

                                  <a
                                    href={`https://doi.org/${String(paper.doi).replace(/^https?:\/\/doi\.org\//i, "")}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#987A43] transition hover:text-[#173D35]"
                                  >

                                    <Fingerprint size={15} />

                                    DOI: {paper.doi}

                                    <ExternalLink size={12} />

                                  </a>

                                )}

                              </div>

                            </div>

                            {/* Article number */}

                            <div className="hidden shrink-0 sm:block">

                              <span className="font-serif text-5xl font-bold text-[#173D35]/[0.07]">
                                {String(index + 1).padStart(2, "0")}
                              </span>

                            </div>

                          </div>

                          {/* PDF ACTIONS */}

                          <div className="mt-8 flex flex-wrap gap-3 border-t border-[#EEEAE2] pt-7">

                            <a
                              href={getPdfUrl(paperId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group/view inline-flex items-center gap-3 rounded-lg bg-[#173D35] px-6 py-3.5 text-xs font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-[#24574A] hover:shadow-lg"
                            >

                              <Eye size={16} />

                              View Full Paper

                              <ArrowUpRight
                                size={14}
                                className="transition-transform group-hover/view:translate-x-0.5 group-hover/view:-translate-y-0.5"
                              />

                            </a>

                            <a
                              href={getPdfUrl(paperId, true)}
                              className="inline-flex items-center gap-3 rounded-lg border border-[#DCD7CB] bg-white px-6 py-3.5 text-xs font-bold text-[#173D35] transition duration-300 hover:-translate-y-0.5 hover:border-[#B89B64] hover:bg-[#F7F5EF]"
                            >

                              <Download size={16} />

                              Download PDF

                            </a>

                          </div>

                        </article>

                      );

                    })}

                  </div>

                </div>

              )}

            </>

          )}

        </div>

      </section>

      {/* ======================================
          RESEARCH AREAS
      ====================================== */}

      <section className="bg-[#FAF9F6] px-6 py-24">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">

            <SectionLabel>
              Explore Disciplines
            </SectionLabel>

            <h2 className="font-serif text-4xl font-bold text-[#173D35] md:text-5xl">
              Research Areas
            </h2>

            <p className="mt-5 text-sm leading-8 text-gray-500">
              Encouraging interdisciplinary scholarship
              across diverse academic fields.
            </p>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {[
              "Computer Science",
              "Management",
              "Education",
              "Science & Technology",
              "Health Sciences",
              "Social Sciences",
            ].map((area, index) => (

              <div
                key={area}
                className="group flex items-center gap-5 rounded-xl border border-[#E9E3D8] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#B89B64] hover:shadow-lg"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#173D35]/[0.07] text-[#173D35] transition-colors group-hover:bg-[#173D35] group-hover:text-white">

                  {index === 0 ? (
                    <BookOpen size={22} />
                  ) : index === 1 ? (
                    <Building2 size={22} />
                  ) : index === 2 ? (
                    <GraduationCap size={23} />
                  ) : index === 3 ? (
                    <Sparkles size={22} />
                  ) : index === 4 ? (
                    <Globe size={22} />
                  ) : (
                    <Users size={22} />
                  )}

                </div>

                <h3 className="flex-1 font-serif text-lg font-bold text-[#173D35]">
                  {area}
                </h3>

                <MoveUpRight
                  size={18}
                  className="text-[#B89B64] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ======================================
          QUOTE
      ====================================== */}

      <section className="relative overflow-hidden bg-[#F1EFE8] px-6 py-24">

        <div className="absolute left-1/2 top-0 h-px w-40 -translate-x-1/2 bg-[#B89B64]" />

        <div className="mx-auto max-w-4xl text-center">

          <Quote
            size={40}
            className="mx-auto text-[#B89B64]"
          />

          <p className="mt-8 font-serif text-3xl italic leading-relaxed text-[#173D35] md:text-4xl">
            "Research is the foundation of knowledge,
            innovation, and meaningful progress."
          </p>

          <div className="mx-auto mt-8 h-px w-16 bg-[#B89B64]" />

          <p className="mt-6 text-[10px] font-bold uppercase tracking-[3px] text-gray-500">
            International Multidisciplinary Research Journal
          </p>

        </div>

      </section>

      {/* ======================================
          CALL TO ACTION
      ====================================== */}

      <section className="relative overflow-hidden bg-[#173D35] px-6 py-24 text-white">

        <div className="absolute -right-32 -top-40 h-96 w-96 rounded-full border border-white/[0.07]" />

        <div className="absolute -bottom-48 -left-20 h-96 w-96 rounded-full bg-[#B89B64]/10 blur-[100px]" />

        <div className="relative mx-auto max-w-4xl text-center">

          <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9C49B]/30 bg-[#B89B64]/15 text-[#D9C49B]">
            <BookOpen size={30} />
          </div>

          <SectionLabel>
            Contribute To Scholarship
          </SectionLabel>

          <h2 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
            Have Research to Share?
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-white/65">
            Contribute your research and become part of
            an academic community dedicated to knowledge
            sharing, scholarly collaboration and innovation.
          </p>

          <Link
            to="/submit-manuscript"
            className="group mt-9 inline-flex items-center gap-3 rounded-lg bg-[#B89B64] px-8 py-4 text-sm font-bold text-white transition duration-300 hover:-translate-y-1 hover:bg-[#C5AA78] hover:shadow-xl"
          >

            Submit Your Manuscript

            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />

          </Link>

        </div>

      </section>

    </div>
  );
}