import jwt from "jsonwebtoken";

import { query } from "../config/db.js";

const getTokenFromHeader = (header = "") => {
  if (!header.startsWith("Bearer ")) {
    return null;
  }

  return header.split(" ")[1];
};

export const protectUser = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req.headers.authorization);

    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const users = await query(
      "SELECT id, full_name, email, phone, role FROM users WHERE id = ? LIMIT 1",
      [decoded.id]
    );

    if (!users.length) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    req.user = users[0];
    next();
  } catch (error) {
    next(error);
  }
};

export const protectAdmin = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req.headers.authorization);

    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admins = await query(
      "SELECT id, full_name, email, role FROM admins WHERE id = ? LIMIT 1",
      [decoded.id]
    );

    if (!admins.length) {
      return res.status(401).json({ success: false, message: "Admin not found" });
    }

    req.admin = admins[0];
    next();
  } catch (error) {
    next(error);
  }
};

