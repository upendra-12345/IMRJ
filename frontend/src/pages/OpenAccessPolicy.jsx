import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Globe,
  Download,
  ShieldCheck,
  Unlock,
  Users,
  Copyright,
  FileText,
  CheckCircle2,
  Scale,
} from "lucide-react";

const accessBenefits = [
  {
    icon: Globe,
    title: "Global Accessibility",
    description:
      "Research published in IMRJ is made accessible to readers worldwide through the journal's online platform.",
  },
  {
    icon: Unlock,
    title: "Free Access",
    description:
      "Readers can access published research without requiring a subscription or payment, subject to the journal's stated policies.",
  },
  {
    icon: Download,
    title: "Reading and Downloading",
    description:
      "Readers can read and download available research articles through the journal website.",
  },
  {
    icon: Users,
    title: "Knowledge Sharing",
    description:
      "Open access supports the wider dissemination of scholarly knowledge among researchers, students, academics, and professionals.",
  },
];

const principles = [
  "Research articles are accessible online to readers without subscription barriers.",
  "Readers can access and download published articles through the journal website.",
  "Authors are responsible for ensuring that submitted work is original and properly referenced.",
  "Copyright and reuse permissions are governed by the applicable article licence.",
  "The journal aims to promote the responsible sharing and dissemination of academic research.",
];

