import axios from "axios";

// ==========================================
// API CONFIGURATION
// ==========================================

const API_URL = (
    import.meta.env.VITE_API_URL || "https://imrj.onrender.com"
).replace(/\/+$/, "");

 const EBOOK_API = `${API_URL}/api/ebooks`;

// Ebook uploads include one or more files sent to Cloudinary, so allow
// more time than a typical JSON API request.
const REQUEST_TIMEOUT = 120000;


// ==========================================
// AXIOS INSTANCE
// ==========================================

const ebookAPI = axios.create({
    baseURL: EBOOK_API,
    timeout: REQUEST_TIMEOUT,
    headers: {
        Accept: "application/json",
    },
});


// ==========================================
// AUTHENTICATION
// ==========================================

const getAuthHeaders = () => {
    const token = localStorage.getItem("imrj_admin_token");

    if (!token) {
        throw new Error("Admin authentication required. Please log in.");
    }

    return {
        Authorization: `Bearer ${token}`,
    };
};


// ==========================================
// ERROR HANDLING
// ==========================================

const handleError = (error) => {
    if (error.response) {
        const message =
            error.response.data?.message ||
            error.response.data?.error ||
            "Something went wrong.";

        throw new Error(message);
    }

    if (error.code === "ECONNABORTED") {
        throw new Error("Request timed out. Please try again.");
    }

    if (!error.response && error.request) {
        throw new Error(
            "Unable to connect to the server. Please check your internet connection."
        );
    }

    throw new Error(error.message || "An unexpected error occurred.");
};


// ==========================================
// FORM DATA BUILDER
// ==========================================

const buildEbookFormData = (data) => {
    const formData = new FormData();

    const fields = [
        "title",
        "description",
        "category",
        "publisher",
        "publicationYear",
        "language",
        "isbn",
        "doi",
        "status",
        "isFeatured",
    ];

    fields.forEach((field) => {
        if (data[field] !== undefined && data[field] !== null) {
            formData.append(field, String(data[field]));
        }
    });

    // Author information
    if (data.author !== undefined && data.author !== null) {
        formData.append("author", JSON.stringify(data.author));
    }

    // Keywords
    if (data.keywords !== undefined && data.keywords !== null) {
        formData.append(
            "keywords",
            JSON.stringify(data.keywords)
        );
    }

    // PDF file
    if (data.ebook instanceof File) {
        formData.append("ebook", data.ebook);
    }

    // Cover image
    if (data.cover instanceof File) {
        formData.append("cover", data.cover);
    }

    // Author image
    if (data.authorImage instanceof File) {
        formData.append("authorImage", data.authorImage);
    }

    return formData;
};


// ==========================================
// PUBLIC EBOOK SERVICES
// ==========================================

/**
 * Get all published ebooks.
 *
 * Supports:
 * search, category, page, limit
 */

export const getPublishedEbooks = async (params = {}) => {
    try {
        const response = await ebookAPI.get("/", {
            params,
        });

        return response.data;
    } catch (error) {
        handleError(error);
    }
};


/**
 * Get a single ebook by ID.
 */

export const getEbookById = async (id) => {
    try {
        if (!id) {
            throw new Error("Ebook ID is required.");
        }

        const response = await ebookAPI.get(
            `/${encodeURIComponent(id)}`
        );

        return response.data;
    } catch (error) {
        handleError(error);
    }
};


// ==========================================
// ADMIN EBOOK SERVICES
// ==========================================

/**
 * Get all ebooks for admin dashboard.
 *
 * Supports:
 * search, category, status, page, limit
 */

export const getAllEbooks = async (params = {}) => {
    try {
        const response = await ebookAPI.get("/admin/all", {
            params,
            headers: getAuthHeaders(),
        });

        return response.data;
    } catch (error) {
        handleError(error);
    }
};


// ==========================================
// GET SINGLE EBOOK BY ID (ADMIN)
// ==========================================

export const getAdminEbookById = async (id) => {
    try {
        if (!id) {
            throw new Error("Ebook ID is required.");
        }

        const response = await ebookAPI.get(
            `/admin/${encodeURIComponent(id)}`,
            {
                headers: getAuthHeaders(),
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Get admin ebook by ID error:",
            error.response?.data || error.message
        );

        throw error;
    }
};


/**
 * Create a new ebook.
 *
 **/

export const createEbook = async (ebookData) => {
    try {
        const formData = buildEbookFormData(ebookData);

        const response = await ebookAPI.post(
            "/",
            formData,
            {
                headers: getAuthHeaders(),
            }
        );

        return response.data;
    } catch (error) {
        handleError(error);
    }
};


/**
 * Update an existing ebook.
 *
 * Only newly selected files are uploaded.
 * Existing files remain unchanged otherwise.
 */

export const updateEbook = async (id, ebookData) => {
    try {
        if (!id) {
            throw new Error("Ebook ID is required.");
        }

        const formData = buildEbookFormData(ebookData);

        const response = await ebookAPI.put(
            `/${encodeURIComponent(id)}`,
            formData,
            {
                headers: getAuthHeaders(),
            }
        );

        return response.data;
    } catch (error) {
        handleError(error);
    }
};


/**
 * Delete an ebook.
 */

export const deleteEbook = async (id) => {
    try {
        if (!id) {
            throw new Error("Ebook ID is required.");
        }

        const response = await ebookAPI.delete(
            `/${encodeURIComponent(id)}`,
            {
                headers: getAuthHeaders(),
            }
        );

        return response.data;
    } catch (error) {
        handleError(error);
    }
};


// ==========================================
// EBOOK STATUS MANAGEMENT
// ==========================================

export const updateEbookStatus = async (id, status) => {
    try {
        if (!id || !status) {
            throw new Error("Ebook ID and status are required.");
        }

        const response = await ebookAPI.patch(
            `/${encodeURIComponent(id)}/status`,
            { status },
            {
                headers: getAuthHeaders(),
            }
        );

        return response.data;
    } catch (error) {
        handleError(error);
    }
};


// ==========================================
// FEATURED EBOOK MANAGEMENT
// ==========================================


export const toggleFeaturedEbook = async (id, isFeatured) => {
    try {
        if (!id || typeof isFeatured !== "boolean") {
            throw new Error(
                "Ebook ID and a valid featured status are required."
            );
        }

        const response = await ebookAPI.patch(
            `/${encodeURIComponent(id)}/featured`,
            { isFeatured },
            {
                headers: getAuthHeaders(),
            }
        );

        return response.data;
    } catch (error) {
        handleError(error);
    }
};


// ==========================================
// DEFAULT EXPORT
// ==========================================

const ebookService = {
    getPublishedEbooks,
    getEbookById,
    getAllEbooks,
    createEbook,
    updateEbook,
    deleteEbook,
    updateEbookStatus,
    toggleFeaturedEbook,
};

export default ebookService;
