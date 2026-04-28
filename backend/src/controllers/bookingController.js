import { query } from "../config/db.js";
import { sendCreated, sendSuccess, createHttpError } from "../utils/apiResponse.js";

const generateBookingCode = () => `BKM-${Date.now()}`;

export const createBooking = async (req, res, next) => {
  try {
    const {
      cemetery_id,
      grave_plot_id,
      burial_date,
      burial_time,
      deceased_name,
      deceased_gender,
      relationship_to_user,
      plot_type,
      service_address,
      pickup_address,
      notes,
      total_amount,
      services = []
    } = req.body;

    const plots = await query("SELECT * FROM grave_plots WHERE id = ? LIMIT 1", [grave_plot_id]);
    if (!plots.length) {
      throw createHttpError("Selected grave plot not found", 404);
    }
    if (plots[0].status !== "available") {
      throw createHttpError("Selected grave plot is not available", 400);
    }

    const result = await query(
      `INSERT INTO bookings
      (booking_code, user_id, cemetery_id, grave_plot_id, burial_date, burial_time, deceased_name, deceased_gender,
      relationship_to_user, plot_type, service_address, pickup_address, notes, total_amount, status, payment_status, document_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', 'pending', 'pending')`,
      [
        generateBookingCode(),
        req.user.id,
        cemetery_id,
        grave_plot_id,
        burial_date,
        burial_time,
        deceased_name,
        deceased_gender,
        relationship_to_user,
        plot_type,
        service_address,
        pickup_address,
        notes,
        total_amount
      ]
    );

    for (const item of services) {
      await query(
        `INSERT INTO booking_services
        (booking_id, funeral_service_id, quantity, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?)`,
        [result.insertId, item.funeral_service_id, item.quantity, item.unit_price, item.subtotal]
      );
    }

    await query(
      "UPDATE grave_plots SET status = 'reserved', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [grave_plot_id]
    );
    await query(
      "UPDATE cemeteries SET available_plots = available_plots - 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [cemetery_id]
    );

    const bookings = await query("SELECT * FROM bookings WHERE id = ? LIMIT 1", [result.insertId]);
    sendCreated(res, bookings[0], "Booking created successfully");
  } catch (error) {
    next(error);
  }
};

export const uploadBookingDocument = async (req, res, next) => {
  try {
    const booking_id = req.params.id;
    const { document_type } = req.body;

    if (!req.file) {
      throw createHttpError("Document file is required", 400);
    }

    const result = await query(
      `INSERT INTO documents
      (booking_id, document_type, file_url, original_name, status)
      VALUES (?, ?, ?, ?, 'pending')`,
      [booking_id, document_type, `/uploads/${req.file.filename}`, req.file.originalname]
    );

    const docs = await query("SELECT * FROM documents WHERE id = ? LIMIT 1", [result.insertId]);
    sendCreated(res, docs[0], "Document uploaded");
  } catch (error) {
    next(error);
  }
};

export const getUserBookings = async (req, res, next) => {
  try {
    const bookings = await query(
      `SELECT b.*, c.name AS cemetery_name, gp.plot_code
      FROM bookings b
      JOIN cemeteries c ON c.id = b.cemetery_id
      JOIN grave_plots gp ON gp.id = b.grave_plot_id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC`,
      [req.user.id]
    );

    sendSuccess(res, bookings, "Booking history loaded");
  } catch (error) {
    next(error);
  }
};

export const getBookingDetail = async (req, res, next) => {
  try {
    const bookings = await query(
      `SELECT b.*, c.name AS cemetery_name, c.address AS cemetery_address, c.latitude, c.longitude,
      gp.plot_code, gp.block_name, gp.price AS plot_price
      FROM bookings b
      JOIN cemeteries c ON c.id = b.cemetery_id
      JOIN grave_plots gp ON gp.id = b.grave_plot_id
      WHERE b.id = ? LIMIT 1`,
      [req.params.id]
    );

    if (!bookings.length) {
      throw createHttpError("Booking not found", 404);
    }

    const services = await query(
      `SELECT bs.*, fs.name, fs.category
      FROM booking_services bs
      JOIN funeral_services fs ON fs.id = bs.funeral_service_id
      WHERE bs.booking_id = ?`,
      [req.params.id]
    );

    const payments = await query("SELECT * FROM payments WHERE booking_id = ? ORDER BY created_at DESC", [
      req.params.id
    ]);
    const documents = await query("SELECT * FROM documents WHERE booking_id = ? ORDER BY created_at DESC", [
      req.params.id
    ]);

    sendSuccess(
      res,
      {
        ...bookings[0],
        services,
        payments,
        documents
      },
      "Booking detail loaded"
    );
  } catch (error) {
    next(error);
  }
};

export const trackBooking = async (req, res, next) => {
  try {
    const { booking_code } = req.params;
    const bookings = await query(
      `SELECT booking_code, status, payment_status, document_status, burial_date, burial_time, total_amount, updated_at
      FROM bookings WHERE booking_code = ? LIMIT 1`,
      [booking_code]
    );

    if (!bookings.length) {
      throw createHttpError("Booking code not found", 404);
    }

    sendSuccess(res, bookings[0], "Tracking data loaded");
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await query(
      `SELECT b.*, u.full_name AS customer_name, c.name AS cemetery_name, gp.plot_code
      FROM bookings b
      JOIN users u ON u.id = b.user_id
      JOIN cemeteries c ON c.id = b.cemetery_id
      JOIN grave_plots gp ON gp.id = b.grave_plot_id
      ORDER BY b.created_at DESC`
    );

    sendSuccess(res, bookings, "Admin booking list loaded");
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, payment_status, document_status } = req.body;
    await query(
      `UPDATE bookings SET
      status = ?, payment_status = ?, document_status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [status, payment_status, document_status, req.params.id]
    );

    const bookings = await query("SELECT * FROM bookings WHERE id = ? LIMIT 1", [req.params.id]);
    sendSuccess(res, bookings[0], "Booking status updated");
  } catch (error) {
    next(error);
  }
};

