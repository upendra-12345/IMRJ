import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import EbookForm from "../../components/ebooks/EbookForm";
import { createEbook } from "../../services/ebookService";

import {
    ArrowLeft,
    BookOpen,
    CheckCircle,
    AlertCircle,
    X,
} from "lucide-react";


// ==========================================
// ADD EBOOK PAGE
// ==========================================

const AddEbook = () => {

    const navigate = useNavigate();

    // --------------------------------------
    // STATES
    // --------------------------------------

    const [loading, setLoading] = useState(false);

    const [notification, setNotification] = useState({
        type: "",
        message: "",
    });


    // --------------------------------------
    // CREATE EBOOK
    // --------------------------------------

    const handleCreateEbook = async (formData) => {

        if (loading) return;

        try {

            setLoading(true);

            setNotification({
                type: "",
                message: "",
            });

            // API REQUEST
            const response = await createEbook(formData);

            if (!response?.success) {
                throw new Error(
                    response?.message || "Unable to create eBook."
                );
            }

            // SUCCESS NOTIFICATION
            setNotification({
                type: "success",
                message:
                    response.message || "eBook created successfully!",
            });

            // REDIRECT AFTER SUCCESS
            setTimeout(() => {
                navigate("/admin/ebooks", {
                    replace: true,
                    state: {
                        message: "eBook created successfully!",
                    },
                });
            }, 1200);

        } catch (error) {

            setNotification({
                type: "error",
                message:
                    error.message || "Failed to create eBook.",
            });

            throw error;

        } finally {

            setLoading(false);

        }

    };


    // ======================================
    // RENDER
    // ======================================

    return (

        <div className="min-h-screen bg-[#FAF9F6] px-4 py-6 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-5xl">

                {/* =================================
                    HEADER
                ================================== */}

                <div className="mb-7">

                    <Link
                        to="/admin/ebooks"
                        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#173D35]"
                    >

                        <ArrowLeft size={17} />

                        Back to Manage eBooks

                    </Link>


                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-[#E9F0EC] p-3 text-[#173D35]">

                            <BookOpen size={25} />

                        </div>


                        <div>

                            <p className="text-xs font-semibold uppercase tracking-wider text-[#B89B64]">
                                IMRJ Digital Library
                            </p>

                            <h1 className="mt-1 text-2xl font-bold text-[#173D35] sm:text-3xl">
                                Add New eBook
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                Add a new publication to the IMRJ digital library.
                            </p>

                        </div>

                    </div>

                </div>


                {/* =================================
                    NOTIFICATION
                ================================== */}

                {notification.message && (

                    <div
                        role="alert"
                        className={`mb-6 flex items-start justify-between gap-3 rounded-xl border p-4 ${
                            notification.type === "success"
                                ? "border-green-200 bg-green-50 text-green-800"
                                : "border-red-200 bg-red-50 text-red-700"
                        }`}
                    >

                        <div className="flex items-start gap-3">

                            {notification.type === "success" ? (

                                <CheckCircle
                                    size={20}
                                    className="shrink-0"
                                />

                            ) : (

                                <AlertCircle
                                    size={20}
                                    className="shrink-0"
                                />

                            )}

                            <p className="text-sm font-medium">
                                {notification.message}
                            </p>

                        </div>


                        <button
                            type="button"
                            onClick={() =>
                                setNotification({
                                    type: "",
                                    message: "",
                                })
                            }
                            aria-label="Dismiss notification"
                        >

                            <X size={18} />

                        </button>

                    </div>

                )}


                {/* =================================
                    EBOOK FORM
                ================================== */}

                <div className="rounded-2xl">

                    <EbookForm
                        onSubmit={handleCreateEbook}
                        submitLabel="Create eBook"
                        loading={loading}
                    />

                </div>


                {/* =================================
                    FOOTER NOTE
                ================================== */}

                <div className="mt-6 rounded-xl border border-[#EAE9E2] bg-white p-4">

                    <p className="text-xs leading-6 text-gray-500">

                        <strong className="text-[#173D35]">
                            Important:
                        </strong>

                        {" "}Ensure that the uploaded PDF contains the complete
                        publication and that the author and publication
                        information is accurate before publishing.

                    </p>

                </div>

            </div>

        </div>

    );

};

export default AddEbook;