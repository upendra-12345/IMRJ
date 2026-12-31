import { useEffect, useState } from "react";

import {
    BookOpen,
    UserRound,
    Upload,
    FileText,
    Image as ImageIcon,
    X,
    Plus,
    Loader2,
    Save,
    AlertCircle,
    Star,
} from "lucide-react";

// ==========================================
// CONSTANTS
// ==========================================

const MAX_PDF_SIZE = 30 * 1024 * 1024;
const MAX_COVER_SIZE = 5 * 1024 * 1024;
const MAX_AUTHOR_IMAGE_SIZE = 3 * 1024 * 1024;

const IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const PDF_TYPE = "application/pdf";

const CATEGORIES = [
    "Computer Science",
    "Technology",
    "Artificial Intelligence",
    "Business Management",
    "Finance",
    "Marketing",
    "Healthcare",
    "Education",
    "Engineering",
    "Research",
    "Other",
];

// ==========================================
// DATE HELPER
// ==========================================

const formatDateForInput = (date) => {
    if (!date) return "";

    // Preserve YYYY-MM-DD directly.
    if (typeof date === "string") {
        const match = date.match(/^(\d{4}-\d{2}-\d{2})/);

        if (match) {
            return match[1];
        }
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    const year = parsedDate.getFullYear();

    const month = String(
        parsedDate.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        parsedDate.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// ==========================================
// INITIAL FORM STATE
// ==========================================

const getInitialFormData = (ebook) => {
    const publicationDate = formatDateForInput(
        ebook?.publicationDate
    );

    return {
        title: ebook?.title || "",
        description: ebook?.description || "",
        category: ebook?.category || "",

        author: {
            name: ebook?.author?.name || "",
            designation: ebook?.author?.designation || "",
            institution: ebook?.author?.institution || "",
            bio: ebook?.author?.bio || "",
        },

        publisher: ebook?.publisher || "",

        publicationDate,

        publicationYear: publicationDate
            ? Number(publicationDate.slice(0, 4))
            : ebook?.publicationYear || "",

        language: ebook?.language || "English",

        isbn: ebook?.isbn || "",
        doi: ebook?.doi || "",

        keywords: Array.isArray(ebook?.keywords)
            ? ebook.keywords.join(", ")
            : "",

        status: ebook?.status || "Draft",
        isFeatured: Boolean(ebook?.isFeatured),
    };
};

// ==========================================
// REUSABLE INPUT COMPONENT
// ==========================================

const InputField = ({
    label,
    name,
    value,
    onChange,
    placeholder,
    required = false,
    type = "text",
    maxLength,
}) => (
    <div>
        <label className="mb-2 block text-sm font-semibold text-[#252B29]">
            {label}

            {required && (
                <span className="ml-1 text-red-500">*</span>
            )}
        </label>

        <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            maxLength={maxLength}
            required={required}
            className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#173D35] focus:ring-1 focus:ring-[#173D35]"
        />
    </div>
);

// ==========================================
// SECTION HEADER
// ==========================================

const SectionHeader = ({
    icon: Icon,
    title,
    description,
}) => (
    <div className="mb-6 flex items-start gap-3 border-b border-gray-100 pb-4">

        <div className="rounded-lg bg-[#E9F0EC] p-2.5 text-[#173D35]">
            <Icon size={20} />
        </div>

        <div>
            <h3 className="font-bold text-[#173D35]">
                {title}
            </h3>

            <p className="mt-1 text-xs text-gray-500">
                {description}
            </p>
        </div>

    </div>
);

// ==========================================
// MAIN FORM COMPONENT
// ==========================================

const EbookForm = ({
    initialData = null,
    onSubmit,
    submitLabel = "Save eBook",
    loading = false,
}) => {

    const isEditing = Boolean(initialData?._id);

    // --------------------------------------
    // FORM STATES
    // --------------------------------------

    const [formData, setFormData] = useState(
        () => getInitialFormData(initialData)
    );

    const [pdfFile, setPdfFile] = useState(null);
    const [coverFile, setCoverFile] = useState(null);
    const [authorImageFile, setAuthorImageFile] = useState(null);

    const [pdfName, setPdfName] = useState("");

    const [coverPreview, setCoverPreview] = useState(
        initialData?.coverImage?.url || ""
    );

    const [authorPreview, setAuthorPreview] = useState(
        initialData?.author?.image?.url || ""
    );

    const [error, setError] = useState("");
    const [keywordInput, setKeywordInput] = useState("");

    // --------------------------------------
    // RESET WHEN INITIAL DATA CHANGES
    // --------------------------------------

    useEffect(() => {

        setFormData(getInitialFormData(initialData));

        setPdfFile(null);
        setCoverFile(null);
        setAuthorImageFile(null);

        setPdfName("");

        setCoverPreview(
            initialData?.coverImage?.url || ""
        );

        setAuthorPreview(
            initialData?.author?.image?.url || ""
        );

        setError("");
        setKeywordInput("");

    }, [initialData]);

    // --------------------------------------
    // CLEANUP TEMPORARY IMAGE PREVIEWS
    // --------------------------------------

    useEffect(() => {

        return () => {

            if (
                coverPreview &&
                coverPreview.startsWith("blob:")
            ) {
                URL.revokeObjectURL(coverPreview);
            }

            if (
                authorPreview &&
                authorPreview.startsWith("blob:")
            ) {
                URL.revokeObjectURL(authorPreview);
            }

        };

    }, [coverPreview, authorPreview]);

    // --------------------------------------
    // GENERAL INPUT HANDLER
    // --------------------------------------

    const handleChange = (e) => {

        const {
            name,
            value,
            type,
            checked,
        } = e.target;

        setFormData((prev) => ({

            ...prev,

            [name]: type === "checkbox"
                ? checked
                : value,

            ...(name === "publicationDate"
                ? {
                    publicationYear: value
                        ? Number(value.slice(0, 4))
                        : "",
                }
                : {}),

        }));

    };

    // --------------------------------------
    // AUTHOR INPUT HANDLER
    // --------------------------------------

    const handleAuthorChange = (e) => {

        const { name, value } = e.target;

        setFormData((prev) => ({

            ...prev,

            author: {
                ...prev.author,
                [name]: value,
            },

        }));

    };

    // --------------------------------------
    // FILE VALIDATION
    // --------------------------------------

    const validateFile = (
        file,
        allowedTypes,
        maxSize,
        label
    ) => {

        if (!file) return false;

        if (!allowedTypes.includes(file.type)) {

            setError(
                `Invalid ${label} format. Please select a supported file.`
            );

            return false;

        }

        if (file.size > maxSize) {

            setError(
                `${label} exceeds the maximum allowed file size.`
            );

            return false;

        }

        return true;

    };

    // --------------------------------------
    // PDF UPLOAD
    // --------------------------------------

    const handlePdfChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        setError("");

        const isPdf =
            file.type === PDF_TYPE ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPdf || file.size > MAX_PDF_SIZE) {

            setError(
                !isPdf
                    ? "Please select a valid PDF file."
                    : "PDF size cannot exceed 30 MB."
            );

            e.target.value = "";
            return;

        }

        setPdfFile(file);
        setPdfName(file.name);

    };

    // --------------------------------------
    // COVER IMAGE UPLOAD
    // --------------------------------------

    const handleCoverChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        setError("");

        if (
            !validateFile(
                file,
                IMAGE_TYPES,
                MAX_COVER_SIZE,
                "Cover image"
            )
        ) {

            e.target.value = "";
            return;

        }

        setCoverFile(file);

        setCoverPreview(
            URL.createObjectURL(file)
        );

    };

    // --------------------------------------
    // AUTHOR IMAGE UPLOAD
    // --------------------------------------

    const handleAuthorImageChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        setError("");

        if (
            !validateFile(
                file,
                IMAGE_TYPES,
                MAX_AUTHOR_IMAGE_SIZE,
                "Author image"
            )
        ) {

            e.target.value = "";
            return;

        }

        setAuthorImageFile(file);

        setAuthorPreview(
            URL.createObjectURL(file)
        );

    };

    // --------------------------------------
    // KEYWORD HANDLING
    // --------------------------------------

    const addKeyword = () => {

        const value = keywordInput.trim().toLowerCase();

        if (!value) return;

        const currentKeywords = formData.keywords
            .split(",")
            .map((item) => item.trim().toLowerCase())
            .filter(Boolean);

        if (currentKeywords.includes(value)) {

            setKeywordInput("");
            return;

        }

        setFormData((prev) => ({

            ...prev,

            keywords: [
                ...currentKeywords,
                value,
            ].join(", "),

        }));

        setKeywordInput("");

    };

    const removeKeyword = (keyword) => {

        const updatedKeywords = formData.keywords
            .split(",")
            .map((item) => item.trim())
            .filter(
                (item) => item && item !== keyword
            );

        setFormData((prev) => ({

            ...prev,

            keywords: updatedKeywords.join(", "),

        }));

    };

    // --------------------------------------
    // FORM VALIDATION
    // --------------------------------------

    const validateForm = () => {

        if (!formData.title.trim()) {
            return "eBook title is required.";
        }

        if (!formData.description.trim()) {
            return "Description is required.";
        }

        if (!formData.category.trim()) {
            return "Please select a category.";
        }

        if (!formData.author.name.trim()) {
            return "Author name is required.";
        }

        if (!isEditing && !pdfFile) {
            return "Please upload the eBook PDF.";
        }

        // Publication date validation

        if (!formData.publicationDate) {
            return "Publication date is required.";
        }

        // Validate YYYY-MM-DD format and actual calendar date.
        const dateMatch = formData.publicationDate.match(
            /^(\d{4})-(\d{2})-(\d{2})$/
        );

        if (!dateMatch) {
            return "Please select a valid publication date.";
        }

        const year = Number(dateMatch[1]);
        const month = Number(dateMatch[2]);
        const day = Number(dateMatch[3]);

        const selectedDate = new Date(
            year,
            month - 1,
            day
        );

        // Prevent invalid dates such as February 31.
        if (
            selectedDate.getFullYear() !== year ||
            selectedDate.getMonth() !== month - 1 ||
            selectedDate.getDate() !== day
        ) {
            return "Please select a valid publication date.";
        }

        // Compare calendar dates without UTC conversion.
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        if (selectedDate > today) {
            return "Publication date cannot be in the future.";
        }

        return "";

    };

    // --------------------------------------
    // FORM SUBMISSION
    // --------------------------------------

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        const validationError = validateForm();

        if (validationError) {

            setError(validationError);
            return;

        }

        const keywords = [
            ...new Set(

                formData.keywords
                    .split(",")
                    .map((keyword) => keyword.trim().toLowerCase())
                    .filter(Boolean)

            ),
        ];

        // Preserve the existing publication date if the
        // date field is unexpectedly empty during editing.
        const finalPublicationDate =
            formData.publicationDate ||
            formatDateForInput(initialData?.publicationDate);

        const payload = {

            ...formData,

            title: formData.title.trim(),

            description: formData.description.trim(),

            category: formData.category.trim(),

            author: {

                ...formData.author,

                name: formData.author.name.trim(),

            },

            publicationDate: finalPublicationDate,

            publicationYear: Number(
                finalPublicationDate.slice(0, 4)
            ),

            keywords,

            ebook: pdfFile,

            cover: coverFile,

            authorImage: authorImageFile,

        };

        try {

            await onSubmit(payload);

        } catch (err) {

            setError(
                err.message || "Unable to save eBook."
            );

        }

    };

    // ======================================
    // RENDER
    // ======================================

    return (

        <form
            onSubmit={handleSubmit}
            className="space-y-7"
        >

            {/* ERROR MESSAGE */}

            {error && (

                <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

                    <AlertCircle
                        size={19}
                        className="shrink-0"
                    />

                    <p className="flex-1">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() => setError("")}
                    >
                        <X size={17} />
                    </button>

                </div>

            )}

            {/* =================================
                1. BASIC INFORMATION
            ================================== */}

            <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-7">

                <SectionHeader
                    icon={BookOpen}
                    title="Basic Information"
                    description="Enter the primary information about your eBook."
                />

                <div className="space-y-5">

                    <InputField
                        label="eBook Title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter eBook title"
                        required
                        maxLength={200}
                    />

                    <div>

                        <label className="mb-2 block text-sm font-semibold text-[#252B29]">
                            Description
                            <span className="text-red-500"> *</span>
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={5}
                            maxLength={5000}
                            required
                            placeholder="Write a detailed description of the eBook..."
                            className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#173D35] focus:ring-1 focus:ring-[#173D35]"
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {formData.description.length}/5000
                        </p>

                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">

                        <div>

                            <label className="mb-2 block text-sm font-semibold text-[#252B29]">
                                Category
                                <span className="text-red-500"> *</span>
                            </label>

                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#173D35]"
                            >

                                <option value="">
                                    Select category
                                </option>

                                {CATEGORIES.map((category) => (

                                    <option
                                        key={category}
                                        value={category}
                                    >
                                        {category}
                                    </option>

                                ))}

                            </select>

                        </div>

                        <InputField
                            label="Language"
                            name="language"
                            value={formData.language}
                            onChange={handleChange}
                            placeholder="English"
                        />

                    </div>

                </div>

            </section>

            {/* =================================
                2. AUTHOR INFORMATION
            ================================== */}

            <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-7">

                <SectionHeader
                    icon={UserRound}
                    title="Author Information"
                    description="Provide details about the eBook author."
                />

                <div className="space-y-5">

                    <InputField
                        label="Author Name"
                        name="name"
                        value={formData.author.name}
                        onChange={handleAuthorChange}
                        placeholder="Full name of author"
                        required
                    />

                    <div className="grid gap-5 sm:grid-cols-2">

                        <InputField
                            label="Designation"
                            name="designation"
                            value={formData.author.designation}
                            onChange={handleAuthorChange}
                            placeholder="e.g. Professor, Researcher"
                        />

                        <InputField
                            label="Institution"
                            name="institution"
                            value={formData.author.institution}
                            onChange={handleAuthorChange}
                            placeholder="University or organization"
                        />

                    </div>

                    <div>

                        <label className="mb-2 block text-sm font-semibold text-[#252B29]">
                            Author Biography
                        </label>

                        <textarea
                            name="bio"
                            value={formData.author.bio}
                            onChange={handleAuthorChange}
                            rows={3}
                            placeholder="Short professional biography..."
                            className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#173D35]"
                        />

                    </div>

                    {/* AUTHOR IMAGE */}

                    <div>

                        <label className="mb-3 block text-sm font-semibold text-[#252B29]">
                            Author Photograph
                        </label>

                        <div className="flex flex-wrap items-center gap-5">

                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-[#F2F1EC]">

                                {authorPreview ? (

                                    <img
                                        src={authorPreview}
                                        alt="Author preview"
                                        className="h-full w-full object-cover"
                                    />

                                ) : (

                                    <UserRound
                                        size={35}
                                        className="text-gray-400"
                                    />

                                )}

                            </div>

                            <div>

                                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#173D35] px-4 py-2.5 text-sm font-semibold text-[#173D35] transition hover:bg-[#E9F0EC]">

                                    <Upload size={16} />

                                    Upload Photograph

                                    <input
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                        onChange={handleAuthorImageChange}
                                        className="hidden"
                                    />

                                </label>

                                <p className="mt-2 text-xs text-gray-400">
                                    JPG, PNG or WEBP · Maximum 3 MB
                                </p>

                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* =================================
                3. PUBLICATION DETAILS
            ================================== */}

            <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-7">

                <SectionHeader
                    icon={FileText}
                    title="Publication Details"
                    description="Add publication date, publisher and identification information."
                />

                <div className="grid gap-5 sm:grid-cols-2">

                    <InputField
                        label="Publisher"
                        name="publisher"
                        value={formData.publisher}
                        onChange={handleChange}
                        placeholder="Publisher name"
                    />

                    {/* PUBLICATION DATE */}

                    <div>

                        <label className="mb-2 block text-sm font-semibold text-[#252B29]">
                            Publication Date
                            <span className="ml-1 text-red-500">*</span>
                        </label>

                        <input
                            type="date"
                            name="publicationDate"
                            value={formData.publicationDate}
                            onChange={handleChange}
                            max={formatDateForInput(new Date())}
                            required
                            className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#173D35] focus:ring-1 focus:ring-[#173D35]"
                        />

                        <p className="mt-1 text-xs text-gray-400">
                            Select the actual publication date. Past dates are allowed.
                        </p>

                    </div>

                    {/* AUTOMATIC PUBLICATION YEAR */}

                    <div>

                        <label className="mb-2 block text-sm font-semibold text-[#252B29]">
                            Publication Year
                        </label>

                        <input
                            type="number"
                            value={formData.publicationYear}
                            readOnly
                            placeholder="Automatically generated"
                            className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 outline-none"
                        />

                        <p className="mt-1 text-xs text-gray-400">
                            Automatically generated from publication date.
                        </p>

                    </div>

                    <InputField
                        label="ISBN"
                        name="isbn"
                        value={formData.isbn}
                        onChange={handleChange}
                        placeholder="Enter ISBN"
                    />

                    <InputField
                        label="DOI"
                        name="doi"
                        value={formData.doi}
                        onChange={handleChange}
                        placeholder="Enter DOI if available"
                    />

                </div>

            </section>

            {/* =================================
                4. KEYWORDS
            ================================== */}

            <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-7">

                <SectionHeader
                    icon={Plus}
                    title="Keywords"
                    description="Add keywords to improve eBook discoverability."
                />

                <div className="flex gap-2">

                    <input
                        type="text"
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                        onKeyDown={(e) => {

                            if (e.key === "Enter") {
                                e.preventDefault();
                                addKeyword();
                            }

                        }}
                        placeholder="Enter a keyword"
                        className="min-w-0 flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#173D35]"
                    />

                    <button
                        type="button"
                        onClick={addKeyword}
                        className="flex items-center gap-2 rounded-lg bg-[#173D35] px-4 text-sm font-semibold text-white hover:bg-[#24574A]"
                    >

                        <Plus size={17} />

                        Add

                    </button>

                </div>

                <p className="mt-2 text-xs text-gray-400">
                    Press Enter or click Add. Duplicate keywords are ignored.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">

                    {formData.keywords
                        .split(",")
                        .map((keyword) => keyword.trim())
                        .filter(Boolean)
                        .map((keyword, index) => (

                            <span
                                key={`${keyword}-${index}`}
                                className="inline-flex items-center gap-2 rounded-full bg-[#E9F0EC] px-3 py-2 text-xs font-medium text-[#173D35]"
                            >

                                {keyword}

                                <button
                                    type="button"
                                    onClick={() => removeKeyword(keyword)}
                                    aria-label={`Remove ${keyword}`}
                                >
                                    <X size={13} />
                                </button>

                            </span>

                        ))}

                </div>

            </section>

            {/* =================================
                5. COVER IMAGE
            ================================== */}

            <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-7">

                <SectionHeader
                    icon={ImageIcon}
                    title="eBook Cover"
                    description="Upload the cover image displayed in the digital library."
                />

                <div className="flex flex-wrap items-start gap-6">

                    <div className="flex h-56 w-40 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-[#F2F1EC]">

                        {coverPreview ? (

                            <img
                                src={coverPreview}
                                alt="eBook cover preview"
                                className="h-full w-full object-cover"
                            />

                        ) : (

                            <div className="flex flex-col items-center gap-2 text-gray-400">

                                <ImageIcon size={35} />

                                <span className="text-xs">
                                    Cover Preview
                                </span>

                            </div>

                        )}

                    </div>

                    <div className="pt-3">

                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#173D35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24574A]">

                            <Upload size={17} />

                            Upload Cover

                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={handleCoverChange}
                                className="hidden"
                            />

                        </label>

                        <p className="mt-3 text-xs text-gray-400">
                            JPG, PNG or WEBP
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                            Maximum size: 5 MB
                        </p>

                        {coverFile && (

                            <p className="mt-3 text-sm font-medium text-green-700">
                                {coverFile.name}
                            </p>

                        )}

                    </div>

                </div>

            </section>

            {/* =================================
                6. PDF UPLOAD
            ================================== */}

            <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-7">

                <SectionHeader
                    icon={FileText}
                    title="eBook PDF"
                    description="Upload the complete eBook document."
                />

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-[#FAF9F6] px-5 py-10 text-center transition hover:border-[#173D35] hover:bg-[#E9F0EC]/40">

                    <div className="mb-4 rounded-full bg-[#E9F0EC] p-4 text-[#173D35]">
                        <Upload size={27} />
                    </div>

                    <p className="text-sm font-semibold text-[#173D35]">
                        Click to upload eBook PDF
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                        PDF only · Maximum 30 MB
                    </p>

                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handlePdfChange}
                        className="hidden"
                    />

                </label>

                {(pdfFile || pdfName || initialData?.pdf?.url) && (

                    <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-green-100 bg-green-50 p-4">

                        <div className="flex min-w-0 items-center gap-3">

                            <FileText
                                size={23}
                                className="shrink-0 text-green-700"
                            />

                            <div className="min-w-0">

                                <p className="truncate text-sm font-semibold text-green-800">

                                    {pdfFile?.name ||
                                        pdfName ||
                                        initialData?.pdf?.url?.split("/").pop() ||
                                        "Existing PDF"}

                                </p>

                                <p className="text-xs text-green-600">

                                    {pdfFile
                                        ? `${(pdfFile.size / (1024 * 1024)).toFixed(2)} MB`
                                        : "Existing PDF document"}

                                </p>

                            </div>

                        </div>

                        {pdfFile && (

                            <button
                                type="button"
                                onClick={() => {
                                    setPdfFile(null);
                                    setPdfName("");
                                }}
                                className="shrink-0 text-red-500 hover:text-red-700"
                                aria-label="Remove selected PDF"
                            >
                                <X size={18} />
                            </button>

                        )}

                    </div>

                )}

                {isEditing && !pdfFile && (

                    <p className="mt-3 text-xs text-gray-500">
                        Leave this field unchanged to keep the existing PDF.
                    </p>

                )}

            </section>

            {/* =================================
                7. PUBLISHING SETTINGS
            ================================== */}

            <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-7">

                <SectionHeader
                    icon={Star}
                    title="Publishing Settings"
                    description="Control the visibility and featured status of this eBook."
                />

                <div className="grid gap-5 sm:grid-cols-2">

                    <div>

                        <label className="mb-2 block text-sm font-semibold text-[#252B29]">
                            Publication Status
                        </label>

                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#173D35]"
                        >

                            <option value="Draft">
                                Draft
                            </option>

                            <option value="Published">
                                Published
                            </option>

                        </select>

                    </div>

                    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3">

                        <div className="flex items-center gap-3">

                            <Star
                                size={20}
                                className="text-[#B89B64]"
                            />

                            <div>

                                <p className="text-sm font-semibold text-[#252B29]">
                                    Featured eBook
                                </p>

                                <p className="text-xs text-gray-400">
                                    Highlight this publication
                                </p>

                            </div>

                        </div>

                        <input
                            type="checkbox"
                            name="isFeatured"
                            checked={formData.isFeatured}
                            onChange={handleChange}
                            className="h-5 w-5 accent-[#173D35]"
                        />

                    </label>

                </div>

            </section>

            {/* =================================
                SUBMIT BUTTON
            ================================== */}

            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                <button
                    type="button"
                    onClick={() => window.history.back()}
                    disabled={loading}
                    className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#173D35] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#24574A] disabled:cursor-not-allowed disabled:opacity-60"
                >

                    {loading ? (

                        <>
                            <Loader2
                                size={18}
                                className="animate-spin"
                            />

                            Saving...
                        </>

                    ) : (

                        <>
                            <Save size={18} />

                            {submitLabel}
                        </>

                    )}

                </button>

            </div>

        </form>

    );

};

export default EbookForm;