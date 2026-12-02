import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    // =================================
    // SUBMISSION INFORMATION
    // =================================

    submissionId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    authorName: {
      type: String,
      required: true,
      trim: true,
    },

    authors: {
      type: mongoose.Schema.Types.Mixed,
      default: undefined,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    institution: {
      type: String,
      trim: true,
      default: "",
    },

    authorInstitution: {
      type: String,
      trim: true,
      default: "",
    },

    department: {
      type: String,
      trim: true,
      default: "",
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    // =================================
    // RESEARCH INFORMATION
    // =================================

    abstract: {
      type: String,
      required: true,
      trim: true,
    },

    keywords: {
      type: String,
      required: true,
      trim: true,
    },

    // =================================
    // CLOUDINARY MANUSCRIPT FILE
    // =================================

    paperFile: {
      originalName: {
        type: String,
        required: true,
      },

      publicId: {
        type: String,
        required: true,
      },

      storedName: {
        type: String,
        required: true,
      },

      path: {
        type: String,
        required: true,
      },

      url: {
        type: String,
        required: true,
      },

      mimetype: {
        type: String,
        default: "application/pdf",
      },

      size: {
        type: Number,
      },

      resourceType: {
        type: String,
        default: "raw",
      },

      format: {
        type: String,
        default: "pdf",
      },
    },

    // =================================
    // SUBMISSION STATUS
    // =================================

    status: {
      type: String,

      enum: [
        "Pending",
        "Under Review",
        "Revision Required",
        "Accepted",
        "Rejected",
      ],

      default: "Pending",
    },

    // =================================
    // PUBLICATION INFORMATION
    // =================================

    publishedAt: {
      type: Date,
      default: null,
    },

    publicationDate: {
      type: Date,
      default: null,
    },

    volume: {
      type: String,
      default: "",
    },

    issue: {
      type: String,
      default: "",
    },

    doi: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// ==========================================
// DATABASE INDEXES
// ==========================================

// Current Issue and Archives
submissionSchema.index({
  status: 1,
  publishedAt: -1,
});

// Admin dashboard listing
submissionSchema.index({
  createdAt: -1,
  _id: -1,
});

// Admin status filtering and sorting
submissionSchema.index({
  status: 1,
  createdAt: -1,
});

// Submission ID lookup
// Already indexed automatically because unique: true

const Submission = mongoose.model(
  "Submission",
  submissionSchema
);

export default Submission;