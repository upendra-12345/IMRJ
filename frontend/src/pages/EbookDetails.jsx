import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    ArrowLeft,
    ArrowUpRight,
    BookOpen,
    BookMarked,
    Download,
    FileText,
    GraduationCap,
    CalendarDays,
    Building2,
    Tag,
    AlertCircle,
    Loader2,
    Sparkles,
    Library,
    BookCopy,
} from "lucide-react";

import { getEbookById } from "../services/ebookService";
import { optimizeCloudinaryImage } from "../utils/cloudinaryImage";

import "./EbookDetails.css";

// ==========================================
// HELPERS
// ==========================================

const getImageUrl = (image) => {
    if (!image) return "";

    if (typeof image === "string") return image;

    return image.url || "";
};

const EbookDetails = () => {

    const { id } = useParams();

    const [ebook, setEbook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ==========================================
    // FETCH EBOOK
    // ==========================================

    useEffect(() => {

        let isMounted = true;

        const fetchEbook = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await getEbookById(id);

                if (!response?.ebook) {
                    throw new Error("eBook not found.");
                }

                if (isMounted) {
                    setEbook(response.ebook);
                }

            } catch (err) {

                console.error("Fetch Ebook Details Error:", err);

                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to load eBook details."
                    );
                }

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }

        };

        fetchEbook();

        return () => {
            isMounted = false;
        };

    }, [id]);

    // ==========================================
    // MOUSE RESPONSIVE 3D
    // ==========================================

    const handleMouseMove = (event) => {

        const rect = event.currentTarget.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateX = (0.5 - y) * 14;
        const rotateY = (x - 0.5) * 18;

        event.currentTarget.style.setProperty(
            "--detail-rotate-x",
            `${rotateX + 2}deg`
        );

        event.currentTarget.style.setProperty(
            "--detail-rotate-y",
            `${rotateY - 8}deg`
        );

        event.currentTarget.style.setProperty(
            "--detail-shine-x",
            `${x * 100}%`
        );

        event.currentTarget.style.setProperty(
            "--detail-shine-y",
            `${y * 100}%`
        );

    };

    const resetMouseMove = (event) => {

        event.currentTarget.style.setProperty(
            "--detail-rotate-x",
            "2deg"
        );

        event.currentTarget.style.setProperty(
            "--detail-rotate-y",
            "-8deg"
        );

    };

    // ==========================================
    // LOADING STATE
    // ==========================================

    if (loading) {

        return (

            <div className="min-h-[75vh] flex flex-col items-center justify-center bg-[#FAF9F6]">

                <Loader2
                    size={42}
                    className="animate-spin text-[#24574A]"
                />

                <p className="mt-5 text-sm text-gray-500">
                    Preparing your publication...
                </p>

            </div>

        );

    }

    // ==========================================
    // ERROR STATE
    // ==========================================

    if (error || !ebook) {

        return (

            <div className="min-h-[75vh] flex flex-col items-center justify-center bg-[#FAF9F6] px-6 text-center">

                <AlertCircle
                    size={48}
                    className="text-red-500 mb-5"
                />

                <h2 className="text-2xl font-serif text-[#173D35]">
                    Publication Not Found
                </h2>

                <p className="text-gray-500 mt-3 max-w-md">
                    {error || "The requested publication could not be found."}
                </p>

                <Link
                    to="/ebooks"
                    className="mt-7 inline-flex items-center gap-2 bg-[#173D35] text-white px-6 py-3 rounded-lg"
                >
                    <ArrowLeft size={18} />
                    Back to Library
                </Link>

            </div>

        );

    }

    // ==========================================
    // EBOOK DATA
    // ==========================================

    const author = ebook.author || {};

    const originalCover =
        getImageUrl(ebook.coverImage) ||
        getImageUrl(ebook.image) ||
        getImageUrl(ebook.cover);

    const coverImage = optimizeCloudinaryImage(
        originalCover,
        {
            width: 750,
            height: 1000,
            crop: "limit",
        }
    );

    const authorImage = optimizeCloudinaryImage(
        getImageUrl(author.image),
        {
            width: 250,
            height: 250,
            crop: "fill",
        }
    );

    const pdfUrl = ebook.pdf?.url || "";

    const keywords = Array.isArray(ebook.keywords)
        ? ebook.keywords
        : [];

    const publishedDate = ebook.publishedAt
        ? new Date(ebook.publishedAt).toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "long",
                year: "numeric",
            }
        )
        : null;

    const publicationYear =
        ebook.publicationYear ||
        (ebook.publishedAt
            ? new Date(ebook.publishedAt).getFullYear()
            : null);

    // ==========================================
    // MAIN UI
    // ==========================================

    return (

        <main className="min-h-screen bg-[#FAF9F6]">

            {/* ==================================
                HERO SECTION
            ================================== */}

            <section className="relative overflow-hidden bg-[#173D35] text-white">

                {/* Background Decoration */}

                <div className="absolute inset-0 pointer-events-none">

                    <div className="detail-orb detail-orb-one" />

                    <div className="detail-orb detail-orb-two" />

                    <div className="absolute inset-0 opacity-[0.04] detail-grid" />

                </div>

                <div className="relative max-w-7xl mx-auto px-6 pt-8 pb-16 lg:pt-12 lg:pb-24">

                    {/* Breadcrumb */}

                    <div className="flex flex-wrap items-center gap-3 text-sm text-white/60 mb-12">

                        <Link to="/" className="hover:text-white">
                            Home
                        </Link>

                        <span>/</span>

                        <Link to="/ebooks" className="hover:text-white">
                            Digital Library
                        </Link>

                        <span>/</span>

                        <span className="text-[#D1BC91]">
                            Publication Details
                        </span>

                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">

                        {/* LEFT: BOOK */}

                        <div className="lg:col-span-5 flex justify-center">

                            <div
                                className="detail-book-stage"
                                onPointerMove={handleMouseMove}
                                onPointerLeave={resetMouseMove}
                            >

                                <div className="detail-book-glow" />

                                <div className="detail-book-shadow" />

                                <div className="detail-book-float">

                                    <div className="detail-book">

                                        {coverImage ? (

                                            <img
                                                src={coverImage}
                                                alt={`${ebook.title} cover`}
                                                className="detail-book-image"
                                                fetchPriority="high"
                                            />

                                        ) : (

                                            <div className="detail-book-placeholder">

                                                <BookMarked size={65} />

                                                <p className="mt-5 font-serif text-xl text-center px-5">
                                                    {ebook.title}
                                                </p>

                                                <span className="mt-5 text-[10px] tracking-[0.2em]">
                                                    IMRJ DIGITAL LIBRARY
                                                </span>

                                            </div>

                                        )}

                                        <div className="detail-book-spine" />

                                        <div className="detail-book-pages" />

                                        <div className="detail-book-shine" />

                                    </div>

                                </div>

                                <Sparkles className="detail-sparkle" size={24} />

                            </div>

                        </div>

                        {/* RIGHT: PUBLICATION TITLE */}

                        <div className="lg:col-span-7">

                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs tracking-wider text-[#D1BC91]">

                                <Library size={15} />

                                IMRJ DIGITAL LIBRARY

                            </div>

                            <p className="mt-7 text-sm uppercase tracking-[0.25em] text-[#D1BC91]">
                                Academic Publication
                            </p>

                            <h1 className="mt-5 font-serif text-4xl sm:text-5xl lg:text-6xl leading-tight">

                                {ebook.title}

                            </h1>

                            <p className="mt-7 max-w-2xl text-base sm:text-lg leading-8 text-white/65">

                                {ebook.description ||
                                    "Explore this academic publication from the IMRJ Digital Library."}

                            </p>

                            {/* Author */}

                            {author.name && (

                                <div className="mt-8 flex items-center gap-4">

                                    <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-[#D1BC91]/50 bg-white/10">

                                        {authorImage ? (

                                            <img
                                                src={authorImage}
                                                alt={author.name}
                                                className="h-full w-full object-cover"
                                            />

                                        ) : (

                                            <div className="h-full flex items-center justify-center font-semibold text-[#D1BC91]">
                                                {author.name.charAt(0).toUpperCase()}
                                            </div>

                                        )}

                                    </div>

                                    <div>

                                        <p className="text-sm font-semibold text-white">
                                            {author.name}
                                        </p>

                                        <p className="mt-1 text-xs text-white/55">
                                            {author.designation || "Author"}
                                        </p>

                                    </div>

                                </div>

                            )}

                            {/* Category */}

                            {ebook.category && (

                                <div className="mt-8 flex flex-wrap gap-3">

                                    <span className="rounded-full bg-[#D1BC91]/15 border border-[#D1BC91]/30 px-4 py-2 text-xs text-[#D1BC91]">
                                        {ebook.category}
                                    </span>

                                    {ebook.isFeatured && (

                                        <span className="rounded-full bg-white/10 border border-white/20 px-4 py-2 text-xs text-white">
                                            Editor's Selection
                                        </span>

                                    )}

                                </div>

                            )}

                            {/* Actions */}

                            <div className="mt-10 flex flex-wrap gap-4">

                                {pdfUrl && (

                                    <>

                                        <a
                                            href={pdfUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-3 rounded-lg bg-[#D1BC91] px-6 py-4 font-semibold text-[#173D35] transition hover:bg-[#E2D2B2]"
                                        >

                                            <BookOpen size={19} />

                                            Read Online

                                            <ArrowUpRight size={17} />

                                        </a>

                                        <a
                                            href={pdfUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            download
                                            className="inline-flex items-center gap-3 rounded-lg border border-white/30 px-6 py-4 font-medium text-white transition hover:bg-white/10"
                                        >

                                            <Download size={19} />

                                            Download PDF

                                        </a>

                                    </>

                                )}

                                <Link
                                    to="/ebooks"
                                    className="inline-flex items-center gap-2 px-3 py-4 text-sm text-white/70 hover:text-white"
                                >

                                    <ArrowLeft size={17} />

                                    Back to Library

                                </Link>

                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* ==================================
                PUBLICATION INFORMATION
            ================================== */}

            <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">

                <div className="mb-10">

                    <p className="text-xs uppercase tracking-[0.25em] text-[#B89B64] font-semibold">
                        Publication Overview
                    </p>

                    <h2 className="mt-3 font-serif text-3xl sm:text-4xl text-[#173D35]">
                        About This Publication
                    </h2>

                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                    {/* DESCRIPTION */}

                    <div className="lg:col-span-7">

                        <div className="rounded-2xl border border-[#EAE6DC] bg-white p-7 sm:p-9">

                            <div className="flex items-center gap-3 mb-6">

                                <div className="h-11 w-11 rounded-xl bg-[#173D35]/5 flex items-center justify-center">

                                    <BookCopy className="text-[#24574A]" />

                                </div>

                                <h3 className="font-serif text-2xl text-[#173D35]">
                                    Book Overview
                                </h3>

                            </div>

                            <p className="text-gray-600 leading-8 whitespace-pre-line">
                                {ebook.description ||
                                    "No description is currently available."}
                            </p>

                        </div>

                    </div>

                    {/* METADATA */}

                    <div className="lg:col-span-5">

                        <div className="rounded-2xl border border-[#EAE6DC] bg-white p-7 sm:p-8">

                            <h3 className="font-serif text-2xl text-[#173D35] mb-7">
                                Publication Details
                            </h3>

                            <div className="space-y-6">

                                {ebook.category && (

                                    <div className="flex items-start gap-4">

                                        <Tag className="text-[#B89B64] mt-1" />

                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-400">
                                                Category
                                            </p>

                                            <p className="mt-1 font-medium text-[#252B29]">
                                                {ebook.category}
                                            </p>
                                        </div>

                                    </div>

                                )}

                                {publicationYear && (

                                    <div className="flex items-start gap-4">

                                        <CalendarDays className="text-[#B89B64] mt-1" />

                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-400">
                                                Publication Year
                                            </p>

                                            <p className="mt-1 font-medium text-[#252B29]">
                                                {publicationYear}
                                            </p>
                                        </div>

                                    </div>

                                )}

                                {publishedDate && (

                                    <div className="flex items-start gap-4">

                                        <CalendarDays className="text-[#B89B64] mt-1" />

                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-400">
                                                Published On
                                            </p>

                                            <p className="mt-1 font-medium text-[#252B29]">
                                                {publishedDate}
                                            </p>
                                        </div>

                                    </div>

                                )}

                                {ebook.pdf?.originalName && (

                                    <div className="flex items-start gap-4">

                                        <FileText className="text-[#B89B64] mt-1" />

                                        <div className="min-w-0">

                                            <p className="text-xs uppercase tracking-wider text-gray-400">
                                                Document
                                            </p>

                                            <p className="mt-1 font-medium text-[#252B29] break-all">
                                                {ebook.pdf.originalName}
                                            </p>

                                        </div>

                                    </div>

                                )}

                                {author.institution && (

                                    <div className="flex items-start gap-4">

                                        <Building2 className="text-[#B89B64] mt-1" />

                                        <div>

                                            <p className="text-xs uppercase tracking-wider text-gray-400">
                                                Institution
                                            </p>

                                            <p className="mt-1 font-medium text-[#252B29]">
                                                {author.institution}
                                            </p>

                                        </div>

                                    </div>

                                )}

                            </div>

                        </div>

                    </div>

                </div>

                {/* ==================================
                    AUTHOR PROFILE
                ================================== */}

                {author.name && (

                    <div className="mt-16">

                        <p className="text-xs uppercase tracking-[0.25em] text-[#B89B64] font-semibold">
                            Contributors
                        </p>

                        <h2 className="mt-3 mb-8 font-serif text-3xl text-[#173D35]">
                            About the Author
                        </h2>

                        <div className="relative overflow-hidden rounded-2xl border border-[#EAE6DC] bg-white p-7 sm:p-10">

                            <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-[#D1BC91]/10 blur-3xl" />

                            <div className="relative flex flex-col sm:flex-row gap-7 items-start">

                                <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-2 border-[#D1BC91]/40 bg-[#F2F1EC]">

                                    {authorImage ? (

                                        <img
                                            src={authorImage}
                                            alt={author.name}
                                            className="h-full w-full object-cover"
                                            loading="lazy"
                                        />

                                    ) : (

                                        <div className="h-full flex items-center justify-center bg-[#173D35] text-white text-4xl font-serif">
                                            {author.name.charAt(0).toUpperCase()}
                                        </div>

                                    )}

                                </div>

                                <div className="flex-1">

                                    <h3 className="font-serif text-2xl text-[#173D35]">
                                        {author.name}
                                    </h3>

                                    {author.designation && (

                                        <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">

                                            <GraduationCap size={17} className="text-[#B89B64]" />

                                            {author.designation}

                                        </div>

                                    )}

                                    {author.institution && (

                                        <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">

                                            <Building2 size={17} className="text-[#B89B64]" />

                                            {author.institution}

                                        </div>

                                    )}

                                    {author.bio && (

                                        <p className="mt-5 text-sm leading-8 text-gray-600 whitespace-pre-line">
                                            {author.bio}
                                        </p>

                                    )}

                                </div>

                            </div>

                        </div>

                    </div>

                )}

                {/* ==================================
                    KEYWORDS
                ================================== */}

                {keywords.length > 0 && (

                    <div className="mt-16">

                        <div className="flex items-center gap-3 mb-6">

                            <Tag className="text-[#B89B64]" />

                            <h2 className="font-serif text-2xl text-[#173D35]">
                                Research Keywords
                            </h2>

                        </div>

                        <div className="flex flex-wrap gap-3">

                            {keywords.map((keyword, index) => (

                                <span
                                    key={`${keyword}-${index}`}
                                    className="rounded-full border border-[#DCE3DA] bg-[#EAEDE8] px-5 py-2.5 text-sm text-[#315F50] transition hover:bg-[#173D35] hover:text-white"
                                >
                                    {keyword}
                                </span>

                            ))}

                        </div>

                    </div>

                )}

            </section>

            {/* ==================================
                BOTTOM CTA
            ================================== */}

            <section className="relative overflow-hidden bg-[#173D35]">

                <div className="max-w-7xl mx-auto px-6 py-16 text-center">

                    <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-white/10 text-[#D1BC91] mb-6">

                        <Library size={25} />

                    </div>

                    <h2 className="font-serif text-3xl sm:text-4xl text-white">
                        Continue Exploring Knowledge
                    </h2>

                    <p className="mt-4 max-w-xl mx-auto text-white/65 leading-7">
                        Discover more academic publications and educational resources in the IMRJ Digital Library.
                    </p>

                    <Link
                        to="/ebooks"
                        className="inline-flex items-center gap-3 mt-8 bg-[#D1BC91] text-[#173D35] px-7 py-4 rounded-lg font-semibold hover:bg-[#E2D2B2] transition"
                    >

                        <BookOpen size={19} />

                        Explore More eBooks

                        <ArrowUpRight size={17} />

                    </Link>

                </div>

            </section>

        </main>

    );

};

export default EbookDetails;