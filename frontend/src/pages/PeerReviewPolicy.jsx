import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Eye,
  FileSearch,
  ShieldCheck,
  Users,
  CheckCircle2,
  Clock,
  RefreshCw,
  Scale,
  LockKeyhole,
  MessageSquareText,
} from "lucide-react";

const reviewSteps = [
  {
    number: "01",
    icon: FileSearch,
    title: "Initial Editorial Screening",
    description:
      "Every submitted manuscript undergoes an initial editorial assessment to evaluate its relevance to the journal's scope, originality, completeness, formatting, and compliance with submission guidelines.",
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Plagiarism and Originality Check",
    description:
      "Submitted manuscripts are examined for originality and potential plagiarism. Manuscripts containing significant plagiarism, duplicate publication, or other ethical concerns may be rejected.",
  },
  {
    number: "03",
    icon: Users,
    title: "Reviewer Assignment",
    description:
      "Manuscripts passing the initial screening are assigned to qualified reviewers with relevant subject expertise. Reviewers are selected based on their academic knowledge and research experience.",
  },
  {
    number: "04",
    icon: Eye,
    title: "Double-Blind Review",
    description:
      "The manuscript is evaluated through a double-blind peer-review process. Authors' identities are concealed from reviewers, and reviewers' identities are concealed from authors.",
  },
  {
    number: "05",
    icon: ClipboardCheck,
    title: "Editorial Evaluation",
    description:
      "Reviewers assess the manuscript's originality, research methodology, relevance, clarity, quality of analysis, academic contribution, and presentation.",
  },
  {
    number: "06",
    icon: RefreshCw,
    title: "Revision and Final Decision",
    description:
      "Based on reviewer comments, authors may be asked to revise their manuscripts. The editorial team evaluates the revised submission before making the final publication decision.",
  },
];

const reviewCriteria = [
  "Originality and contribution to existing knowledge",
  "Relevance to the journal's aims and scope",
  "Research methodology and technical accuracy",
  "Quality of analysis and interpretation",
  "Clarity, organization, and academic presentation",
  "Appropriate use of references and citations",
  "Ethical compliance and research integrity",
];

const decisions = [
  {
    title: "Accept",
    description:
      "The manuscript meets the journal's quality and publication requirements and is accepted for publication.",
    color: "text-green-700",
    bg: "bg-green-50",
  },
  {
    title: "Minor Revision",
    description:
      "The manuscript requires limited corrections or improvements before it can be considered for acceptance.",
    color: "text-blue-700",
    bg: "bg-blue-50",
  },
  {
    title: "Major Revision",
    description:
      "Substantial improvements are required. The revised manuscript may undergo further evaluation.",
    color: "text-amber-700",
    bg: "bg-amber-50",
  },
  {
    title: "Reject",
    description:
      "The manuscript does not meet the journal's academic, methodological, or publication standards.",
    color: "text-red-700",
    bg: "bg-red-50",
  },
];

const principles = [
  {
    icon: LockKeyhole,
    title: "Confidentiality",
    description:
      "Manuscripts and reviewer reports are treated as confidential documents throughout the review process.",
  },
  {
    icon: Scale,
    title: "Fair Evaluation",
    description:
      "Editorial decisions are based on academic quality, originality, relevance, and research integrity without discrimination.",
  },
  {
    icon: ShieldCheck,
    title: "Conflict of Interest",
    description:
      "Reviewers and editors must disclose potential conflicts of interest and withdraw from evaluations where impartiality may be compromised.",
  },
  {
    icon: MessageSquareText,
    title: "Constructive Feedback",
    description:
      "Reviewers are expected to provide objective, professional, and constructive comments to help authors improve their research.",
  },
];