export default function OpenAccessPolicy() {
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
            <Globe size={15} />
            Publishing Policies
          </div>

          <h1 className="mb-6 max-w-4xl font-serif text-4xl leading-tight text-white md:text-6xl">
            Open Access Policy
          </h1>

          <p className="max-w-3xl text-base leading-8 text-gray-200 md:text-lg">
            The International Multidisciplinary Research Journal
            (IMRJ) supports the dissemination of scholarly
            knowledge by providing online access to its published
            research for readers worldwide.
          </p>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="grid gap-12 md:grid-cols-2 md:items-center">

          <div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Our Commitment
            </p>

            <h2 className="mb-6 font-serif text-3xl leading-tight text-[#173D35] md:text-4xl">
              Making Research Accessible to Everyone
            </h2>

            <p className="mb-5 leading-8 text-gray-600">
              IMRJ follows an open-access publishing approach
              intended to make scholarly research available to
              readers, researchers, academic institutions, and
              professionals without subscription barriers.
            </p>

            <p className="leading-8 text-gray-600">
              The journal aims to encourage knowledge sharing,
              academic collaboration, and the wider dissemination
              of multidisciplinary research through its online
              publication platform.
            </p>

          </div>

          <div className="rounded-2xl border border-[#D1BC91]/30 bg-white p-8 shadow-sm md:p-10">

            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-[#173D35]">
              <Unlock size={30} className="text-[#D1BC91]" />
            </div>

            <h3 className="mb-4 font-serif text-2xl text-[#173D35]">
              Open Access Publishing
            </h3>

            <p className="leading-8 text-gray-600">
              Readers can access available published articles
              through the IMRJ website without requiring a
              subscription or individual payment.
            </p>

          </div>

        </div>

      </section>

      {/* ACCESS BENEFITS */}
      <section className="bg-white px-6 py-16 md:py-20">

        <div className="mx-auto max-w-6xl">

          <div className="mb-12 text-center">

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Reader Benefits
            </p>

            <h2 className="font-serif text-3xl text-[#173D35] md:text-4xl">
              Benefits of Open Access
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-600">
              Open access helps remove barriers to accessing
              academic knowledge and supports the global
              research community.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            {accessBenefits.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="group rounded-2xl border border-gray-200 bg-[#FAF9F6] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#B89B64] hover:shadow-lg"
                >

                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#173D35]/10 transition group-hover:bg-[#173D35]">

                    <Icon
                      size={24}
                      className="text-[#173D35] transition group-hover:text-white"
                    />

                  </div>

                  <h3 className="mb-3 font-serif text-xl text-[#173D35]">
                    {item.title}
                  </h3>

                  <p className="text-sm leading-7 text-gray-600">
                    {item.description}
                  </p>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* READER ACCESS RIGHTS */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="grid gap-12 md:grid-cols-2">

          <div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Reader Access
            </p>

            <h2 className="mb-5 font-serif text-3xl text-[#173D35] md:text-4xl">
              Access to Published Research
            </h2>

            <p className="leading-8 text-gray-600">
              IMRJ provides readers with access to published
              research through its website. Readers can explore
              journal issues, review article abstracts, and
              access available full-text publications.
            </p>

          </div>

          <div className="space-y-4">

            {principles.map((item, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4"
              >

                <CheckCircle2
                  size={20}
                  className="mt-1 shrink-0 text-[#24574A]"
                />

                <p className="text-sm leading-7 text-gray-700">
                  {item}
                </p>

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* COPYRIGHT */}
      <section className="bg-white px-6 py-16 md:py-20">

        <div className="mx-auto max-w-6xl">

          <div className="grid gap-8 md:grid-cols-2">

            <div className="rounded-2xl border border-gray-200 bg-[#FAF9F6] p-8">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#173D35]">
                <Copyright size={24} className="text-[#D1BC91]" />
              </div>

              <h3 className="mb-4 font-serif text-2xl text-[#173D35]">
                Copyright and Ownership
              </h3>

              <p className="leading-8 text-gray-600">
                Copyright ownership and permissions for
                published articles are determined by the
                applicable copyright agreement and licence
                associated with each publication.
              </p>

            </div>

            <div className="rounded-2xl border border-gray-200 bg-[#FAF9F6] p-8">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#173D35]">
                <Scale size={24} className="text-[#D1BC91]" />
              </div>

              <h3 className="mb-4 font-serif text-2xl text-[#173D35]">
                Reuse and Licensing
              </h3>

              <p className="leading-8 text-gray-600">
                Permissions for reproducing, distributing,
                adapting, or reusing published content are
                governed by the licence specified for the
                respective article. Readers should review
                the applicable licence before reusing content.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* AUTHOR RESPONSIBILITIES */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="rounded-2xl border border-[#D1BC91]/30 bg-white p-8 md:p-12">

          <div className="mb-6 flex items-center gap-3">

            <ShieldCheck
              size={30}
              className="text-[#24574A]"
            />

            <h2 className="font-serif text-2xl text-[#173D35] md:text-3xl">
              Author Responsibilities
            </h2>

          </div>

          <p className="mb-6 leading-8 text-gray-600">
            Authors submitting manuscripts to IMRJ are expected
            to follow responsible research and publication
            practices.
          </p>

          <div className="grid gap-5 md:grid-cols-2">

            {[
              "Submit original and unpublished research.",
              "Ensure proper citation and acknowledgement of sources.",
              "Disclose relevant conflicts of interest.",
              "Obtain necessary permissions for third-party materials.",
              "Follow applicable research ethics requirements.",
              "Respect the journal's copyright and publication policies.",
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-start gap-3"
              >

                <CheckCircle2
                  size={19}
                  className="mt-1 shrink-0 text-[#24574A]"
                />

                <p className="text-sm leading-7 text-gray-700">
                  {item}
                </p>

              </div>
            ))}

          </div>

        </div>

      </section>

      {/* FINAL CTA */}
      <section className="bg-[#173D35] px-6 py-16">

        <div className="mx-auto max-w-4xl text-center">

          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
            <FileText size={28} className="text-[#D1BC91]" />
          </div>

          <h2 className="mb-5 font-serif text-3xl text-white md:text-4xl">
            Explore Published Research
          </h2>

          <p className="mx-auto mb-8 max-w-2xl leading-8 text-gray-200">
            Discover multidisciplinary research and access
            published scholarly articles through the
            International Multidisciplinary Research Journal.
          </p>

          <Link
            to="/current-issue"
            className="inline-flex items-center gap-3 rounded-lg bg-[#D1BC91] px-7 py-4 font-semibold text-[#173D35] transition hover:bg-white"
          >
            Explore Current Issue
            <ArrowRight size={19} />
          </Link>

        </div>

      </section>

    </main>
  );
}