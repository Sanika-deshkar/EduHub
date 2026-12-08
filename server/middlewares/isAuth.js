import jwt from "jsonwebtoken";
import { User } from "../models/user.js";

export const isAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const rawToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.headers.token;

  if (!rawToken) {
    return res.status(403).json({ message: "Please Login" });
  }

  let decodedData;
  try {
    decodedData = jwt.verify(rawToken, process.env.Jwt_Sec);
  } catch {
    return res.status(401).json({ message: "Login First" });
  }

  if (!decodedData?._id) {
    return res.status(401).json({ message: "Invalid token" });
  }

  try {
    const user = await User.findById(decodedData._id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "You are not admin" });
  }
  next();
};
