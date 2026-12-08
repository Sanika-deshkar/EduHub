import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import { connectDb, ensureDbConnected } from "./Database/db.js";


import userRoutes from "./routes/user.js";
import courseRoutes from "./routes/course.js";
import adminRoutes from "./routes/admin.js";

// config
dotenv.config();

const app = express();

// ES module dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// middlewares
app.use(express.json());
app.use(cookieParser());

const allowedOrigins = (process.env.frontendurl || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, "");
    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

// static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// test & health routes
app.get("/", (req, res) => {
  res.send("server is working");
});

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    dbConnected: mongoose.connection.readyState === 1,
  });
});

// routes (ensure DB connection before handling API requests)
app.use("/api", ensureDbConnected);
app.use("/api", userRoutes);
app.use("/api", courseRoutes);
app.use("/api", adminRoutes);

// server
const port = process.env.PORT || 5000;

connectDb();

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});