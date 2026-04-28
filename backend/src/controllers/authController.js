import bcrypt from "bcryptjs";

import { query } from "../config/db.js";
import { sendCreated, sendSuccess, createHttpError } from "../utils/apiResponse.js";
import { signToken } from "../utils/token.js";

const buildAuthPayload = (account, table) => ({
  token: signToken({ id: account.id, table }),
  user: {
    id: account.id,
    full_name: account.full_name,
    email: account.email,
    phone: account.phone || null,
    role: account.role
  }
});

export const registerUser = async (req, res, next) => {
  try {
    const { full_name, email, phone, password } = req.body;

    if (!full_name || !email || !phone || !password) {
      throw createHttpError("All registration fields are required", 400);
    }

    const existing = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (existing.length) {
      throw createHttpError("Email already registered", 409);
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await query(
      "INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')",
      [full_name, email, phone, password_hash]
    );

    const users = await query(
      "SELECT id, full_name, email, phone, role FROM users WHERE id = ? LIMIT 1",
      [result.insertId]
    );

    sendCreated(res, buildAuthPayload(users[0], "users"), "User registered successfully");
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const users = await query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);

    if (!users.length) {
      throw createHttpError("Invalid email or password", 401);
    }

    const isValid = await bcrypt.compare(password, users[0].password_hash);
    if (!isValid) {
      throw createHttpError("Invalid email or password", 401);
    }

    sendSuccess(res, buildAuthPayload(users[0], "users"), "Login successful");
  } catch (error) {
    next(error);
  }
};

export const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const admins = await query("SELECT * FROM admins WHERE email = ? LIMIT 1", [email]);

    if (!admins.length) {
      throw createHttpError("Invalid admin credentials", 401);
    }

    const isValid = await bcrypt.compare(password, admins[0].password_hash);
    if (!isValid) {
      throw createHttpError("Invalid admin credentials", 401);
    }

    sendSuccess(res, buildAuthPayload(admins[0], "admins"), "Admin login successful");
  } catch (error) {
    next(error);
  }
};

export const getUserProfile = async (req, res) => {
  sendSuccess(res, req.user, "Profile loaded");
};

export const getAdminProfile = async (req, res) => {
  sendSuccess(res, req.admin, "Admin profile loaded");
};

