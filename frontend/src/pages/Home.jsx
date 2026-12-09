import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  BookOpen,
  Globe,
  Users,
  ArrowRight,
  Microscope,
  Briefcase,
  HeartPulse,
  ArrowUpRight,
  Quote,
  Cpu,
  Leaf,
  Sparkles,
  BookMarked,
  ShieldCheck,
  FileText,
  TrendingUp,
  CalendarDays,
  ClipboardCheck,
  FileCheck2,
  SearchCheck,
  Send,
} from "lucide-react";

// =====================================================
// API CONFIGURATION
// =====================================================

const API_URL = (
  import.meta.env.VITE_API_URL || "https://imrj.onrender.com"
).replace(/\/+$/, "");

// =====================================================
// RESEARCH AREAS
// =====================================================

const researchAreas = [
  {
    title: "Technology, AI & Operations",
    description:
      "Research covering artificial intelligence, machine learning, information technology, software development, automation, data science, and operational management.",
    icon: Cpu,
    number: "01",
  },
  {
    title: "General Business & Strategy",
    description:
      "Research covering business management, organizational strategies, entrepreneurship, business development, innovation, and strategic decision-making.",
    icon: Briefcase,
    number: "02",
  },
  {
    title: "Marketing & Consumer Behavior",
    description:
      "Research exploring digital marketing, advertising, branding, consumer psychology, market research, customer satisfaction, and buying behavior.",
    icon: TrendingUp,
    number: "03",
  },
  {
    title: "Human Resources & Leadership",
    description:
      "Research related to human resource management, employee engagement, organizational behavior, leadership, workplace culture, and talent development.",
    icon: Users,
    number: "04",
  },
  {
    title: "Healthcare & Hospital Management",
    description:
      "Research related to healthcare services, hospital administration, public health, healthcare technology, medical management, and patient care systems.",
    icon: HeartPulse,
    number: "05",
  },
  {
    title: "Sustainability & ESG",
    description:
      "Research focusing on environmental sustainability, climate change, renewable energy, corporate social responsibility, and environmental, social, and governance (ESG) practices.",
    icon: Leaf,
    number: "06",
  },
];

// =====================================================
// JOURNAL HIGHLIGHTS
// =====================================================

const highlights = [
  {
    icon: ShieldCheck,
    title: "Quality Research",
    description:
      "Committed to academic quality and meaningful research.",
  },
  {
    icon: Globe,
    title: "Global Platform",
    description:
      "Connecting researchers and scholars across the world.",
  },
  {
    icon: Users,
    title: "Academic Community",
    description:
      "Building a collaborative community of researchers.",
  },
  {
    icon: BookMarked,
    title: "Knowledge Sharing",
    description:
      "Making multidisciplinary research accessible.",
  },
];

// =====================================================
// JOURNAL AT A GLANCE
// =====================================================

const journalStats = [
  {
    icon: Globe,
    title: "Open Access",
    subtitle: "Publication Model",
    description:
      "Accessible scholarly knowledge for a wider research community.",
  },
  {
    icon: ShieldCheck,
    title: "Peer Reviewed",
    subtitle: "Review Process",
    description:
      "Academic evaluation supporting research quality and integrity.",
  },
  {
    icon: Microscope,
    title: "Multidisciplinary",
    subtitle: "Research Scope",
    description:
      "A platform covering diverse academic and research disciplines.",
  },
  {
    icon: CalendarDays,
    title: "Monthly Issues",
    subtitle: "25th of Every Month",
    description:
      "A regular platform for sharing new research contributions.",
  },
];

// =====================================================
// THE IMRJ PUBLISHING JOURNEY
// =====================================================

const publishingJourney = [
  {
    number: "01",
    icon: Send,
    category: "SUBMISSION",
    title: "Share Your Research",
    highlight: "Open for Submissions",
    description:
      "Submit original research articles, review papers, and scholarly contributions through the IMRJ manuscript submission portal.",
  },
  {
    number: "02",
    icon: SearchCheck,
    category: "EDITORIAL SCREENING",
    title: "Initial Assessment",
    highlight: "Editorial Evaluation",
    description:
      "Submitted manuscripts undergo an initial editorial assessment for relevance, originality, completeness, and suitability.",
  },
  {
    number: "03",
    icon: ClipboardCheck,
    category: "PEER REVIEW",
    title: "Scholarly Evaluation",
    highlight: "Academic Review",
    description:
      "Suitable manuscripts proceed through the journal's peer-review process to evaluate their academic contribution and quality.",
  },
  {
    number: "04",
    icon: FileCheck2,
    category: "PUBLICATION",
    title: "Research Goes Further",
    highlight: "Monthly Publication",
    description:
      "Following editorial approval and completion of publication requirements, accepted research is prepared for publication.",
  },
];

// =====================================================
// HERO MARQUEE MESSAGES
// =====================================================

const marqueeMessages = [
  "Peer-Reviewed Research",
  "Open Access Scholarship",
  "Multidisciplinary Perspectives",
  "Connecting Knowledge with Innovation",
];

// =====================================================
// DATE FORMATTER
// =====================================================

