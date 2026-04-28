import { query } from "../config/db.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const getTransactionReport = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;
    const params = [];
    let whereClause = "";

    if (start_date && end_date) {
      whereClause = "WHERE DATE(p.created_at) BETWEEN ? AND ?";
      params.push(start_date, end_date);
    }

    const rows = await query(
      `SELECT
        p.id,
        p.amount,
        p.status AS payment_status,
        p.payment_method,
        p.created_at,
        b.booking_code,
        b.status AS booking_status,
        u.full_name AS customer_name,
        c.name AS cemetery_name
      FROM payments p
      JOIN bookings b ON b.id = p.booking_id
      JOIN users u ON u.id = b.user_id
      JOIN cemeteries c ON c.id = b.cemetery_id
      ${whereClause}
      ORDER BY p.created_at DESC`,
      params
    );

    sendSuccess(res, rows, "Transaction report loaded");
  } catch (error) {
    next(error);
  }
};

