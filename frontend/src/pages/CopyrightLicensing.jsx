import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Copyright,
  FileText,
  ShieldCheck,
  Users,
  BookOpen,
  Globe,
  LockKeyhole,
  CheckCircle2,
  Scale,
  Share2,
  Download,
  Info,
} from "lucide-react";

const copyrightPrinciples = [
  {
    icon: Copyright,
    title: "Copyright Ownership",
    description:
      "Copyright ownership of published articles is governed by the copyright agreement established between the authors and the journal. The applicable ownership terms are communicated to authors during publication.",
  },
  {
    icon: Users,
    title: "Author Rights",
    description:
      "Authors retain the rights explicitly granted to them under the applicable publication agreement. These may include rights to share, distribute, and reuse their own work subject to the agreed terms.",
  },
  {
    icon: Globe,
    title: "Open Access",
    description:
      "IMRJ aims to make published research accessible to readers worldwide. Access to an article does not automatically grant unrestricted permission to reproduce or commercially reuse its content.",
  },
  {
    icon: ShieldCheck,
    title: "Third-Party Materials",
    description:
      "Authors are responsible for obtaining appropriate permissions for copyrighted images, figures, tables, and other third-party materials included in their manuscripts.",
  },
];

const authorResponsibilities = [
  "Ensure that submitted manuscripts are original and do not violate third-party copyright.",
  "Obtain permission to reproduce copyrighted figures, images, tables, and other materials.",
  "Provide appropriate acknowledgements and citations for previously published work.",
  "Ensure that all co-authors agree to the publication and copyright terms.",
  "Disclose any third-party content requiring special permissions.",
];

const readerResponsibilities = [
  "Give appropriate credit to the original authors when citing published research.",
  "Respect the copyright and licence terms associated with each article.",
  "Do not reproduce copyrighted content beyond permitted legal exceptions without authorization.",
  "Obtain necessary permissions before commercially reproducing or distributing protected material.",
  "Avoid unauthorized modification or misrepresentation of published research.",
];

