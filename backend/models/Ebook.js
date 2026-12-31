import mongoose from "mongoose";

// ==========================================
// AUTHOR SCHEMA
// ==========================================

const authorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Author name is required."],
      trim: true,
      maxlength: [150, "Author name cannot exceed 150 characters."],
    },

    image: {
      url: {
        type: String,
        trim: true,
        default: "",
      },

      publicId: {
        type: String,
        trim: true,
        default: "",
      },
    },

    designation: {
      type: String,
      trim: true,
      maxlength: [150, "Designation cannot exceed 150 characters."],
      default: "",
    },

    institution: {
      type: String,
      trim: true,
      maxlength: [200, "Institution cannot exceed 200 characters."],
      default: "",
    },

    bio: {
      type: String,
      trim: true,
      maxlength: [2000, "Author bio cannot exceed 2000 characters."],
      default: "",
    },
  },
  {
    _id: false,
  }
);

// ==========================================
// IMAGE SCHEMA
// ==========================================

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      trim: true,
      default: "",
    },

    publicId: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    _id: false,
  }
);

// ==========================================
// PDF SCHEMA
// ==========================================

const pdfSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, "eBook PDF is required."],
      trim: true,
    },

    publicId: {
      type: String,
      required: [true, "PDF public ID is required."],
      trim: true,
    },

    format: {
      type: String,
      enum: ["pdf"],
      default: "pdf",
      lowercase: true,
    },

    size: {
      type: Number,
      min: [0, "PDF size cannot be negative."],
      default: 0,
    },
  },
  {
    _id: false,
  }
);

// ==========================================
// MAIN EBOOK SCHEMA
// ==========================================

const ebookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "eBook title is required."],
      trim: true,
      maxlength: [250, "Title cannot exceed 250 characters."],
    },

    description: {
      type: String,
      required: [true, "eBook description is required."],
      trim: true,
      maxlength: [5000, "Description cannot exceed 5000 characters."],
    },

    category: {
      type: String,
      required: [true, "eBook category is required."],
      trim: true,
      maxlength: [100, "Category cannot exceed 100 characters."],
    },

    author: {
      type: authorSchema,
      required: [true, "Author information is required."],
    },

    publisher: {
      type: String,
      trim: true,
      maxlength: [200, "Publisher cannot exceed 200 characters."],
      default: "",
    },

    // ==========================================
    // PUBLICATION YEAR
    // Automatically synchronized with publicationDate
    // ==========================================

    publicationYear: {
      type: Number,
      min: [1900, "Publication year must be 1900 or later."],
      max: [
        new Date().getFullYear(),
        "Publication year cannot be in the future.",
      ],
      validate: {
        validator: Number.isInteger,
        message: "Publication year must be a valid integer.",
      },
      default: undefined,
    },

    // ==========================================
    // PUBLICATION DATE
    // Used for monthly and yearly archive grouping
    // ==========================================

    publicationDate: {
      type: Date,
      required: [true, "Publication date is required."],

      validate: {
        validator: function (date) {
          if (!date) return false;

          const timestamp = new Date(date).getTime();

          return (
            !Number.isNaN(timestamp) &&
            timestamp <= Date.now()
          );
        },

        message:
          "Publication date must be valid and cannot be in the future.",
      },
    },

    language: {
      type: String,
      trim: true,
      default: "English",
      maxlength: [50, "Language cannot exceed 50 characters."],
    },

    isbn: {
      type: String,
      trim: true,
      default: "",
      maxlength: [30, "ISBN cannot exceed 30 characters."],
    },

    doi: {
      type: String,
      trim: true,
      default: "",
      maxlength: [150, "DOI cannot exceed 150 characters."],
    },

    keywords: {
      type: [String],
      default: [],

      set: (keywords) => {
        if (!Array.isArray(keywords)) {
          return [];
        }

        return [
          ...new Set(
            keywords
              .map((keyword) =>
                String(keyword).trim().toLowerCase()
              )
              .filter(Boolean)
          ),
        ];
      },
    },

    coverImage: {
      type: imageSchema,
      default: () => ({}),
    },

    pdf: {
      type: pdfSchema,
      required: [true, "eBook PDF information is required."],
    },

    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Draft",
      index: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
  },

  {
    timestamps: true,
    versionKey: false,
    collection: "ebooks",
  }
);

// ==========================================
// AUTOMATIC PUBLICATION YEAR SYNCHRONIZATION
// ==========================================

ebookSchema.pre("validate", function () {
  if (this.publicationDate) {
    const date = new Date(this.publicationDate);

    if (!Number.isNaN(date.getTime())) {
      this.publicationYear = date.getUTCFullYear();
    }
  }
});

// ==========================================
// INDEXES
// ==========================================

// Public archive: latest publication first
ebookSchema.index({
  status: 1,
  publicationDate: -1,
});

// Yearly and monthly archive queries
ebookSchema.index({
  status: 1,
  publicationYear: -1,
  publicationDate: -1,
});

// Featured eBooks
ebookSchema.index({
  isFeatured: 1,
  status: 1,
});

// Category filtering
ebookSchema.index({
  category: 1,
  status: 1,
});

// Text search
ebookSchema.index({
  title: "text",
  description: "text",
  category: "text",
  keywords: "text",
  "author.name": "text",
});

// ==========================================
// MODEL EXPORT
// ==========================================

const Ebook =
  mongoose.models.Ebook ||
  mongoose.model("Ebook", ebookSchema);

export default Ebook;