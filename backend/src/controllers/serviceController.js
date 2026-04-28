import { query } from "../config/db.js";
import { sendCreated, sendSuccess } from "../utils/apiResponse.js";

export const getFuneralServices = async (req, res, next) => {
  try {
    const services = await query("SELECT * FROM funeral_services WHERE is_active = 1 ORDER BY price ASC");
    sendSuccess(res, services, "Funeral services loaded");
  } catch (error) {
    next(error);
  }
};

export const createFuneralService = async (req, res, next) => {
  try {
    const { name, category, description, price, unit, is_active } = req.body;
    const result = await query(
      `INSERT INTO funeral_services (name, category, description, price, unit, is_active)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [name, category, description, price, unit, is_active ?? 1]
    );

    const services = await query("SELECT * FROM funeral_services WHERE id = ? LIMIT 1", [result.insertId]);
    sendCreated(res, services[0], "Service created");
  } catch (error) {
    next(error);
  }
};

export const updateFuneralService = async (req, res, next) => {
  try {
    const { name, category, description, price, unit, is_active } = req.body;
    await query(
      `UPDATE funeral_services SET
      name = ?, category = ?, description = ?, price = ?, unit = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [name, category, description, price, unit, is_active, req.params.id]
    );

    const services = await query("SELECT * FROM funeral_services WHERE id = ? LIMIT 1", [req.params.id]);
    sendSuccess(res, services[0], "Service updated");
  } catch (error) {
    next(error);
  }
};

export const deleteFuneralService = async (req, res, next) => {
  try {
    await query("DELETE FROM funeral_services WHERE id = ?", [req.params.id]);
    sendSuccess(res, null, "Service deleted");
  } catch (error) {
    next(error);
  }
};

