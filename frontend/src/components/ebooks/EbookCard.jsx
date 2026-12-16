import { Link } from "react-router-dom";

import {
    BookOpen,
    UserRound,
    CalendarDays,
    ArrowUpRight,
    Star,
    Sparkles,
} from "lucide-react";

import { optimizeCloudinaryImage } from "../../utils/cloudinaryImage";

import "./EbookCard.css";

// ==========================================
// HELPERS
// ==========================================

const getAuthorName = (author) => {
    if (!author) return "Unknown Author";

    if (typeof author === "string") return author;

    return author.name || "Unknown Author";
};

const getImageUrl = (image) => {
    if (!image) return "";

    if (typeof image === "string") return image;

    return image.url || "";
};

// ==========================================
// MOUSE MOVEMENT
// ==========================================

const handleBookMouseMove = (event) => {
    const container = event.currentTarget;
    const rect = container.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * 16;
    const rotateX = (0.5 - y) * 12;

    container.style.setProperty(
        "--book-rotate-x",
        `${rotateX + 2}deg`
    );

    container.style.setProperty(
        "--book-rotate-y",
        `${rotateY - 8}deg`
    );

    container.style.setProperty(
        "--shine-x",
        `${x * 100}%`
    );

    container.style.setProperty(
        "--shine-y",
        `${y * 100}%`
    );
};

const resetBookMouseMove = (event) => {
    const container = event.currentTarget;

    container.style.setProperty("--book-rotate-x", "2deg");
    container.style.setProperty("--book-rotate-y", "-8deg");
    container.style.setProperty("--shine-x", "50%");
    container.style.setProperty("--shine-y", "50%");
};

// ==========================================
// EBOOK CARD
// ==========================================

