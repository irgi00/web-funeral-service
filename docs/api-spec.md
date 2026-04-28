# REST API Endpoint

Base URL: `http://localhost:5000/api`

## Auth

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Registrasi user |
| POST | `/auth/login` | Login user |
| POST | `/auth/admin/login` | Login admin |
| GET | `/auth/me` | Profil user login |
| GET | `/auth/admin/me` | Profil admin login |

## Cemeteries dan Grave Plots

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/cemeteries` | Daftar TPU |
| GET | `/cemeteries?city=Depok` | Filter kota |
| GET | `/cemeteries/nearby?latitude=-6.2&longitude=106.8` | TPU terdekat |
| GET | `/cemeteries/:id` | Detail TPU dan plot |
| POST | `/cemeteries` | Tambah TPU |
| PUT | `/cemeteries/:id` | Ubah TPU |
| DELETE | `/cemeteries/:id` | Hapus TPU |
| POST | `/cemeteries/plots` | Tambah lahan makam |
| PUT | `/cemeteries/plots/:id` | Ubah lahan makam |
| DELETE | `/cemeteries/plots/:id` | Hapus lahan makam |

## Funeral Services

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/services` | Daftar layanan pemakaman |
| POST | `/services` | Tambah layanan |
| PUT | `/services/:id` | Ubah layanan |
| DELETE | `/services/:id` | Hapus layanan |

## Bookings

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/bookings` | Buat booking lahan makam |
| GET | `/bookings/mine` | Riwayat booking user |
| GET | `/bookings/:id` | Detail booking |
| GET | `/bookings/track/:booking_code` | Tracking booking |
| POST | `/bookings/:id/documents` | Upload dokumen persyaratan |
| GET | `/bookings/admin/all` | Daftar booking untuk admin |
| PATCH | `/bookings/:id/status` | Update status booking |

## Payments

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/payments` | Submit pembayaran |
| GET | `/payments` | List pembayaran untuk admin |
| PATCH | `/payments/:id/verify` | Verifikasi pembayaran |

## Admin

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/admin/dashboard` | Statistik dashboard admin |
| PATCH | `/admin/documents/:id/verify` | Verifikasi dokumen |

## Reports

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/reports/transactions` | Laporan transaksi |
| GET | `/reports/transactions?start_date=2026-04-01&end_date=2026-04-30` | Filter laporan transaksi |

## Contoh payload booking

```json
{
  "cemetery_id": 1,
  "grave_plot_id": 1,
  "burial_date": "2026-05-02",
  "burial_time": "09:00",
  "deceased_name": "H. Ahmad Saleh",
  "deceased_gender": "male",
  "relationship_to_user": "Anak kandung",
  "plot_type": "standard",
  "service_address": "Jl. Melati No. 10, Jakarta Selatan",
  "pickup_address": "RS Damai Sehat",
  "notes": "Mohon bantuan pengaturan tenda keluarga.",
  "total_amount": 8500000,
  "services": [
    {
      "funeral_service_id": 1,
      "quantity": 1,
      "unit_price": 750000,
      "subtotal": 750000
    },
    {
      "funeral_service_id": 3,
      "quantity": 1,
      "unit_price": 1500000,
      "subtotal": 1500000
    }
  ]
}
```

