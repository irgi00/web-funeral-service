import { query } from "../config/db.js";
import { sendCreated, sendSuccess, createHttpError } from "../utils/apiResponse.js";
import { calculateDistanceKm } from "../utils/geo.js";

const parseNumber = (value) => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export const getCemeteries = async (req, res, next) => {
  try {
    const { city, latitude, longitude } = req.query;
    const params = [];
    let sql = "SELECT * FROM cemeteries";

    if (city) {
      sql += " WHERE city = ?";
      params.push(city);
    }

    const cemeteries = await query(`${sql} ORDER BY created_at DESC`, params);
    const userLat = parseNumber(latitude);
    const userLng = parseNumber(longitude);

    const enriched = cemeteries.map((cemetery) => {
      const distance_km =
        userLat !== null && userLng !== null
          ? Number(
              calculateDistanceKm(
                userLat,
                userLng,
                Number(cemetery.latitude),
                Number(cemetery.longitude)
              ).toFixed(2)
            )
          : null;

      return {
        ...cemetery,
        distance_km
      };
    });

    if (userLat !== null && userLng !== null) {
      enriched.sort((a, b) => (a.distance_km || 0) - (b.distance_km || 0));
    }

    sendSuccess(res, enriched, "Cemeteries loaded");
  } catch (error) {
    next(error);
  }
};

export const getNearbyCemeteries = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.query;
    const userLat = parseNumber(latitude);
    const userLng = parseNumber(longitude);

    if (userLat === null || userLng === null) {
      throw createHttpError("Latitude and longitude are required", 400);
    }

    const cemeteries = await query("SELECT * FROM cemeteries ORDER BY created_at DESC");
    const nearest = cemeteries
      .map((cemetery) => ({
        ...cemetery,
        distance_km: Number(
          calculateDistanceKm(
            userLat,
            userLng,
            Number(cemetery.latitude),
            Number(cemetery.longitude)
          ).toFixed(2)
        )
      }))
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 5);

    sendSuccess(res, nearest, "Nearest cemeteries loaded");
  } catch (error) {
    next(error);
  }
};

export const getCemeteryById = async (req, res, next) => {
  try {
    const cemeteries = await query("SELECT * FROM cemeteries WHERE id = ? LIMIT 1", [req.params.id]);
    if (!cemeteries.length) {
      throw createHttpError("Cemetery not found", 404);
    }

    const plots = await query(
      "SELECT * FROM grave_plots WHERE cemetery_id = ? ORDER BY block_name, plot_code",
      [req.params.id]
    );

    sendSuccess(res, { ...cemeteries[0], plots }, "Cemetery detail loaded");
  } catch (error) {
    next(error);
  }
};

export const createCemetery = async (req, res, next) => {
  try {
    const {
      name,
      address,
      city,
      province,
      latitude,
      longitude,
      total_plots,
      available_plots,
      description,
      image_url,
      operational_hours
    } = req.body;

    const result = await query(
      `INSERT INTO cemeteries
      (name, address, city, province, latitude, longitude, total_plots, available_plots, description, image_url, operational_hours)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        address,
        city,
        province,
        latitude,
        longitude,
        total_plots,
        available_plots,
        description,
        image_url,
        operational_hours
      ]
    );

    const cemeteries = await query("SELECT * FROM cemeteries WHERE id = ? LIMIT 1", [result.insertId]);
    sendCreated(res, cemeteries[0], "Cemetery created");
  } catch (error) {
    next(error);
  }
};

export const updateCemetery = async (req, res, next) => {
  try {
    const {
      name,
      address,
      city,
      province,
      latitude,
      longitude,
      total_plots,
      available_plots,
      description,
      image_url,
      operational_hours
    } = req.body;

    await query(
      `UPDATE cemeteries SET
      name = ?, address = ?, city = ?, province = ?, latitude = ?, longitude = ?, total_plots = ?, available_plots = ?,
      description = ?, image_url = ?, operational_hours = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [
        name,
        address,
        city,
        province,
        latitude,
        longitude,
        total_plots,
        available_plots,
        description,
        image_url,
        operational_hours,
        req.params.id
      ]
    );

    const cemeteries = await query("SELECT * FROM cemeteries WHERE id = ? LIMIT 1", [req.params.id]);
    sendSuccess(res, cemeteries[0], "Cemetery updated");
  } catch (error) {
    next(error);
  }
};

export const deleteCemetery = async (req, res, next) => {
  try {
    await query("DELETE FROM cemeteries WHERE id = ?", [req.params.id]);
    sendSuccess(res, null, "Cemetery deleted");
  } catch (error) {
    next(error);
  }
};

export const createGravePlot = async (req, res, next) => {
  try {
    const { cemetery_id, plot_code, block_name, plot_type, plot_size, status, price, notes } = req.body;

    const result = await query(
      `INSERT INTO grave_plots
      (cemetery_id, plot_code, block_name, plot_type, plot_size, status, price, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [cemetery_id, plot_code, block_name, plot_type, plot_size, status, price, notes]
    );

    const plots = await query("SELECT * FROM grave_plots WHERE id = ? LIMIT 1", [result.insertId]);
    sendCreated(res, plots[0], "Grave plot created");
  } catch (error) {
    next(error);
  }
};

export const updateGravePlot = async (req, res, next) => {
  try {
    const { plot_code, block_name, plot_type, plot_size, status, price, notes } = req.body;

    await query(
      `UPDATE grave_plots SET
      plot_code = ?, block_name = ?, plot_type = ?, plot_size = ?, status = ?, price = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
      [plot_code, block_name, plot_type, plot_size, status, price, notes, req.params.id]
    );

    const plots = await query("SELECT * FROM grave_plots WHERE id = ? LIMIT 1", [req.params.id]);
    sendSuccess(res, plots[0], "Grave plot updated");
  } catch (error) {
    next(error);
  }
};

export const deleteGravePlot = async (req, res, next) => {
  try {
    await query("DELETE FROM grave_plots WHERE id = ?", [req.params.id]);
    sendSuccess(res, null, "Grave plot deleted");
  } catch (error) {
    next(error);
  }
};

