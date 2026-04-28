import { query } from "../config/db.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    const [[summary]] = await Promise.all([
      query(
        `SELECT
          (SELECT COUNT(*) FROM bookings) AS total_bookings,
          (SELECT COUNT(*) FROM bookings WHERE status IN ('submitted', 'survey', 'approved')) AS active_bookings,
          (SELECT COUNT(*) FROM payments WHERE status = 'pending') AS pending_payments,
          (SELECT COUNT(*) FROM grave_plots WHERE status = 'available') AS available_plots,
          (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'verified') AS revenue`
      )
    ]);

    const recentBookings = await query(
      `SELECT b.booking_code, b.status, b.total_amount, b.created_at, u.full_name, c.name AS cemetery_name
      FROM bookings b
      JOIN users u ON u.id = b.user_id
      JOIN cemeteries c ON c.id = b.cemetery_id
      ORDER BY b.created_at DESC
      LIMIT 5`
    );

    sendSuccess(
      res,
      {
        summary,
        recentBookings
      },
      "Dashboard data loaded"
    );
  } catch (error) {
    next(error);
  }
};

export const verifyDocument = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    await query(
      `UPDATE documents SET
      status = ?, verified_by = ?, verified_at = NOW(), notes = ?
      WHERE id = ?`,
      [status, req.admin.id, notes || null, req.params.id]
    );

    const documents = await query("SELECT * FROM documents WHERE id = ? LIMIT 1", [req.params.id]);
    sendSuccess(res, documents[0], "Document verification updated");
  } catch (error) {
    next(error);
  }
};

