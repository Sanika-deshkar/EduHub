import mongoose from "mongoose";

let connectionPromise = null;

export const connectDb = async () => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  if (!process.env.DB) {
    console.error("Database connection failed: DB environment variable is missing");
    return false;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.DB, {
        serverSelectionTimeoutMS: 5000,
      })
      .then(() => {
        console.log("Database connected");
        return true;
      })
      .catch((error) => {
        console.error("Database connection failed:", error.message);
        return false;
      })
      .finally(() => {
        connectionPromise = null;
      });
  }

  return connectionPromise;
};

export const ensureDbConnected = async (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  const connected = await connectDb();
  if (!connected) {
    return res.status(503).json({
      message: "Database connection unavailable. Please try again shortly.",
    });
  }

  return next();
};