const formatPublicationDate = (date) => {
  if (!date) return "Publication date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Publication date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

// =====================================================
// HOME COMPONENT
// =====================================================

const Home = () => {
  // CURRENT ISSUE STATE

  const [latestPaper, setLatestPaper] = useState(null);
  const [loadingIssue, setLoadingIssue] = useState(true);
  const [issueError, setIssueError] = useState("");
  const [coverTilt, setCoverTilt] = useState({ x: 0, y: 0 });

  // =====================================================
  // FETCH LATEST PUBLISHED PAPER
  // =====================================================

  useEffect(() => {
    const controller = new AbortController();

    const fetchLatestPublication = async () => {
      try {
        setLoadingIssue(true);
        setIssueError("");

        const response = await fetch(
          `${API_URL}/api/submissions/current-issue`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load the latest publication.");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(
            data.message || "Unable to fetch publications."
          );
        }

        const papers = Array.isArray(data.papers)
          ? data.papers
          : [];

        setLatestPaper(papers.length > 0 ? papers[0] : null);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Latest publication fetch error:", error);

        setIssueError(
          "Unable to load the latest publication. Please try again later."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingIssue(false);
        }
      }
    };

    fetchLatestPublication();

    return () => controller.abort();
  }, []);

  return (
    <main className="overflow-hidden bg-[#FAF9F6] text-[#252B29]">

      {/* =====================================================
          HERO MARQUEE ANIMATION STYLES
      ===================================================== */}

      <style>{`
        @keyframes imrj-journal-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .imrj-journal-float {
          animation: imrj-journal-float 6s ease-in-out infinite;
        }

        @keyframes imrj-satellite-orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .imrj-orbit-scene {
          position: absolute;
          z-index: 0;
          inset: 0;
          opacity: 0.72;
          pointer-events: none;
        }

        .imrj-orbit-unit {
          position: absolute;
          width: clamp(230px, 30vw, 390px);
          aspect-ratio: 1;
        }

        .imrj-orbit-unit-left { left: 1%; top: 8%; }
        .imrj-orbit-unit-center { left: 34%; top: 42%; width: clamp(190px, 24vw, 310px); }
        .imrj-orbit-unit-right { right: 0; top: 3%; }

        .imrj-orbit-ring {
          position: absolute;
          inset: 13%;
          border: 1px solid rgba(229, 215, 184, 0.48);
          border-radius: 50%;
          transform: rotateX(66deg) rotateZ(-22deg);
          box-shadow: 0 0 22px rgba(209, 188, 145, 0.12), inset 0 0 16px rgba(209, 188, 145, 0.05);
        }

        .imrj-orbit-emblem {
          position: absolute;
          top: 50%;
          left: 50%;
          display: grid;
          width: 23%;
          aspect-ratio: 1;
          place-items: center;
          border: 1px solid rgba(243, 220, 168, 0.76);
          border-radius: 50%;
          color: #F3DCA8;
          background: radial-gradient(circle at 35% 30%, rgba(74, 119, 97, 0.96), rgba(23, 61, 53, 0.98) 70%);
          box-shadow: 0 0 30px rgba(209, 188, 145, 0.22), inset 0 0 18px rgba(243, 220, 168, 0.1);
          transform: translate(-50%, -50%);
        }

        .imrj-orbit-emblem svg { width: 34%; height: 34%; stroke-width: 1.5; }

        .imrj-orbit-path {
          position: absolute;
          inset: 0;
          animation: imrj-satellite-orbit 18s linear infinite;
        }

        .imrj-orbit-unit-center .imrj-orbit-path { animation-duration: 14s; animation-direction: reverse; }
        .imrj-orbit-unit-right .imrj-orbit-path { animation-duration: 22s; }

        .imrj-satellite {
          position: absolute;
          top: 3%;
          left: 50%;
          display: grid;
          width: 34px;
          height: 38px;
          place-items: center;
          border: 1px solid rgba(243, 220, 168, 0.72);
          border-radius: 4px 4px 7px 4px;
          color: #173D35;
          background: linear-gradient(145deg, #FFF8E8, #D9C79D);
          box-shadow: 0 5px 14px rgba(10, 30, 25, 0.3), 0 0 12px rgba(243, 220, 168, 0.35);
          transform: translateX(-50%);
        }

        .imrj-satellite svg { width: 19px; height: 19px; stroke-width: 1.6; }

        @media (prefers-reduced-motion: reduce) {
          .imrj-journal-float { animation: none; }
          .imrj-orbit-path { animation: none; }
        }

        @media (max-width: 640px) {
          .imrj-orbit-scene { opacity: 0.58; }
          .imrj-orbit-unit { width: 58vw; }
          .imrj-orbit-unit-left { left: -16%; top: 5%; }
          .imrj-orbit-unit-center { left: 32%; top: 45%; width: 46vw; }
          .imrj-orbit-unit-right { right: -17%; top: 10%; }
        }

        .imrj-message-window {
          position: relative;
          height: 68px;
          width: 100%;
          overflow: hidden;
          border: 1px solid rgba(243, 220, 168, 0.78);
          border-radius: 14px;
          background: linear-gradient(120deg, #102D26 0%, #24574A 52%, #102D26 100%);
          box-shadow: 0 8px 24px rgba(16, 45, 38, 0.24), inset 0 0 18px rgba(243, 220, 168, 0.1);
        }

        .imrj-message {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 14px;
          color: #FFF1CC;
          font-family: Georgia, serif;
          font-size: 16px;
          font-weight: 800;
          letter-spacing: 0.075em;
          text-align: center;
          white-space: nowrap;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45), 0 0 12px rgba(243, 220, 168, 0.45);
          opacity: 0;
          transform: translateX(100%);
          animation: imrj-message-slide 16s infinite;
        }

        .imrj-message:nth-child(1) {
          animation-delay: 0s;
        }

        .imrj-message:nth-child(2) {
          animation-delay: 4s;
        }

        .imrj-message:nth-child(3) {
          animation-delay: 8s;
        }

        .imrj-message:nth-child(4) {
          animation-delay: 12s;
        }

        @keyframes imrj-message-slide {
          0% {
            opacity: 0;
            transform: translateX(100%);
          }

          5% {
            opacity: 1;
            transform: translateX(0);
          }

          20% {
            opacity: 1;
            transform: translateX(0);
          }

          25% {
            opacity: 0;
            transform: translateX(-100%);
          }

          100% {
            opacity: 0;
            transform: translateX(-100%);
          }
        }

        @media (max-width: 640px) {
          .imrj-message-window {
            height: 58px;
            border-radius: 12px;
          }

          .imrj-message {
            font-size: 12px;
            letter-spacing: 0.045em;
            white-space: normal;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .imrj-message {
            animation: none;
            opacity: 0;
            transform: none;
          }

          .imrj-message:first-child {
            opacity: 1;
          }
        }
      `}</style>

      {/* =====================================================
          01. HERO SECTION
      ===================================================== */}

      <section className="relative flex min-h-[760px] items-center overflow-hidden bg-[#173D35]">

        <div
          className="animate-hero-zoom absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2200&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#102D26]/95 via-[#173D35]/90 to-[#173D35]/65" />

        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "65px 65px",
          }}
        />

        <div className="absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full border border-white/10" />

        <div className="absolute -right-20 -top-20 h-[400px] w-[400px] rounded-full border border-white/10" />

        <div className="imrj-orbit-scene" aria-hidden="true">
          {[
            { position: "left", Icon: Globe },
            { position: "center", Icon: BookOpen },
            { position: "right", Icon: Microscope },
          ].map(({ position, Icon }) => (
            <div key={position} className={`imrj-orbit-unit imrj-orbit-unit-${position}`}>
              <div className="imrj-orbit-ring" />
              <div className="imrj-orbit-emblem"><Icon aria-hidden="true" /></div>
              <div className="imrj-orbit-path">
                <div className="imrj-satellite"><FileText aria-hidden="true" /></div>
              </div>
            </div>
          ))}
        </div>

        {/* FLOATING ANIMATIONS */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <div className="imrj-orb imrj-orb-green imrj-float-slow left-[8%] top-[15%] h-40 w-40" />

          <div className="imrj-orb imrj-orb-gold imrj-float-medium right-[15%] top-[20%] h-32 w-32" />

          <div className="imrj-particle left-[12%] top-[35%]" />

          <div
            className="imrj-particle left-[42%] top-[18%]"
            style={{ animationDelay: "2s" }}
          />

          <div
            className="imrj-particle right-[12%] top-[55%]"
            style={{ animationDelay: "1s" }}
          />

          <div
            className="imrj-particle right-[38%] bottom-[15%]"
            style={{ animationDelay: "3s" }}
          />

          <div className="imrj-float-fast absolute right-[8%] bottom-[15%] h-24 w-24 rounded-full border border-[#D1BC91]/20" />
        </div>

        {/* HERO CONTENT */}

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-6 py-24 md:px-10 lg:grid-cols-2 lg:gap-16">

          {/* LEFT SIDE - HERO TEXT */}

          <div className="animate-fade-up text-white">

            {/* JOURNAL NAME */}

            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#D1BC91]/40 bg-white/10 px-5 py-2.5 backdrop-blur-md">
              <Sparkles size={15} className="text-[#D1BC91]" />

              <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#E5D7B8]">
                International Multidisciplinary Research Journal
              </span>
            </div>

            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.3em] text-[#D1BC91]">
              Explore · Research · Innovate
            </p>

            {/* MAIN HEADING */}

            <h1 className="max-w-2xl font-serif text-5xl leading-[1.15] tracking-tight sm:text-6xl lg:text-7xl">
              Discover

              <span className="block text-[#D1BC91]">
                Knowledge.
              </span>

              Inspire Innovation.
            </h1>

            {/* DESCRIPTION */}

            <p className="mt-8 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              A platform for researchers, academicians, and innovators to
              publish ideas, share discoveries, and contribute to the future
              of multidisciplinary research.
            </p>

            {/* CTA BUTTONS */}

            <div className="mt-10 flex flex-wrap gap-4">

              <Link
                to="/submit-manuscript"
                className="group inline-flex items-center gap-3 bg-[#B89B64] px-7 py-4 text-sm font-semibold text-[#173D35] transition-all duration-300 hover:-translate-y-1 hover:bg-[#D1BC91] hover:shadow-xl"
              >
                Submit Your Research

                <ArrowUpRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center gap-3 border border-white/40 px-7 py-4 text-sm font-semibold text-white transition-all duration-300 hover:border-[#D1BC91] hover:bg-white/10"
              >
                Explore Journal

                <ArrowRight size={18} />
              </Link>

            </div>

            {/* JOURNAL FEATURES / STATISTICS */}

            <div className="mt-10 flex flex-wrap items-center gap-8 border-t border-white/20 pt-8">

              <div>
                <h3 className="font-serif text-3xl text-[#D1BC91]">
                  Global
                </h3>

                <p className="mt-1 text-xs uppercase tracking-widest text-white/60">
                  Research Community
                </p>
              </div>

              <div className="h-12 w-px bg-white/20" />

              <div>
                <h3 className="font-serif text-3xl text-[#D1BC91]">
                  Multi
                </h3>

                <p className="mt-1 text-xs uppercase tracking-widest text-white/60">
                  Disciplinary Scope
                </p>
              </div>

              <div className="h-12 w-px bg-white/20" />

              <div>
                <h3 className="font-serif text-3xl text-[#D1BC91]">
                  Open
                </h3>

                <p className="mt-1 text-xs uppercase tracking-widest text-white/60">
                  Knowledge Sharing
                </p>
              </div>

            </div>

          </div>

          {/* RIGHT SIDE - MARQUEE + JOURNAL COVER */}

          <div className="relative mx-auto w-full max-w-md">

            <div className="mb-3 flex items-center justify-center gap-2">
              <Sparkles size={16} className="text-[#B89B64]" />
              <span className="text-xs font-bold uppercase tracking-[3px] text-[#24574A]">
                Discover IMRJ
              </span>
              <Sparkles size={16} className="text-[#B89B64]" />
            </div>

            {/* ANIMATED MARQUEE ABOVE JOURNAL COVER */}

            <div className="mb-7 flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D1BC91]/40 bg-white/10 text-[#D1BC91]">
                <Sparkles size={18} />
              </div>

              <div
                className="imrj-message-window flex-1"
                aria-label={marqueeMessages.join(", ")}
              >
                {marqueeMessages.map((message, index) => (
                  <span
                    key={message}
                    className="imrj-message"
                    style={{
                      animationDelay: `${index * 4}s`,
                    }}
                  >
                    {message}
                  </span>
                ))}
              </div>

            </div>

            {/* JOURNAL COVER */}

            <div
              className="relative imrj-journal-float"
              style={{ perspective: "1200px" }}
              onPointerMove={(event) => {
                if (event.pointerType !== "mouse") return;
                const bounds = event.currentTarget.getBoundingClientRect();
                const x = (event.clientX - bounds.left) / bounds.width - 0.5;
                const y = (event.clientY - bounds.top) / bounds.height - 0.5;
                setCoverTilt({ x: x * 8, y: y * -8 });
              }}
              onPointerLeave={() => setCoverTilt({ x: 0, y: 0 })}
            >

              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-[#D1BC91]/30" />

              <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-[#B89B64]/10 blur-3xl" />

              <div
                className="relative border border-[#D1BC91]/40 bg-[#FAF9F6] p-3 shadow-2xl"
                style={{
                  transform: `rotateX(${coverTilt.y}deg) rotateY(${coverTilt.x}deg) rotateZ(-2deg)`,
                  transition: coverTilt.x || coverTilt.y
                    ? "transform 120ms ease-out"
                    : "transform 500ms ease-out",
                  transformStyle: "preserve-3d",
                }}
              >

                <div className="flex min-h-[480px] flex-col border border-[#B89B64]/50 p-7 sm:p-9">

                  <div className="flex items-center justify-between border-b border-[#D8D0C0] pb-5">

                    <div className="flex items-center gap-2">
                      <BookOpen size={23} className="text-[#173D35]" />

                      <span className="text-xs font-bold tracking-widest text-[#173D35]">
                        IMRJ
                      </span>
                    </div>

                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#777D76]">
                      Research Journal
                    </span>

                  </div>

                  <div className="flex flex-1 flex-col justify-center py-10">

                    <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#B89B64]">
                      International Publication
                    </p>

                    <h2 className="font-serif text-5xl leading-tight text-[#173D35]">
                      Research.
                      <br />

                      Discover.
                      <br />

                      <span className="text-[#B89B64]">
                        Transform.
                      </span>
                    </h2>

                    <div className="my-7 h-[2px] w-20 bg-[#B89B64]" />

                    <p className="max-w-xs text-sm leading-7 text-[#777D76]">
                      An academic platform for multidisciplinary knowledge,
                      innovation, and scholarly excellence.
                    </p>

                  </div>

                  <div className="border-t border-[#D8D0C0] pt-5">

                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#173D35]">
                      International Multidisciplinary
                    </p>

                    <p className="mt-2 text-xs uppercase tracking-widest text-[#777D76]">
                      Research Journal
                    </p>

                  </div>

                </div>

              </div>

              {/* ACADEMIC EXCELLENCE BADGE */}

              <div className="absolute -bottom-5 -right-4 flex items-center gap-3 bg-white px-5 py-4 shadow-xl sm:-right-8">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#173D35] text-[#D1BC91]">
                  <BookMarked size={20} />
                </div>

                <div>
                  <p className="text-sm font-bold text-[#173D35]">
                    Academic Excellence
                  </p>

                  <p className="text-xs text-[#777D76]">
                    Knowledge Without Boundaries
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#B89B64] to-transparent" />

      </section>

      {/* =====================================================
          02. ABOUT THE JOURNAL
      ===================================================== */}

      <section className="relative px-6 py-24 md:px-10 lg:py-32">

        <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

          <div className="animate-fade-up">

            <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-[#B89B64]">
              About The Journal
            </p>

            <h2 className="max-w-xl font-serif text-4xl leading-tight text-[#173D35] sm:text-5xl">
              Where Ideas Meet

              <span className="text-[#B89B64]">
                {" "}Knowledge.
              </span>
            </h2>

            <div className="my-8 h-[2px] w-20 bg-[#B89B64]" />

            <p className="text-base leading-8 text-[#777D76]">
              The International Multidisciplinary Research Journal provides
              a platform for researchers, academicians, students, and
              professionals to share their research contributions across
              diverse academic disciplines.
            </p>

            <p className="mt-5 text-base leading-8 text-[#777D76]">
              We aim to encourage research culture, support knowledge
              exchange, and create opportunities for meaningful academic
              collaboration.
            </p>

            <Link
              to="/about"
              className="group mt-9 inline-flex items-center gap-3 border-b border-[#B89B64] pb-2 text-sm font-semibold text-[#173D35] transition-all hover:gap-5"
            >
              Learn More About Us

              <ArrowRight size={18} />
            </Link>

          </div>

          <div className="group relative">

            <div className="absolute -left-5 -top-5 h-full w-full border border-[#B89B64]/50 transition-transform duration-500 group-hover:-translate-x-2 group-hover:-translate-y-2" />

            <div
              className="relative h-[420px] overflow-hidden bg-cover bg-center shadow-xl"
              role="img"
              aria-label="Academic books and research materials"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=85')",
              }}
            >

              <div className="absolute inset-0 bg-gradient-to-t from-[#173D35]/80 via-transparent to-transparent" />

              <div className="absolute bottom-8 left-8 text-white">

                <p className="text-xs uppercase tracking-[0.25em] text-[#D1BC91]">
                  Knowledge Is Power
                </p>

                <h3 className="mt-3 font-serif text-3xl">
                  Inspiring Research.
                  <br />
                  Shaping Tomorrow.
                </h3>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          03. OUR COMMITMENT / HIGHLIGHTS
      ===================================================== */}

      <section className="border-y border-[#E8E3D8] bg-[#F2F0E9] px-6 py-20 md:px-10">

        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">

            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#B89B64]">
              Our Commitment
            </p>

            <h2 className="font-serif text-4xl text-[#173D35] sm:text-5xl">
              Built Around Knowledge
            </h2>

          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

            {highlights.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="group border-b border-[#D8D0C0] px-5 py-7 transition-all duration-500 hover:-translate-y-2 hover:border-[#B89B64] hover:bg-white hover:shadow-lg"
                  style={{
                    animation: `fadeUp 0.7s ease-out ${index * 0.15}s both`,
                  }}
                >

                  <div className="mb-6 flex h-14 w-14 items-center justify-center bg-[#173D35] text-[#D1BC91] transition-all duration-500 group-hover:rotate-6 group-hover:bg-[#B89B64] group-hover:text-[#173D35]">
                    <Icon size={25} />
                  </div>

                  <h3 className="font-serif text-xl text-[#173D35]">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#777D76]">
                    {item.description}
                  </p>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* =====================================================
          04. JOURNAL AT A GLANCE & PUBLISHING JOURNEY
      ===================================================== */}

      <section className="relative overflow-hidden bg-[#FAF9F6]">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >

          <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#173D35]/[0.025] blur-3xl" />

          <div className="absolute -right-32 top-[40%] h-96 w-96 rounded-full bg-[#B89B64]/[0.06] blur-3xl" />

          <div className="absolute right-[10%] top-20 h-24 w-24 rotate-45 border border-[#B89B64]/15" />

          <div className="absolute bottom-20 left-[8%] h-16 w-16 rounded-full border border-[#173D35]/10" />

        </div>

        {/* JOURNAL AT A GLANCE */}

        <div className="relative z-10 border-b border-[#E8E3D8] px-6 py-24 md:px-10 lg:py-28">

          <div className="mx-auto max-w-7xl">

            <div className="mx-auto mb-16 max-w-2xl text-center">

              <div className="mb-5 flex items-center justify-center gap-3">

                <span className="h-px w-10 bg-[#B89B64]" />

                <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#B89B64]">
                  The IMRJ Perspective
                </p>

                <span className="h-px w-10 bg-[#B89B64]" />

              </div>

              <h2 className="font-serif text-4xl leading-tight text-[#173D35] sm:text-5xl">
                Journal at a Glance
              </h2>

              <p className="mt-6 text-base leading-8 text-[#777D76]">
                Discover the principles that shape our academic
                platform and support the exchange of multidisciplinary
                research and knowledge.
              </p>

            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

              {journalStats.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="group relative overflow-hidden border border-[#E8E3D8] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#B89B64]/70 hover:shadow-xl"
                    style={{
                      animation: `fadeUp 0.7s ease-out ${index * 0.12}s both`,
                    }}
                  >

                    <div className="absolute left-0 top-0 h-[3px] w-0 bg-[#B89B64] transition-all duration-500 group-hover:w-full" />

                    <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#F2F0E9] text-[#173D35] transition-all duration-500 group-hover:bg-[#173D35] group-hover:text-[#D1BC91]">
                      <Icon size={25} strokeWidth={1.6} />
                    </div>

                    <h3 className="font-serif text-2xl text-[#173D35]">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.17em] text-[#B89B64]">
                      {item.subtitle}
                    </p>

                    <p className="mt-5 text-sm leading-7 text-[#777D76]">
                      {item.description}
                    </p>

                  </div>
                );
              })}

            </div>

          </div>

        </div>

        {/* IMRJ PUBLISHING JOURNEY */}

        <div className="relative z-10 px-6 py-24 md:px-10 lg:py-32">

          <div className="mx-auto max-w-7xl">

            <div className="mb-16 grid items-end gap-8 lg:grid-cols-2">

              <div>

                <div className="mb-5 flex items-center gap-3">

                  <span className="h-px w-10 bg-[#B89B64]" />

                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#B89B64]">
                    From Idea to Publication
                  </p>

                </div>

                <h2 className="max-w-xl font-serif text-4xl leading-tight text-[#173D35] sm:text-5xl">
                  The IMRJ

                  <span className="text-[#B89B64]">
                    {" "}Publishing Journey.
                  </span>
                </h2>

              </div>

              <div>
                <p className="max-w-xl text-base leading-8 text-[#777D76] lg:ml-auto">
                  Every research contribution follows an editorial
                  journey designed to support scholarly evaluation,
                  academic integrity, and the dissemination of knowledge.
                </p>
              </div>

            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

              {publishingJourney.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.number}
                    className="group relative flex flex-col overflow-hidden border border-[#E8E3D8] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#B89B64] hover:shadow-xl"
                    style={{
                      animation: `fadeUp 0.7s ease-out ${index * 0.15}s both`,
                    }}
                  >

                    <div className="mb-10 flex items-center justify-between">

                      <span className="font-serif text-5xl text-[#E8E3D8] transition-colors duration-500 group-hover:text-[#B89B64]">
                        {item.number}
                      </span>

                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#173D35] text-[#D1BC91] transition-all duration-500 group-hover:rotate-6 group-hover:bg-[#B89B64] group-hover:text-[#173D35]">
                        <Icon size={22} strokeWidth={1.7} />
                      </div>

                    </div>

                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B89B64]">
                      {item.category}
                    </p>

                    <h3 className="mt-4 font-serif text-2xl leading-snug text-[#173D35]">
                      {item.title}
                    </h3>

                    <div className="mt-5 inline-flex w-fit items-center gap-2 bg-[#F2F0E9] px-3 py-2">

                      <span className="h-1.5 w-1.5 rounded-full bg-[#B89B64]" />

                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#173D35]">
                        {item.highlight}
                      </span>

                    </div>

                    <p className="mt-6 flex-1 text-sm leading-7 text-[#777D76]">
                      {item.description}
                    </p>

                    <div className="mt-8 h-px w-full bg-[#E8E3D8] transition-all duration-500 group-hover:bg-[#B89B64]" />

                  </div>
                );
              })}

            </div>

            {/* AUTHOR INFORMATION CTA */}

            <div className="relative mt-20 overflow-hidden bg-[#173D35] px-8 py-12 md:px-12 md:py-14">

              <div className="absolute -right-20 -top-28 h-64 w-64 rounded-full border border-white/10" />

              <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-[#D1BC91]/15" />

              <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1fr_auto]">

                <div>

                  <div className="mb-5 flex items-center gap-3">

                    <span className="h-px w-8 bg-[#D1BC91]" />

                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D1BC91]">
                      For Researchers & Authors
                    </p>

                  </div>

                  <h3 className="max-w-2xl font-serif text-3xl leading-tight text-white sm:text-4xl">
                    Your Research Deserves

                    <span className="text-[#D1BC91]">
                      {" "}a Wider Audience.
                    </span>
                  </h3>

                  <p className="mt-5 max-w-2xl text-sm leading-8 text-white/65">
                    Explore our submission requirements, understand
                    the publication process, and take the next step
                    towards sharing your academic contribution.
                  </p>

                </div>

                <div className="relative flex flex-col gap-4 sm:flex-row lg:flex-col">

                  <Link
                    to="/author-guidelines"
                    className="group inline-flex items-center justify-center gap-3 border border-white/30 px-7 py-4 text-sm font-semibold text-white transition-all duration-300 hover:border-[#D1BC91] hover:bg-white/10"
                  >
                    Author Guidelines

                    <ArrowUpRight
                      size={17}
                      className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </Link>

                  <Link
                    to="/submit-manuscript"
                    className="group inline-flex items-center justify-center gap-3 bg-[#B89B64] px-7 py-4 text-sm font-bold text-[#173D35] transition-all duration-300 hover:-translate-y-1 hover:bg-[#D1BC91] hover:shadow-lg"
                  >
                    Submit Manuscript

                    <ArrowUpRight
                      size={17}
                      className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </Link>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          05. RESEARCH AREAS
      ===================================================== */}

      <section className="relative overflow-hidden px-6 py-24 md:px-10 lg:py-32">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >

          <div className="imrj-orb imrj-orb-green imrj-float-slow -left-16 top-[10%] h-52 w-52" />

          <div className="imrj-orb imrj-orb-gold imrj-float-medium right-[5%] top-[35%] h-44 w-44" />

          <div className="imrj-particle left-[20%] top-[20%]" />

          <div
            className="imrj-particle right-[25%] top-[15%]"
            style={{ animationDelay: "2s" }}
          />

          <div
            className="imrj-particle left-[55%] bottom-[15%]"
            style={{ animationDelay: "3s" }}
          />

          <div className="imrj-float-fast absolute right-[12%] bottom-[10%] h-28 w-28 rounded-full border border-[#B89B64]/20" />

        </div>

        <div className="relative z-10 mx-auto max-w-7xl">

          <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>

              <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-[#B89B64]">
                Explore Our Disciplines
              </p>

              <h2 className="font-serif text-4xl text-[#173D35] sm:text-5xl">
                Research Areas
              </h2>

              <p className="mt-5 max-w-xl text-base leading-8 text-[#777D76]">
                Explore a diverse range of research fields and contribute
                your knowledge to a growing academic community.
              </p>

            </div>

            <Link
              to="/about"
              className="group inline-flex items-center gap-3 text-sm font-semibold text-[#173D35] transition-all hover:gap-5"
            >
              Explore More

              <ArrowUpRight size={19} />
            </Link>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {researchAreas.map((area, index) => {
              const Icon = area.icon;

              return (
                <div
                  key={area.title}
                  className="group relative overflow-hidden border border-[#E8E3D8] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#B89B64] hover:shadow-xl"
                  style={{
                    animation: `fadeUp 0.7s ease-out ${index * 0.12}s both`,
                  }}
                >

                  <span className="absolute -right-2 -top-5 font-serif text-8xl text-[#F2F0E9] transition-colors duration-500 group-hover:text-[#B89B64]/15">
                    {area.number}
                  </span>

                  <div className="relative">

                    <div className="mb-8 flex h-14 w-14 items-center justify-center bg-[#F2F0E9] text-[#173D35] transition-all duration-500 group-hover:rotate-6 group-hover:bg-[#173D35] group-hover:text-[#D1BC91]">
                      <Icon size={26} />
                    </div>

                    <h3 className="font-serif text-2xl text-[#173D35]">
                      {area.title}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-[#777D76]">
                      {area.description}
                    </p>

                    <div className="mt-7 flex items-center justify-between border-t border-[#E8E3D8] pt-5">

                      <span className="text-xs font-semibold uppercase tracking-widest text-[#B89B64]">
                        Research Field
                      </span>

                    </div>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* =====================================================
          06. RESEARCH PHILOSOPHY
      ===================================================== */}

      <section className="relative overflow-hidden bg-[#173D35] px-6 py-28 md:px-10">

        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=2000&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#102D26]/95 to-[#173D35]/85" />

        <div className="relative z-10 mx-auto max-w-5xl text-center">

          <Quote
            size={48}
            className="mx-auto mb-8 text-[#B89B64]"
          />

          <p className="mb-6 text-xs font-bold uppercase tracking-[0.3em] text-[#D1BC91]">
            Our Research Philosophy
          </p>

          <h2 className="font-serif text-3xl leading-relaxed text-white sm:text-4xl lg:text-5xl">
            "Research is not just about discovering answers,

            <span className="text-[#D1BC91]">
              {" "}it is about creating new possibilities."
            </span>
          </h2>

          <div className="mx-auto mt-10 h-[2px] w-20 bg-[#B89B64]" />

          <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-white/65">
            We believe that every meaningful idea has the potential to
            inspire innovation, create impact, and shape a better future.
          </p>

        </div>

      </section>

      {/* =====================================================
          07. CURRENT ISSUE - DYNAMIC LATEST PUBLICATION
      ===================================================== */}

      <section className="bg-[#F2F0E9] px-6 py-24 md:px-10 lg:py-32">

        <div className="mx-auto max-w-7xl">

          {/* HEADING */}

          <div className="mb-16 text-center">

            <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-[#B89B64]">
              Latest Publication
            </p>

            <h2 className="font-serif text-4xl text-[#173D35] sm:text-5xl">
              Current Issue
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[#777D76]">
              Discover the latest research contribution published
              in the International Multidisciplinary Research Journal.
            </p>

          </div>

          {/* LOADING STATE */}

          {loadingIssue && (
            <div className="flex flex-col items-center justify-center py-24">

              <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#D8D0C0] border-t-[#173D35]" />

              <p className="mt-6 text-sm font-medium text-[#777D76]">
                Loading latest publication...
              </p>

            </div>
          )}

          {/* ERROR STATE */}

          {!loadingIssue && issueError && (
            <div className="mx-auto max-w-2xl border border-red-200 bg-white px-8 py-12 text-center shadow-sm">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                <FileText size={25} />
              </div>

              <h3 className="mt-5 font-serif text-2xl text-[#173D35]">
                Publication Unavailable
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#777D76]">
                {issueError}
              </p>

              <button
                onClick={() => window.location.reload()}
                className="mt-7 inline-flex items-center gap-2 bg-[#173D35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#24574A]"
              >
                Try Again

                <ArrowRight size={17} />
              </button>

            </div>
          )}

          {/* NO PUBLICATION STATE */}

          {!loadingIssue && !issueError && !latestPaper && (
            <div className="mx-auto max-w-2xl border border-[#E8E3D8] bg-white px-8 py-16 text-center shadow-sm">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F2F0E9] text-[#173D35]">
                <BookOpen size={30} />
              </div>

              <h3 className="mt-6 font-serif text-2xl text-[#173D35]">
                No Publications Yet
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#777D76]">
                Our latest research publication will appear here
                once a manuscript has been accepted and published.
              </p>

              <Link
                to="/submit-manuscript"
                className="mt-7 inline-flex items-center gap-3 bg-[#173D35] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#24574A]"
              >
                Submit Your Research

                <ArrowUpRight size={18} />
              </Link>

            </div>
          )}

          {/* LATEST PUBLICATION */}

          {!loadingIssue && !issueError && latestPaper && (
            <div className="grid items-center gap-14 lg:grid-cols-2">

              {/* PUBLICATION COVER */}

              <div className="mx-auto w-full max-w-sm animate-float">

                <div className="relative bg-[#173D35] p-5 shadow-2xl">

                  <div className="flex min-h-[430px] flex-col border border-[#D1BC91]/50 p-8">

                    <div className="flex items-center justify-between border-b border-white/20 pb-5">

                      <BookOpen
                        className="text-[#D1BC91]"
                        size={25}
                      />

                      <span className="text-xs uppercase tracking-widest text-white/60">
                        IMRJ
                      </span>

                    </div>

                    <div className="flex flex-1 flex-col justify-center">

                      <p className="mb-5 text-xs uppercase tracking-[0.25em] text-[#D1BC91]">
                        Latest Publication
                      </p>

                      <h3 className="break-words font-serif text-4xl leading-tight text-white">
                        {latestPaper.publishedAt
                          ? new Date(latestPaper.publishedAt).toLocaleDateString(
                              "en-IN",
                              {
                                month: "long",
                                year: "numeric",
                              }
                            )
                          : "Research Journal"}
                      </h3>

                      <div className="my-7 h-[2px] w-16 bg-[#B89B64]" />

                      <p className="line-clamp-4 text-sm leading-7 text-white/65">
                        {latestPaper.title || "Latest Research Publication"}
                      </p>

                    </div>

                    <div className="border-t border-white/20 pt-5">

                      <p className="text-xs uppercase tracking-widest text-[#D1BC91]">
                        Ideas · Innovation · Impact
                      </p>

                    </div>

                  </div>

                </div>

              </div>

              {/* PUBLICATION DETAILS */}

              <div>

                <span className="inline-flex items-center gap-2 bg-[#173D35] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-[#D1BC91]">

                  <span className="h-2 w-2 rounded-full bg-[#D1BC91]" />

                  Latest Published Research

                </span>

                <h3 className="mt-7 break-words font-serif text-3xl leading-tight text-[#173D35] sm:text-4xl">
                  {latestPaper.title || "Untitled Research Paper"}
                </h3>

                {/* PUBLICATION INFORMATION */}

                <div className="mt-6 flex flex-wrap gap-3">

                  {latestPaper.category && (
                    <span className="bg-white px-4 py-2 text-xs font-semibold text-[#173D35]">
                      {latestPaper.category}
                    </span>
                  )}

                  <span className="bg-white px-4 py-2 text-xs font-semibold text-[#173D35]">
                    {formatPublicationDate(latestPaper.publishedAt)}
                  </span>

                </div>

                {/* AUTHOR */}

                <div className="mt-7">

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B89B64]">
                    Published By
                  </p>

                  <p className="mt-2 text-base font-semibold text-[#173D35]">
                    {latestPaper.authorName ||
                      latestPaper.authors ||
                      latestPaper.author ||
                      "Author information unavailable"}
                  </p>

                </div>

                {/* ABSTRACT */}

                <div className="mt-7">

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B89B64]">
                    Research Abstract
                  </p>

                  <p className="mt-3 whitespace-pre-line text-sm leading-8 text-[#777D76]">
                    {latestPaper.abstract
                      ? latestPaper.abstract.length > 450
                        ? `${latestPaper.abstract.slice(0, 450).trim()}...`
                        : latestPaper.abstract
                      : "The abstract for this publication is not available."}
                  </p>

                </div>

                {/* BUTTONS */}

                <div className="mt-10 flex flex-wrap gap-4">

                  <Link
                    to="/current-issue"
                    className="group inline-flex items-center gap-3 bg-[#173D35] px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#24574A] hover:shadow-lg"
                  >
                    View Current Issue

                    <ArrowUpRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </Link>

                  <Link
                    to="/archives"
                    className="inline-flex items-center gap-3 border border-[#173D35]/30 px-7 py-4 text-sm font-semibold text-[#173D35] transition-all duration-300 hover:border-[#B89B64] hover:bg-white"
                  >
                    Explore Archives

                    <ArrowRight size={18} />
                  </Link>

                </div>

              </div>

            </div>
          )}

        </div>

      </section>

      {/* =====================================================
          08. FINAL CALL TO ACTION
      ===================================================== */}

      <section className="relative overflow-hidden bg-[#173D35] px-6 py-24 md:px-10">

        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />

        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full border border-white/10" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >

          <div className="imrj-orb imrj-orb-green imrj-float-slow left-[10%] top-[15%] h-44 w-44" />

          <div className="imrj-orb imrj-orb-gold imrj-float-medium right-[12%] bottom-[10%] h-40 w-40" />

          <div className="imrj-particle left-[25%] top-[25%]" />

          <div
            className="imrj-particle right-[30%] top-[20%]"
            style={{ animationDelay: "2s" }}
          />

          <div
            className="imrj-particle right-[15%] top-[65%]"
            style={{ animationDelay: "1s" }}
          />

          <div className="imrj-float-fast absolute left-[8%] bottom-[15%] h-28 w-28 rounded-full border border-[#D1BC91]/20" />

        </div>

        {/* CTA CONTENT */}

        <div className="relative z-10 mx-auto max-w-5xl text-center">

          <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-[#D1BC91]">
            Share Your Knowledge
          </p>

          <h2 className="font-serif text-4xl leading-tight text-white sm:text-5xl lg:text-6xl">
            Have Research to

            <span className="text-[#D1BC91]">
              {" "}Publish?
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-white/65">
            Be a part of our academic community. Share your research,
            contribute new ideas, and inspire the next generation of
            knowledge and innovation.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">

            <Link
              to="/submit-manuscript"
              className="group inline-flex items-center gap-3 bg-[#B89B64] px-8 py-4 text-sm font-bold text-[#173D35] transition-all duration-300 hover:-translate-y-1 hover:bg-[#D1BC91] hover:shadow-xl"
            >
              Submit Your Manuscript

              <ArrowUpRight
                size={18}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-3 border border-white/40 px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:border-[#D1BC91] hover:bg-white/10"
            >
              Contact Us

              <ArrowRight size={18} />
            </Link>

          </div>

        </div>

      </section>

    </main>
  );
};

export default Home;