const EbookCard = ({
    ebook,
    featured = false,
    showDescription = true,
    className = "",
}) => {

    if (!ebook) return null;

    const {
        _id,
        title,
        description,
        category,
        author,
        publicationYear,
        isFeatured,
    } = ebook;

    // Cover image

    const coverUrl = optimizeCloudinaryImage(
        getImageUrl(ebook.coverImage) || getImageUrl(ebook.image),
        {
            width: 600,
            height: 800,
            crop: "limit",
        }
    );

    // Author information

    const authorName = getAuthorName(author);

    const authorImage = optimizeCloudinaryImage(
        getImageUrl(author?.image),
        {
            width: 96,
            height: 96,
            crop: "fill",
        }
    );

    const detailsUrl = `/ebooks/${_id}`;

    return (

        <article
            className={`
                ebook-card
                group relative flex h-full flex-col
                overflow-hidden
                rounded-2xl
                border border-[#EAE6DC]
                bg-white
                ${className}
            `}
        >

            {/* ==================================
                3D BOOK SHOWCASE
            ================================== */}

            <Link
                to={detailsUrl}
                aria-label={`View ${title}`}
                onPointerMove={handleBookMouseMove}
                onPointerLeave={resetBookMouseMove}
                className="
                    ebook-cover-stage
                    relative flex items-center justify-center
                    overflow-hidden
                    rounded-t-2xl
                    bg-gradient-to-br
                    from-[#F4F1E9]
                    via-[#F9F7F1]
                    to-[#EAE5D9]
                    px-6 py-9
                    min-h-[290px]
                    sm:min-h-[320px]
                "
            >

                {/* Ambient Background */}

                <div className="ebook-orbit ebook-orbit-one" />

                <div className="ebook-orbit ebook-orbit-two" />

                <div className="ebook-ambient-glow" />

                {/* Book Shadow */}

                <div className="ebook-shadow" />

                {/* Floating Book Wrapper */}

                <div className="ebook-float-wrapper">

                    {/* Actual 3D Book */}

                    <div className="ebook-book">

                        {/* Cover Image */}

                        {coverUrl ? (

                            <img
                                src={coverUrl}
                                alt={`${title} book cover`}
                                loading="lazy"
                                decoding="async"
                                className="ebook-book-image"
                            />

                        ) : (

                            <div className="
                                ebook-placeholder
                                flex h-full w-full
                                flex-col items-center justify-center
                                gap-4
                                bg-gradient-to-br
                                from-[#24574A]
                                to-[#173D35]
                                text-white
                            ">

                                <BookOpen
                                    size={48}
                                    strokeWidth={1.2}
                                    className="text-[#D1BC91]"
                                />

                                <div className="px-5 text-center">

                                    <p className="font-serif text-lg leading-snug">
                                        {title || "IMRJ Publication"}
                                    </p>

                                    <div className="mx-auto mt-4 h-px w-10 bg-[#D1BC91]" />

                                    <p className="mt-3 text-[9px] tracking-[0.2em] text-white/60">
                                        IMRJ DIGITAL LIBRARY
                                    </p>

                                </div>

                            </div>

                        )}

                        {/* Book Spine */}

                        <div className="ebook-spine" />

                        {/* Cover Reflection */}

                        <div className="ebook-shine" />

                        {/* Book Edge */}

                        <div className="ebook-pages-edge" />

                    </div>

                </div>

                {/* Category */}

                {category && (

                    <span className="
                        absolute bottom-4 left-4
                        z-20
                        rounded-md
                        bg-[#173D35]/95
                        px-3 py-1.5
                        text-[9px]
                        font-semibold
                        uppercase
                        tracking-wider
                        text-white
                        shadow-lg
                    ">

                        {category}

                    </span>

                )}

                {/* Featured Badge */}

                {(featured || isFeatured) && (

                    <span className="
                        absolute right-4 top-4
                        z-20
                        inline-flex items-center gap-1.5
                        rounded-full
                        bg-[#B89B64]
                        px-3 py-2
                        text-[9px]
                        font-bold
                        uppercase
                        tracking-wider
                        text-white
                        shadow-md
                    ">

                        <Star size={11} fill="currentColor" />

                        Featured

                    </span>

                )}

                {/* Decorative Sparkles */}

                <Sparkles
                    size={18}
                    className="ebook-sparkle"
                />

            </Link>

            {/* ==================================
                BOOK INFORMATION
            ================================== */}

            <div className="flex flex-1 flex-col p-5 sm:p-6">

                {/* Publication Year */}

                {publicationYear && (

                    <div className="
                        mb-3 flex items-center gap-2
                        text-xs text-gray-400
                    ">

                        <CalendarDays size={14} />

                        <span>
                            {publicationYear}
                        </span>

                    </div>

                )}

                {/* Title */}

                <Link to={detailsUrl}>

                    <h3 className="
                        mb-3
                        line-clamp-2
                        font-serif
                        text-xl
                        leading-snug
                        text-[#173D35]
                        transition-colors duration-300
                        group-hover:text-[#B89B64]
                    ">

                        {title || "Untitled eBook"}

                    </h3>

                </Link>

                {/* Description */}

                {showDescription && (

                    <p className="
                        mb-6
                        line-clamp-3
                        text-sm
                        leading-6
                        text-gray-500
                    ">

                        {description ||
                            "Explore this publication in the IMRJ digital library."}

                    </p>

                )}

                {/* Author */}

                <div className="
                    mt-auto
                    border-t border-[#EEECE5]
                    pt-5
                ">

                    <div className="flex items-center gap-3">

                        {/* Author Image */}

                        <div className="
                            h-11 w-11
                            shrink-0
                            overflow-hidden
                            rounded-full
                            border-2 border-[#D1BC91]/40
                            bg-[#F2F1EC]
                        ">

                            {authorImage ? (

                                <img
                                    src={authorImage}
                                    alt={authorName}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover"
                                />

                            ) : (

                                <div className="
                                    flex h-full w-full
                                    items-center justify-center
                                    text-[#173D35]/50
                                ">

                                    <UserRound size={20} />

                                </div>

                            )}

                        </div>

                        {/* Author Details */}

                        <div className="min-w-0 flex-1">

                            <p className="
                                truncate
                                text-sm
                                font-semibold
                                text-[#252B29]
                            ">

                                {authorName}

                            </p>

                            {author?.designation && (

                                <p className="
                                    mt-1
                                    truncate
                                    text-xs
                                    text-gray-400
                                ">

                                    {author.designation}

                                </p>

                            )}

                        </div>

                    </div>

                </div>

                {/* Explore Button */}

                <Link
                    to={detailsUrl}
                    className="
                        group/btn
                        mt-6
                        flex items-center justify-between
                        rounded-xl
                        bg-[#F5F4EF]
                        border border-[#EAE6DC]
                        px-4 py-3.5
                        text-sm
                        font-semibold
                        text-[#173D35]
                        transition-all duration-300
                        hover:bg-[#173D35]
                        hover:text-white
                        hover:border-[#173D35]
                    "
                >

                    <span>
                        Explore Publication
                    </span>

                    <ArrowUpRight
                        size={18}
                        className="
                            transition-transform duration-300
                            group-hover/btn:translate-x-1
                            group-hover/btn:-translate-y-1
                        "
                    />

                </Link>

            </div>

        </article>

    );

};

export default EbookCard;