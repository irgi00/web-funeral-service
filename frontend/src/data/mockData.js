export const cemeteries = [
  {
    id: 1,
    name: "TPU Al-Hijau Memorial Park",
    address: "Jl. Pemakaman Damai No. 12, Jakarta Selatan",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    latitude: -6.2612,
    longitude: 106.8106,
    total_plots: 400,
    available_plots: 122,
    operational_hours: "24 Jam",
    image_url:
      "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=80",
    description: "Area TPU tertata rapi dengan akses jalan utama, area parkir, dan ruang keluarga."
  },
  {
    id: 2,
    name: "TPU Sentosa Abadi",
    address: "Jl. Raya Harmoni No. 8, Depok",
    city: "Depok",
    province: "Jawa Barat",
    latitude: -6.4025,
    longitude: 106.7942,
    total_plots: 520,
    available_plots: 210,
    operational_hours: "06.00 - 22.00",
    image_url:
      "https://images.unsplash.com/photo-1511715282680-fbf93a50e721?auto=format&fit=crop&w=1200&q=80",
    description: "TPU dengan blok keluarga dan pemetaan lahan digital terintegrasi."
  },
  {
    id: 3,
    name: "TPU Amanah Sejahtera",
    address: "Jl. Cendana Raya No. 4, Bekasi",
    city: "Bekasi",
    province: "Jawa Barat",
    latitude: -6.2349,
    longitude: 107.0016,
    total_plots: 300,
    available_plots: 89,
    operational_hours: "24 Jam",
    image_url:
      "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80",
    description: "Tersedia layanan lengkap pemakaman, ambulans, tenda, dan dokumentasi keluarga."
  }
];

export const funeralServices = [
  { id: 1, name: "Ambulans", category: "Transport", price: 750000, unit: "trip" },
  { id: 2, name: "Pemandian Jenazah", category: "Perawatan", price: 1200000, unit: "paket" },
  { id: 3, name: "Penggalian Makam", category: "Persiapan", price: 1500000, unit: "paket" },
  { id: 4, name: "Tenda & Kursi", category: "Fasilitas", price: 1800000, unit: "paket" },
  { id: 5, name: "Dokumentasi", category: "Dokumentasi", price: 950000, unit: "paket" },
  { id: 6, name: "Transportasi Keluarga", category: "Transport", price: 1500000, unit: "trip" }
];

export const history = [
  {
    id: 1,
    booking_code: "BKM-1745473333000",
    cemetery_name: "TPU Al-Hijau Memorial Park",
    plot_code: "A-12",
    status: "approved",
    payment_status: "paid",
    total_amount: 8500000,
    burial_date: "2026-05-02"
  },
  {
    id: 2,
    booking_code: "BKM-1745473999000",
    cemetery_name: "TPU Sentosa Abadi",
    plot_code: "B-08",
    status: "survey",
    payment_status: "verification",
    total_amount: 5200000,
    burial_date: "2026-05-09"
  }
];

export const gravePlots = [
  { id: 1, cemetery_id: 1, plot_code: "A-12", plot_type: "standard", status: "available", price: 3500000 },
  { id: 2, cemetery_id: 1, plot_code: "A-13", plot_type: "premium", status: "available", price: 5500000 },
  { id: 3, cemetery_id: 1, plot_code: "F-01", plot_type: "family", status: "reserved", price: 8000000 },
  { id: 4, cemetery_id: 2, plot_code: "B-08", plot_type: "standard", status: "available", price: 3400000 },
  { id: 5, cemetery_id: 2, plot_code: "C-10", plot_type: "premium", status: "available", price: 5600000 },
  { id: 6, cemetery_id: 3, plot_code: "D-03", plot_type: "standard", status: "available", price: 3300000 }
];
