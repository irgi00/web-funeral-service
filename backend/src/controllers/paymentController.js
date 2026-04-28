import { query } from "../config/db.js";
import { sendCreated, sendSuccess, createHttpError } from "../utils/apiResponse.js";

export const createPayment = async (req, res, next) => {
  try {
    const { booking_id, payment_method, amount, payment_reference } = req.body;

    if (!booking_id || !payment_method || !amount) {
      throw createHttpError("Booking, payment method, and amount are required", 400);
    }

    const proofUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const result = await query(
      `INSERT INTO payments
      (booking_id, payment_method, amount, paid_at, payment_reference, proof_url, status)
      VALUES (?, ?, ?, NOW(), ?, ?, 'pending')`,
      [booking_id, payment_method, amount, payment_reference, proofUrl]
    );

    await query(
      "UPDATE bookings SET payment_status = 'verification', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [booking_id]
    );

    const payments = await query("SELECT * FROM payments WHERE id = ? LIMIT 1", [result.insertId]);
    sendCreated(res, payments[0], "Payment submitted");
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { status } = req.body;
    await query(
      `UPDATE payments SET status = ?, verified_by = ?, verified_at = NOW(), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [status, req.admin.id, req.params.id]
    );

    const payments = await query("SELECT * FROM payments WHERE id = ? LIMIT 1", [req.params.id]);
    if (!payments.length) {
      throw createHttpError("Payment not found", 404);
    }

    await query(
      "UPDATE bookings SET payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [status === "verified" ? "paid" : "rejected", payments[0].booking_id]
    );

    sendSuccess(res, payments[0], "Payment verification updated");
  } catch (error) {
    next(error);
  }
};

export const getPayments = async (req, res, next) => {
  try {
    const payments = await query(
      `SELECT p.*, b.booking_code, u.full_name AS customer_name
      FROM payments p
      JOIN bookings b ON b.id = p.booking_id
      JOIN users u ON u.id = b.user_id
      ORDER BY p.created_at DESC`
    );

    sendSuccess(res, payments, "Payments loaded");
  } catch (error) {
    next(error);
  }
};

