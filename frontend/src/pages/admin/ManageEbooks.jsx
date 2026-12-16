import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getAllEbooks,
    deleteEbook,
    updateEbookStatus,
    toggleFeaturedEbook,
} from "../../services/ebookService";

import {
    Search,
    Plus,
    BookOpen,
    Edit3,
    Trash2,
    Star,
    ChevronLeft,
    ChevronRight,
    Loader2,
    RefreshCw,
    AlertCircle,
    X,
    Filter,
    Eye,
    FileText,
} from "lucide-react";


// ==========================================
// CONSTANTS
// ==========================================

const ITEMS_PER_PAGE = 15;

const STATUS_OPTIONS = ["All", "Published", "Draft"];


// ==========================================
// HELPERS
// ==========================================

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};


// ==========================================
// MAIN COMPONENT
// ==========================================

const ManageEbooks = () => {

    const navigate = useNavigate();

    // --------------------------------------
    // STATES
    // --------------------------------------

    const [ebooks, setEbooks] = useState([]);

    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: ITEMS_PER_PAGE,
        totalPages: 1,
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [categoryFilter, setCategoryFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    const [error, setError] = useState("");

    const [deleteTarget, setDeleteTarget] = useState(null);


    // --------------------------------------
    // FETCH EBOOKS
    // --------------------------------------

    const fetchEbooks = useCallback(async (page = 1) => {

        try {
            setLoading(true);
            setError("");

            const params = {
                page,
                limit: ITEMS_PER_PAGE,
            };

            if (search.trim()) {
                params.search = search.trim();
            }

            if (statusFilter !== "All") {
                params.status = statusFilter;
            }

            if (categoryFilter !== "All") {
                params.category = categoryFilter;
            }

            const response = await getAllEbooks(params);

            setEbooks(response.ebooks || []);

            setPagination(
                response.pagination || {
                    total: 0,
                    page: 1,
                    limit: ITEMS_PER_PAGE,
                    totalPages: 1,
                }
            );

        } catch (err) {

            setError(
                err.message || "Unable to load eBooks."
            );

        } finally {
            setLoading(false);
        }

    }, [search, statusFilter, categoryFilter]);


    // --------------------------------------
    // INITIAL LOAD + FILTER CHANGES
    // --------------------------------------

    useEffect(() => {

        const timer = setTimeout(() => {
            fetchEbooks(1);
        }, 350);

        return () => clearTimeout(timer);

    }, [fetchEbooks]);


    // --------------------------------------
    // REFRESH
    // --------------------------------------

    const handleRefresh = () => {
        fetchEbooks(pagination.page);
    };


    // --------------------------------------
    // DELETE EBOOK
    // --------------------------------------

    const handleDelete = async () => {

        if (!deleteTarget) return;

        try {

            setActionLoading(deleteTarget._id);

            await deleteEbook(deleteTarget._id);

            setDeleteTarget(null);

            const remainingItems = ebooks.length - 1;

            const nextPage =
                remainingItems === 0 && pagination.page > 1
                    ? pagination.page - 1
                    : pagination.page;

            await fetchEbooks(nextPage);

        } catch (err) {

            setError(err.message || "Failed to delete eBook.");

        } finally {

            setActionLoading(null);

        }
    };


    // --------------------------------------
    // UPDATE STATUS
    // --------------------------------------

    const handleStatusChange = async (ebook) => {

        const newStatus =
            ebook.status === "Published"
                ? "Draft"
                : "Published";

        try {

            setActionLoading(ebook._id);

            await updateEbookStatus(
                ebook._id,
                newStatus
            );

            await fetchEbooks(pagination.page);

        } catch (err) {

            setError(
                err.message || "Unable to update eBook status."
            );

        } finally {

            setActionLoading(null);

        }
    };


    // --------------------------------------
    // TOGGLE FEATURED
    // --------------------------------------

    const handleFeaturedToggle = async (ebook) => {

        try {

            setActionLoading(ebook._id);

            await toggleFeaturedEbook(
                ebook._id,
                !ebook.isFeatured
            );

            await fetchEbooks(pagination.page);

        } catch (err) {

            setError(
                err.message || "Unable to update featured status."
            );

        } finally {

            setActionLoading(null);

        }
    };


    // --------------------------------------
    // CATEGORY OPTIONS
    // --------------------------------------

    const categories = [
        ...new Set(
            ebooks
                .map((ebook) => ebook.category)
                .filter(Boolean)
        ),
    ];


    // ======================================
    // RENDER
    // ======================================

    return (

        <div className="min-h-screen bg-[#FAF9F6] p-4 sm:p-6 lg:p-8">

            {/* HEADER */}

            <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                <div>

                    <div className="mb-2 flex items-center gap-2 text-sm text-[#B89B64]">

                        <BookOpen size={16} />

                        <span className="font-medium">
                            IMRJ Administration
                        </span>

                    </div>

                    <h1 className="text-2xl font-bold text-[#173D35] sm:text-3xl">
                        Manage eBooks
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage, publish and organize your journal's digital library.
                    </p>

                </div>


                <div className="flex flex-wrap gap-3">

                    <button
                        onClick={handleRefresh}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />

                        Refresh
                    </button>


                    <button
                        onClick={() => navigate("/admin/ebooks/add")}
                        className="flex items-center gap-2 rounded-lg bg-[#173D35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24574A]"
                    >
                        <Plus size={18} />

                        Add eBook
                    </button>

                </div>

            </div>


            {/* STATISTICS */}

            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-gray-500">
                                Total eBooks
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-[#173D35]">
                                {pagination.total}
                            </h2>
                        </div>

                        <div className="rounded-xl bg-[#E9F0EC] p-3 text-[#173D35]">
                            <BookOpen size={23} />
                        </div>

                    </div>

                </div>


                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-gray-500">
                                Published
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-green-700">
                                {ebooks.filter(
                                    (ebook) => ebook.status === "Published"
                                ).length}
                            </h2>
                        </div>

                        <div className="rounded-xl bg-green-50 p-3 text-green-700">
                            <Eye size={23} />
                        </div>

                    </div>

                </div>


                <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm text-gray-500">
                                Featured
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-[#B89B64]">
                                {ebooks.filter(
                                    (ebook) => ebook.isFeatured
                                ).length}
                            </h2>
                        </div>

                        <div className="rounded-xl bg-amber-50 p-3 text-[#B89B64]">
                            <Star size={23} />
                        </div>

                    </div>

                </div>

            </div>


            {/* SEARCH AND FILTERS */}

            <div className="mb-6 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">

                <div className="flex flex-col gap-4 lg:flex-row">

                    {/* SEARCH */}

                    <div className="relative flex-1">

                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            placeholder="Search by title, author or keyword..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#173D35] focus:ring-1 focus:ring-[#173D35]"
                        />

                    </div>


                    {/* STATUS FILTER */}

                    <div className="relative">

                        <Filter
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-3 pl-9 pr-8 text-sm outline-none focus:border-[#173D35] sm:w-44"
                        >

                            {STATUS_OPTIONS.map((status) => (

                                <option key={status} value={status}>
                                    {status === "All" ? "All Status" : status}
                                </option>

                            ))}

                        </select>

                    </div>


                    {/* CATEGORY FILTER */}

                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#173D35] sm:w-52"
                    >

                        <option value="All">
                            All Categories
                        </option>

                        {categories.map((category) => (

                            <option key={category} value={category}>
                                {category}
                            </option>

                        ))}

                    </select>

                </div>

            </div>


            {/* ERROR MESSAGE */}

            {error && (

                <div className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

                    <div className="flex items-center gap-2">
                        <AlertCircle size={18} />

                        {error}
                    </div>

                    <button
                        onClick={() => setError("")}
                        aria-label="Dismiss error"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}


            {/* EBOOK TABLE */}

            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">

                    <h2 className="font-semibold text-[#173D35]">
                        eBook Library
                    </h2>

                    <span className="text-xs text-gray-500">
                        {pagination.total} records
                    </span>

                </div>


                {loading ? (

                    <div className="flex min-h-64 flex-col items-center justify-center gap-3">

                        <Loader2
                            size={30}
                            className="animate-spin text-[#173D35]"
                        />

                        <p className="text-sm text-gray-500">
                            Loading eBooks...
                        </p>

                    </div>

                ) : ebooks.length === 0 ? (

                    <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">

                        <BookOpen
                            size={42}
                            className="mb-4 text-gray-300"
                        />

                        <h3 className="font-semibold text-gray-700">
                            No eBooks found
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Try changing your search or filters.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[950px] text-left">

                            <thead className="bg-[#F8F8F5] text-xs uppercase tracking-wide text-gray-500">

                                <tr>

                                    <th className="px-5 py-4">
                                        eBook
                                    </th>

                                    <th className="px-5 py-4">
                                        Category
                                    </th>

                                    <th className="px-5 py-4">
                                        Date Added
                                    </th>

                                    <th className="px-5 py-4">
                                        Status
                                    </th>

                                    <th className="px-5 py-4 text-center">
                                        Featured
                                    </th>

                                    <th className="px-5 py-4 text-center">
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody className="divide-y divide-gray-100">

                                {ebooks.map((ebook) => (

                                    <tr
                                        key={ebook._id}
                                        className="transition hover:bg-[#FAF9F6]"
                                    >

                                        {/* EBOOK DETAILS */}

                                        <td className="px-5 py-4">

                                            <div className="flex items-center gap-3">

                                                <div className="h-16 w-12 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-gray-100">

                                                    {ebook.coverImage?.url ? (

                                                        <img
                                                            src={ebook.coverImage.url}
                                                            alt={ebook.title}
                                                            className="h-full w-full object-cover"
                                                        />

                                                    ) : (

                                                        <div className="flex h-full items-center justify-center text-gray-400">
                                                            <FileText size={20} />
                                                        </div>

                                                    )}

                                                </div>


                                                <div className="max-w-xs">

                                                    <p className="line-clamp-2 text-sm font-semibold text-[#173D35]">
                                                        {ebook.title}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {ebook.author?.name || "Unknown Author"}
                                                    </p>

                                                </div>

                                            </div>

                                        </td>


                                        {/* CATEGORY */}

                                        <td className="px-5 py-4">

                                            <span className="rounded-md bg-gray-100 px-3 py-1.5 text-xs text-gray-600">
                                                {ebook.category || "Uncategorized"}
                                            </span>

                                        </td>


                                        {/* DATE */}

                                        <td className="px-5 py-4 text-sm text-gray-500">
                                            {formatDate(ebook.createdAt)}
                                        </td>


                                        {/* STATUS */}

                                        <td className="px-5 py-4">

                                            <button
                                                onClick={() => handleStatusChange(ebook)}
                                                disabled={actionLoading === ebook._id}
                                                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                                                    ebook.status === "Published"
                                                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                                }`}
                                            >

                                                {actionLoading === ebook._id
                                                    ? "Updating..."
                                                    : ebook.status}

                                            </button>

                                        </td>


                                        {/* FEATURED */}

                                        <td className="px-5 py-4 text-center">

                                            <button
                                                onClick={() => handleFeaturedToggle(ebook)}
                                                disabled={actionLoading === ebook._id}
                                                aria-label="Toggle featured"
                                                title="Toggle featured status"
                                                className="rounded-lg p-2 transition hover:bg-amber-50 disabled:opacity-50"
                                            >

                                                <Star
                                                    size={19}
                                                    className={
                                                        ebook.isFeatured
                                                            ? "fill-[#B89B64] text-[#B89B64]"
                                                            : "text-gray-300"
                                                    }
                                                />

                                            </button>

                                        </td>


                                        {/* ACTIONS */}

                                        <td className="px-5 py-4">

                                            <div className="flex items-center justify-center gap-2">

                                                <button
                                                    onClick={() => navigate(`/admin/ebooks/edit/${ebook._id}`)}
                                                    title="Edit eBook"
                                                    className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                                                >
                                                    <Edit3 size={17} />
                                                </button>


                                                <button
                                                    onClick={() => setDeleteTarget(ebook)}
                                                    title="Delete eBook"
                                                    disabled={actionLoading === ebook._id}
                                                    className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}


                {/* PAGINATION */}

                {!loading && pagination.totalPages > 1 && (

                    <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row">

                        <p className="text-sm text-gray-500">

                            Page {pagination.page} of {pagination.totalPages}

                            <span className="ml-2">
                                ({pagination.total} total eBooks)
                            </span>

                        </p>


                        <div className="flex items-center gap-2">

                            <button
                                disabled={pagination.page <= 1}
                                onClick={() => fetchEbooks(pagination.page - 1)}
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={18} />
                            </button>


                            <span className="min-w-10 text-center text-sm font-medium text-[#173D35]">
                                {pagination.page}
                            </span>


                            <button
                                disabled={pagination.page >= pagination.totalPages}
                                onClick={() => fetchEbooks(pagination.page + 1)}
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={18} />
                            </button>

                        </div>

                    </div>

                )}

            </div>


            {/* DELETE CONFIRMATION MODAL */}

            {deleteTarget && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                        <div className="mb-5 flex items-center justify-between">

                            <div className="rounded-full bg-red-100 p-3 text-red-600">
                                <Trash2 size={23} />
                            </div>

                            <button
                                onClick={() => setDeleteTarget(null)}
                                className="text-gray-400 hover:text-gray-700"
                                aria-label="Close dialog"
                            >
                                <X size={21} />
                            </button>

                        </div>


                        <h3 className="text-xl font-bold text-[#173D35]">
                            Delete eBook?
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-gray-500">

                            Are you sure you want to delete

                            <strong className="text-gray-800">
                                {" "}{deleteTarget.title}
                            </strong>

                            ? This action cannot be undone.

                        </p>


                        <div className="mt-7 flex justify-end gap-3">

                            <button
                                onClick={() => setDeleteTarget(null)}
                                disabled={actionLoading === deleteTarget._id}
                                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                            >
                                Cancel
                            </button>


                            <button
                                onClick={handleDelete}
                                disabled={actionLoading === deleteTarget._id}
                                className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                            >

                                {actionLoading === deleteTarget._id ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <Trash2 size={16} />
                                )}

                                Delete

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

};

export default ManageEbooks;