export default function CopyrightLicensing() {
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
            <Copyright size={15} />
            Publishing Policies
          </div>

          <h1 className="mb-6 max-w-4xl font-serif text-4xl leading-tight text-white md:text-6xl">
            Copyright & Licensing
          </h1>

          <p className="max-w-3xl text-base leading-8 text-gray-200 md:text-lg">
            The International Multidisciplinary Research Journal
            (IMRJ) recognizes the importance of protecting
            intellectual property rights while encouraging
            responsible access to and dissemination of
            scholarly research.
          </p>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="grid gap-12 md:grid-cols-2 md:items-center">

          <div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Intellectual Property
            </p>

            <h2 className="mb-6 font-serif text-3xl leading-tight text-[#173D35] md:text-4xl">
              Protecting Research and Intellectual Contributions
            </h2>

            <p className="mb-5 leading-8 text-gray-600">
              IMRJ respects the intellectual property rights
              of authors, researchers, and other content
              creators. Copyright and licensing terms establish
              how published scholarly materials may be accessed,
              shared, reproduced, and reused.
            </p>

            <p className="leading-8 text-gray-600">
              The journal aims to maintain clear publication
              agreements and encourage responsible scholarly
              communication while respecting applicable
              copyright laws.
            </p>

          </div>

          <div className="rounded-2xl border border-[#D1BC91]/30 bg-white p-8 shadow-sm md:p-10">

            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-[#173D35]">
              <Scale size={30} className="text-[#D1BC91]" />
            </div>

            <h3 className="mb-4 font-serif text-2xl text-[#173D35]">
              Fair and Responsible Publishing
            </h3>

            <p className="leading-8 text-gray-600">
              IMRJ encourages authors and readers to respect
              copyright ownership, acknowledge original
              contributions, and follow the applicable
              licensing conditions when using published
              research.
            </p>

          </div>

        </div>

      </section>

      {/* COPYRIGHT PRINCIPLES */}
      <section className="bg-white px-6 py-16 md:py-20">

        <div className="mx-auto max-w-6xl">

          <div className="mb-12 text-center">

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Copyright Framework
            </p>

            <h2 className="font-serif text-3xl text-[#173D35] md:text-4xl">
              Copyright Principles
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-600">
              The following principles describe the key
              responsibilities and rights associated with
              publishing and accessing scholarly content.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2">

            {copyrightPrinciples.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="group rounded-2xl border border-gray-200 bg-[#FAF9F6] p-8 transition duration-300 hover:-translate-y-1 hover:border-[#B89B64] hover:shadow-lg"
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

      {/* LICENSING */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="grid gap-12 md:grid-cols-2">

          <div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[#B89B64]">
              Usage Permissions
            </p>

            <h2 className="mb-5 font-serif text-3xl text-[#173D35] md:text-4xl">
              Licensing and Reuse Permissions
            </h2>

            <p className="mb-5 leading-8 text-gray-600">
              The permitted use of articles published in IMRJ
              depends on the copyright and licensing terms
              assigned to each publication.
            </p>

            <p className="leading-8 text-gray-600">
              Readers, researchers, and institutions should
              review the applicable article licence before
              reproducing, distributing, adapting, or
              commercially using published material.
            </p>

          </div>

          <div className="space-y-5">

            <div className="rounded-xl border border-gray-200 bg-white p-6">

              <div className="mb-4 flex items-center gap-3">

                <Share2 size={23} className="text-[#24574A]" />

                <h3 className="font-serif text-xl text-[#173D35]">
                  Sharing and Distribution
                </h3>

              </div>

              <p className="text-sm leading-7 text-gray-600">
                Sharing and distribution of published articles
                must comply with the applicable copyright
                agreement and licence conditions.
              </p>

            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6">

              <div className="mb-4 flex items-center gap-3">

                <Download size={23} className="text-[#24574A]" />

                <h3 className="font-serif text-xl text-[#173D35]">
                  Downloading Articles
                </h3>

              </div>

              <p className="text-sm leading-7 text-gray-600">
                Readers may access and download available
                articles through the journal website.
                Further reuse is subject to the applicable
                article licence.
              </p>

            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6">

              <div className="mb-4 flex items-center gap-3">

                <BookOpen size={23} className="text-[#24574A]" />

                <h3 className="font-serif text-xl text-[#173D35]">
                  Educational and Research Use
                </h3>

              </div>

              <p className="text-sm leading-7 text-gray-600">
                Authors and readers should provide appropriate
                attribution and follow the permissions
                specified by the relevant copyright and
                licensing terms.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* AUTHOR RESPONSIBILITIES */}
      <section className="bg-white px-6 py-16 md:py-20">

        <div className="mx-auto max-w-6xl">

          <div className="grid gap-12 md:grid-cols-2">

            <div>

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#173D35]">
                <FileText size={24} className="text-[#D1BC91]" />
              </div>

              <h2 className="mb-5 font-serif text-3xl text-[#173D35]">
                Author Responsibilities
              </h2>

              <p className="mb-7 leading-8 text-gray-600">
                Authors are responsible for ensuring that
                their submitted manuscripts respect intellectual
                property rights and comply with the journal's
                publication requirements.
              </p>

              <div className="space-y-4">

                {authorResponsibilities.map((item, index) => (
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

            <div>

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#173D35]">
                <Users size={24} className="text-[#D1BC91]" />
              </div>

              <h2 className="mb-5 font-serif text-3xl text-[#173D35]">
                Reader Responsibilities
              </h2>

              <p className="mb-7 leading-8 text-gray-600">
                Readers are encouraged to use published
                research responsibly and respect the rights
                of authors and copyright holders.
              </p>

              <div className="space-y-4">

                {readerResponsibilities.map((item, index) => (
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

          </div>

        </div>

      </section>

      {/* PERMISSIONS */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">

        <div className="rounded-2xl border border-[#D1BC91]/30 bg-white p-8 md:p-12">

          <div className="mb-6 flex items-center gap-3">

            <LockKeyhole
              size={28}
              className="text-[#24574A]"
            />

            <h2 className="font-serif text-2xl text-[#173D35] md:text-3xl">
              Requesting Permission
            </h2>

          </div>

          <p className="mb-5 leading-8 text-gray-600">
            For uses that require additional authorization,
            individuals and organizations should contact
            the journal through its official communication
            channels and provide details of the material
            they intend to reproduce or reuse.
          </p>

          <p className="leading-8 text-gray-600">
            Permission requirements may vary depending on
            the applicable licence, copyright ownership,
            and the nature of the requested use.
          </p>

        </div>

      </section>

      {/* POLICY CLARIFICATION */}
      <section className="px-6 pb-16">

        <div className="mx-auto flex max-w-5xl gap-4 rounded-xl border border-[#D1BC91]/40 bg-[#D1BC91]/10 p-6">

          <Info
            size={23}
            className="mt-1 shrink-0 text-[#173D35]"
          />

          <div>

            <h3 className="mb-2 font-semibold text-[#173D35]">
              Important Information
            </h3>

            <p className="text-sm leading-7 text-gray-700">
              Copyright ownership, author rights, and reuse
              permissions must be interpreted according to
              the actual publication agreement and licence
              assigned to each article. This policy does not
              replace individual copyright agreements or
              applicable legal requirements.
            </p>

          </div>

        </div>

      </section>

      {/* FINAL CTA */}
      <section className="bg-[#173D35] px-6 py-16">

        <div className="mx-auto max-w-4xl text-center">

          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
            <BookOpen size={28} className="text-[#D1BC91]" />
          </div>

          <h2 className="mb-5 font-serif text-3xl text-white md:text-4xl">
            Advancing Research Responsibly
          </h2>

          <p className="mx-auto mb-8 max-w-2xl leading-8 text-gray-200">
            IMRJ encourages responsible scholarly publishing,
            respect for intellectual property, and the
            ethical dissemination of academic knowledge.
          </p>

          <Link
            to="/submit-manuscript"
            className="inline-flex items-center gap-3 rounded-lg bg-[#D1BC91] px-7 py-4 font-semibold text-[#173D35] transition hover:bg-white"
          >
            Submit Your Manuscript
            <ArrowRight size={19} />
          </Link>

        </div>

      </section>

    </main>
  );
}