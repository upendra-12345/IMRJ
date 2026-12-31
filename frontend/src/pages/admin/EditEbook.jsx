import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  BookOpen,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import EbookForm from "../../components/ebooks/EbookForm";

import {
  getAdminEbookById,
  updateEbook,
} from "../../services/ebookService";

// ==========================================
// DATE HELPER
// ==========================================

const formatDateForInput = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  // Use local date components to avoid timezone shifts.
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
// COMPONENT
// ==========================================

const EditEbook = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ebook, setEbook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // FETCH EXISTING EBOOK
  // ==========================================

  useEffect(() => {
    const fetchEbook = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminEbookById(id);

        const ebookData =
          response?.ebook ||
          response?.data?.ebook ||
          response?.data;

        if (!ebookData || !ebookData._id) {
          throw new Error("eBook details could not be found.");
        }

        // Preserve original publication information.
        const formattedEbook = {
          ...ebookData,

          publicationDate: formatDateForInput(
            ebookData.publicationDate
          ),

          publicationYear:
            ebookData.publicationYear ||
            (
              ebookData.publicationDate
                ? new Date(
                    ebookData.publicationDate
                  ).getFullYear()
                : ""
            ),
        };

        setEbook(formattedEbook);

      } catch (err) {
        setError(
          err.message ||
          "Unable to load eBook details. Please try again."
        );

      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEbook();
    }
  }, [id]);

  // ==========================================
  // UPDATE EBOOK
  // ==========================================

  const handleUpdate = async (formData) => {
    try {
      setError("");
      setSuccess("");

      let safeFormData = formData;

      // Preserve existing publication date if
      // the form does not submit a replacement.

      if (formData instanceof FormData) {

        const submittedDate =
          formData.get("publicationDate");

        if (
          !submittedDate ||
          !String(submittedDate).trim()
        ) {
          formData.set(
            "publicationDate",
            ebook.publicationDate
          );
        }

        safeFormData = formData;

      } else {

        safeFormData = {
          ...formData,

          publicationDate:
            formData.publicationDate ||
            ebook.publicationDate,
        };
      }

      const response = await updateEbook(
        id,
        safeFormData
      );

      if (!response?.success) {
        throw new Error(
          response?.message ||
          "Failed to update eBook."
        );
      }

      setSuccess("eBook updated successfully!");

      setTimeout(() => {
        navigate("/admin/ebooks");
      }, 1200);

    } catch (err) {
      setError(
        err.message ||
        "Something went wrong while updating the eBook."
      );

      throw err;
    }
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">

        <LoaderCircle className="w-10 h-10 text-[#24574A] animate-spin" />

        <p className="mt-4 text-gray-600 font-medium">
          Loading eBook details...
        </p>

      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (!ebook) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">

        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />

        <h2 className="text-xl font-semibold text-[#173D35]">
          Unable to Load eBook
        </h2>

        <p className="text-gray-500 mt-2 text-center max-w-md">
          {error || "The requested eBook does not exist."}
        </p>

        <Link
          to="/admin/ebooks"
          className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#173D35] text-white hover:bg-[#24574A] transition"
        >
          <ArrowLeft size={18} />
          Back to eBooks
        </Link>

      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">

      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

        <div>

          <Link
            to="/admin/ebooks"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#24574A] mb-4 transition"
          >
            <ArrowLeft size={16} />
            Back to eBooks
          </Link>

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-xl bg-[#EAF0EC] flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-[#24574A]" />
            </div>

            <div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#173D35]">
                Edit eBook
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                Update eBook information and publication details.
              </p>

            </div>

          </div>

        </div>

        <span
          className={`inline-flex w-fit px-4 py-2 rounded-full text-sm font-medium ${
            ebook.status === "Published"
              ? "bg-green-100 text-green-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {ebook.status || "Draft"}
        </span>

      </div>

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="mb-6 flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">

          <CheckCircle size={20} />

          <p className="text-sm font-medium">
            {success}
          </p>

        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="mb-6 flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">

          <AlertCircle size={20} />

          <p className="text-sm font-medium">
            {error}
          </p>

        </div>
      )}

      {/* EBOOK FORM */}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-8">

        <EbookForm
          initialData={ebook}
          onSubmit={handleUpdate}
          isEditing={true}
        />

      </div>

    </div>
  );
};

export default EditEbook;