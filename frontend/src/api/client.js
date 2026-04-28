const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");
const STORAGE_KEY = "booking-makam-auth";

const getAuthToken = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved)?.token : null;
  } catch {
    return null;
  }
};

const request = async (path, options = {}) => {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "Request failed");
  }

  return payload.data;
};

export const api = {
  get: (path, options) => request(path, { method: "GET", ...options }),
  post: (path, body, options) =>
    request(path, {
      method: "POST",
      body: JSON.stringify(body),
      ...options
    }),
  patch: (path, body, options) =>
    request(path, {
      method: "PATCH",
      body: JSON.stringify(body),
      ...options
    }),
  form: (path, formData, options) =>
    request(path, {
      method: "POST",
      body: formData,
      ...options
    })
};