export default function PeerReviewPolicy() {
  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#252B29]">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#173D35] px-6 py-20 md:py-28">

        <div className="absolute -top-24 -right-20 h-72 w-72 rounded-full bg-[#D1BC91]/10 blur-3xl" />

        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">

          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 text-sm text-[#D1BC91] transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D1BC91]/30 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[2px] text-[#D1BC91]">
            <BookOpen size={15} />
            Editorial Policies
          </div>

          <h1 className="mb-6 max-w-4xl font-serif text-4xl leading-tight text-white md:text-6xl">
            Peer Review Policy
          </h1>

          <p className="max-w-3xl text-base leading-8 text-gray-200 md:text-lg">
            The International Multidisciplinary Research Journal
            (IMRJ) follows a structured peer-review process to
            evaluate the quality, originality, academic relevance,
            and integrity of submitted research.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">

            <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white">
              <ShieldCheck size={18} className="text-[#D1BC91]" />
              Academic Integrity
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white">
              <Users size={18} className="text-[#D1BC91]" />
              Expert Evaluation
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white">
              <Scale size={18} className="text-[#D1BC91]" />
              Fair Assessment
            </div>

          </div>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="grid gap-12 md:grid-cols-2 md:items-center">

          <div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Our Review Philosophy
            </p>

            <h2 className="mb-6 font-serif text-3xl leading-tight text-[#173D35] md:text-4xl">
              Maintaining Quality Through Scholarly Evaluation
            </h2>

            <p className="mb-5 leading-8 text-gray-600">
              IMRJ considers peer review an essential part of
              responsible scholarly publishing. Every manuscript
              is evaluated to ensure that published research
              demonstrates academic value, methodological
              soundness, originality, and relevance.
            </p>

            <p className="leading-8 text-gray-600">
              The review process aims to support authors through
              constructive feedback while maintaining transparency,
              confidentiality, fairness, and academic integrity
              throughout the publication process.
            </p>

          </div>

          <div className="rounded-2xl border border-[#D1BC91]/30 bg-white p-8 shadow-sm md:p-10">

            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-[#173D35]">
              <ShieldCheck size={30} className="text-[#D1BC91]" />
            </div>

            <h3 className="mb-4 font-serif text-2xl text-[#173D35]">
              Double-Blind Peer Review
            </h3>

            <p className="leading-8 text-gray-600">
              Under a double-blind review system, reviewers do
              not receive the authors' identifying information,
              and authors are not informed of the reviewers'
              identities. This approach is intended to support
              impartial academic evaluation.
            </p>

          </div>

        </div>
      </section>

      {/* REVIEW PROCESS */}
      <section className="bg-white px-6 py-16 md:py-20">

        <div className="mx-auto max-w-6xl">

          <div className="mb-12 text-center">

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Editorial Workflow
            </p>

            <h2 className="font-serif text-3xl text-[#173D35] md:text-4xl">
              Peer Review Process
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-600">
              Each manuscript proceeds through a structured
              evaluation process before a final editorial decision.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {reviewSteps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="group rounded-2xl border border-gray-200 bg-[#FAF9F6] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#B89B64] hover:shadow-lg"
                >

                  <div className="mb-6 flex items-center justify-between">

                    <span className="font-serif text-3xl text-[#D1BC91]">
                      {step.number}
                    </span>

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#173D35]/10 transition group-hover:bg-[#173D35]">
                      <Icon
                        size={23}
                        className="text-[#173D35] transition group-hover:text-white"
                      />
                    </div>

                  </div>

                  <h3 className="mb-3 font-serif text-xl text-[#173D35]">
                    {step.title}
                  </h3>

                  <p className="text-sm leading-7 text-gray-600">
                    {step.description}
                  </p>

                </div>
              );
            })}

          </div>

        </div>
      </section>

      {/* REVIEW CRITERIA */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="grid gap-12 md:grid-cols-2">

          <div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Evaluation Standards
            </p>

            <h2 className="mb-5 font-serif text-3xl text-[#173D35] md:text-4xl">
              Manuscript Evaluation Criteria
            </h2>

            <p className="leading-8 text-gray-600">
              Reviewers assess submitted manuscripts using
              academic and ethical standards relevant to
              multidisciplinary scholarly research.
            </p>

          </div>

          <div className="space-y-4">

            {reviewCriteria.map((criteria, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4"
              >

                <CheckCircle2
                  size={20}
                  className="mt-1 shrink-0 text-[#24574A]"
                />

                <p className="text-sm leading-7 text-gray-700">
                  {criteria}
                </p>

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* EDITORIAL DECISIONS */}
      <section className="bg-white px-6 py-16 md:py-20">

        <div className="mx-auto max-w-6xl">

          <div className="mb-12 text-center">

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Publication Decisions
            </p>

            <h2 className="font-serif text-3xl text-[#173D35] md:text-4xl">
              Editorial Decision Categories
            </h2>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {decisions.map((decision) => (
              <div
                key={decision.title}
                className="rounded-xl border border-gray-200 bg-[#FAF9F6] p-6"
              >

                <span
                  className={`mb-5 inline-block rounded-full px-4 py-2 text-sm font-semibold ${decision.bg} ${decision.color}`}
                >
                  {decision.title}
                </span>

                <p className="text-sm leading-7 text-gray-600">
                  {decision.description}
                </p>

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* REVIEW PRINCIPLES */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="mb-12 text-center">

          <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
            Ethical Standards
          </p>

          <h2 className="font-serif text-3xl text-[#173D35] md:text-4xl">
            Principles of Peer Review
          </h2>

        </div>

        <div className="grid gap-6 md:grid-cols-2">

          {principles.map((principle, index) => {
            const Icon = principle.icon;

            return (
              <div
                key={index}
                className="flex gap-5 rounded-xl border border-gray-200 bg-white p-7 transition hover:shadow-md"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#173D35]/10">
                  <Icon size={23} className="text-[#173D35]" />
                </div>

                <div>

                  <h3 className="mb-2 font-serif text-xl text-[#173D35]">
                    {principle.title}
                  </h3>

                  <p className="text-sm leading-7 text-gray-600">
                    {principle.description}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

      </section>

      {/* TIMELINE NOTE */}
      <section className="bg-[#173D35] px-6 py-16">

        <div className="mx-auto max-w-4xl text-center">

          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
            <Clock size={28} className="text-[#D1BC91]" />
          </div>

          <h2 className="mb-5 font-serif text-3xl text-white md:text-4xl">
            Review Duration
          </h2>

          <p className="leading-8 text-gray-200">
            The time required to complete the review process may
            vary depending on the manuscript's subject area,
            reviewer availability, and the extent of revisions
            required. Authors will be informed of editorial
            decisions and any additional requirements through
            the journal's official communication channels.
          </p>

        </div>

      </section>

      {/* FINAL CTA */}
      <section className="px-6 py-16 md:py-20">

        <div className="mx-auto max-w-5xl rounded-2xl border border-[#D1BC91]/40 bg-white p-8 text-center shadow-sm md:p-12">

          <h2 className="mb-5 font-serif text-3xl text-[#173D35] md:text-4xl">
            Contribute to Scholarly Research
          </h2>

          <p className="mx-auto mb-8 max-w-2xl leading-8 text-gray-600">
            IMRJ welcomes original research contributions
            across multidisciplinary academic fields.
            Authors are encouraged to review the submission
            guidelines before submitting their manuscripts.
          </p>

          <Link
            to="/submit-manuscript"
            className="inline-flex items-center gap-3 rounded-lg bg-[#173D35] px-7 py-4 font-semibold text-white transition hover:bg-[#24574A]"
          >
            Submit Your Manuscript
            <ArrowRight size={19} />
          </Link>

        </div>

      </section>

    </main>
  );
}