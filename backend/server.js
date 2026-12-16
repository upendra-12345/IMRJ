import "dotenv/config";
import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";

import submissionRoutes from "./routes/submissionRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import ebookRoutes from "./routes/ebookRoutes.js";

const app = express();

// =================================
// CORS CONFIGURATION
// =================================

const allowedOrigins = [
  "http://localhost:5173",
  "https://imrj.vercel.app",
  "https://www.imrjs.com",
  "https://imrjs.com",
  
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("Blocked by CORS:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "Authorization"],

  credentials: true,
};

app.use(cors(corsOptions));

// =================================
// BODY PARSER
// =================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =================================
// API ROUTES
// =================================

app.use("/api/submissions", submissionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/ebooks", ebookRoutes);

// =================================
// DEFAULT ROUTE
// =================================

app.get("/", (req, res) => {
  res.status(200).send(
    "IMRJ Backend API is running successfully."
  );
});

// =================================
// ERROR HANDLER
// =================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed by CORS",
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

// =================================
// SERVER and DATABASE CONNECTION
// =================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`IMRJ Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  }
};

startServer();
