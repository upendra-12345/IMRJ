import { Link } from "react-router-dom";

import {
  Building2,
  Globe,
  Mail,
  MapPin,
  Phone,
  BookOpen,
  ShieldCheck,
  ArrowLeft,
   
} from "lucide-react";

const publisherDetails = [
  {
    icon: Building2,
    label: "Publisher Name",
    value: "Sashvion pvt.limited",
  },
  {
    icon: Globe,
    label: "Country",
    value: "India",
  },
  {
    icon: MapPin,
    label: "Publisher Address",
    value: "Mathuradas Mill Compound, Senapati Bapat Marg Lower Parel, Mumbai, Maharashtra, 400013",
  },
  {
    icon: Mail,
    label: "Official Email",
    value: "support@imrjs.com",
  },
//   {
//     icon: Phone,
//     label: "Contact Number",
//     value: "YOUR OFFICIAL PHONE NUMBER",
//   },
  {
    icon: BookOpen,
    label: "Publishing Model",
    value: "Open Access",
  },
  {
    icon:Globe ,
    label:"website",
    value:" www.imrjs.com"
  }
];

export default function PublisherInformation() {
  return (
    <div className="min-h-screen bg-[#FAF9F6]">

      {/* HERO SECTION */}
      <section className="bg-[#173D35] text-white py-20 px-6">

        <div className="max-w-6xl mx-auto">

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[#D1BC91] mb-8"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <p className="uppercase tracking-[3px] text-sm text-[#D1BC91] mb-4">
            About Our Publication
          </p>

          <h1 className="text-4xl md:text-5xl font-serif mb-5">
            Publisher Information
          </h1>

          <p className="text-gray-200 max-w-2xl leading-8">
            Learn about the publishing organization responsible
            for the International Multidisciplinary Research
            Journal and its publishing operations.
          </p>

        </div>

      </section>

      {/* PUBLISHER DETAILS */}

      <section className="max-w-6xl mx-auto px-6 py-16">

        <div className="mb-12">

          <h2 className="text-3xl font-serif text-[#173D35] mb-4">
            Publishing Details
          </h2>

          <p className="text-gray-600 leading-7">
            The following information identifies the publisher
            and provides details about the journal's publishing
            operations and official communication channels.
          </p>

        </div>

        <div className="grid md:grid-cols-2 gap-6">

          {publisherDetails.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className="bg-white border border-gray-200
                rounded-xl p-7 flex gap-5
                hover:shadow-lg transition-shadow"
              >

                <div className="bg-[#173D35]/10 p-3 rounded-lg h-fit">
                  <Icon className="text-[#173D35]" size={25} />
                </div>

                <div>
                  <h3 className="text-gray-500 text-sm mb-2">
                    {item.label}
                  </h3>

                  <p className="text-[#252B29] font-semibold">
                    {item.value}
                  </p>
                </div>

              </div>
            );
          })}

        </div>

      </section>

      {/* PUBLISHING RESPONSIBILITY */}

      <section className="bg-white py-16 px-6">

        <div className="max-w-6xl mx-auto">

          <div className="flex items-center gap-3 mb-6">

            <ShieldCheck size={30} className="text-[#24574A]" />

            <h2 className="text-3xl font-serif text-[#173D35]">
              Publishing Responsibility
            </h2>

          </div>

          <p className="text-gray-600 leading-8">
            The publisher is responsible for maintaining the
            journal's publishing operations, providing access
            to published research, maintaining publication
            records, and supporting transparent editorial
            and publication practices.
          </p>

        </div>

      </section>

    </div>
  );
}