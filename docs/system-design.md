# Analisis Sistem Booking Lahan Makam dan Pelayanan Pemakaman

## 1. Analisis kebutuhan sistem

### Requirement Planning

#### Masalah bisnis
- Proses pemesanan lahan makam dan layanan pemakaman sering masih manual, lambat, dan kurang transparan.
- Keluarga kesulitan mengetahui TPU terdekat, ketersediaan lahan, estimasi biaya, dan status verifikasi pembayaran.
- Admin membutuhkan dashboard terpusat untuk mengelola TPU, lahan, booking, dokumen, pembayaran, dan laporan.

#### Tujuan sistem
- Menyediakan platform digital untuk pemesanan lahan makam dan layanan pemakaman secara cepat, mudah, transparan, dan responsif.
- Mengintegrasikan pencarian TPU terdekat berbasis Leaflet dan layanan routing.
- Menyediakan dashboard admin untuk operasi harian dan monitoring transaksi.

#### Kebutuhan fungsional
- Registrasi dan login user.
- Login admin.
- Menampilkan daftar TPU, detail lokasi, dan marker pada Leaflet.
- Menampilkan TPU terdekat berdasarkan lokasi user.
- Booking lahan makam dan pemilihan tipe lahan.
- Pemesanan layanan pemakaman tambahan.
- Upload dokumen persyaratan.
- Pembayaran online dan verifikasi pembayaran.
- Tracking status pesanan.
- Riwayat transaksi user.
- Dashboard admin dan CRUD data master.
- Cetak atau ekspor laporan transaksi.

#### Kebutuhan nonfungsional
- UI harus responsif di desktop dan mobile.
- Warna antarmuka profesional: putih, hijau, dan abu-abu.
- API backend bersifat RESTful dan mudah diintegrasikan.
- Data pembayaran dan autentikasi harus aman dengan JWT dan hashing password.
- Sistem harus mudah dikembangkan secara iteratif dengan pendekatan RAD.

#### Aktor sistem
- Pelanggan
- Admin
- Leaflet + Tile/Routing Service

## 2. Use Case Diagram

```mermaid
flowchart LR
    U[Pelanggan]
    A[Admin]
    G[Leaflet + Routing Service]

    U --> UC1[Registrasi dan Login]
    U --> UC2[Lihat daftar TPU]
    U --> UC3[Lihat detail lokasi makam]
    U --> UC4[Cari TPU terdekat]
    U --> UC5[Booking lahan makam]
    U --> UC6[Pilih layanan pemakaman]
    U --> UC7[Upload dokumen]
    U --> UC8[Pembayaran online]
    U --> UC9[Tracking status]
    U --> UC10[Riwayat transaksi]

    A --> AC1[Login admin]
    A --> AC2[Kelola TPU]
    A --> AC3[Kelola lahan makam]
    A --> AC4[Kelola layanan pemakaman]
    A --> AC5[Kelola booking user]
    A --> AC6[Verifikasi pembayaran]
    A --> AC7[Verifikasi dokumen]
    A --> AC8[Lihat dashboard]
    A --> AC9[Cetak laporan]

    UC4 --> G
    UC3 --> G
    UC5 --> G
```

## 3. Activity Diagram

```mermaid
flowchart TD
    A([Mulai]) --> B[User registrasi atau login]
    B --> C[Melihat daftar TPU]
    C --> D[Ambil lokasi user]
    D --> E[Leaflet menampilkan TPU terdekat]
    E --> F[User memilih TPU dan tipe lahan]
    F --> G[User memilih layanan pemakaman]
    G --> H[User mengisi data almarhum dan jadwal]
    H --> I[User upload dokumen]
    I --> J[User melakukan pembayaran]
    J --> K[Booking tersimpan]
    K --> L[Admin verifikasi dokumen dan pembayaran]
    L --> M{Valid?}
    M -->|Ya| N[Booking disetujui dan dijadwalkan]
    M -->|Tidak| O[Booking direvisi atau ditolak]
    N --> P[User tracking status]
    O --> P
    P --> Q([Selesai])
```

## 4. ERD Database

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : places
    ADMINS ||--o{ PAYMENTS : verifies
    ADMINS ||--o{ DOCUMENTS : verifies
    CEMETERIES ||--o{ GRAVE_PLOTS : contains
    CEMETERIES ||--o{ BOOKINGS : receives
    GRAVE_PLOTS ||--o{ BOOKINGS : assigned_to
    BOOKINGS ||--o{ BOOKING_SERVICES : has
    FUNERAL_SERVICES ||--o{ BOOKING_SERVICES : selected_in
    BOOKINGS ||--o{ PAYMENTS : has
    BOOKINGS ||--o{ DOCUMENTS : requires

    USERS {
        int id PK
        varchar full_name
        varchar email
        varchar phone
        varchar password_hash
        enum role
    }
    ADMINS {
        int id PK
        varchar full_name
        varchar email
        varchar password_hash
        enum role
    }
    CEMETERIES {
        int id PK
        varchar name
        text address
        varchar city
        varchar province
        decimal latitude
        decimal longitude
        int total_plots
        int available_plots
    }
    GRAVE_PLOTS {
        int id PK
        int cemetery_id FK
        varchar plot_code
        varchar block_name
        enum plot_type
        enum status
        decimal price
    }
    BOOKINGS {
        int id PK
        varchar booking_code
        int user_id FK
        int cemetery_id FK
        int grave_plot_id FK
        date burial_date
        time burial_time
        varchar deceased_name
        decimal total_amount
        enum status
        enum payment_status
        enum document_status
    }
    FUNERAL_SERVICES {
        int id PK
        varchar name
        varchar category
        decimal price
        varchar unit
    }
    BOOKING_SERVICES {
        int id PK
        int booking_id FK
        int funeral_service_id FK
        int quantity
        decimal unit_price
        decimal subtotal
    }
    PAYMENTS {
        int id PK
        int booking_id FK
        enum payment_method
        decimal amount
        varchar payment_reference
        enum status
        int verified_by FK
    }
    DOCUMENTS {
        int id PK
        int booking_id FK
        enum document_type
        varchar file_url
        enum status
        int verified_by FK
    }
```

## 5. Struktur folder React.js + Express.js

```text
web-service/
|-- backend/
|   |-- sql/
|   |   `-- schema.sql
|   |-- src/
|   |   |-- config/
|   |   |   `-- db.js
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- routes/
|   |   |-- utils/
|   |   |-- app.js
|   |   `-- server.js
|   |-- uploads/
|   |-- .env.example
|   `-- package.json
|-- docs/
|   |-- system-design.md
|   `-- api-spec.md
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   |-- data/
|   |   |-- pages/
|   |   `-- styles/
|   |-- .env.example
|   |-- index.html
|   `-- package.json
`-- README.md
```

## 6. Integrasi Leaflet dan Routing

### Fitur integrasi
- Menampilkan marker tiap lokasi TPU.
- Menampilkan posisi user dengan `navigator.geolocation`.
- Mengurutkan TPU terdekat di backend dengan koordinat latitude dan longitude.
- Menampilkan rute menuju TPU pilihan menggunakan layanan routing self-hosted yang kompatibel dengan OSRM.
- Menyediakan fallback ke petunjuk arah eksternal jika routing internal gagal.

### Implementasi frontend
- Komponen: `frontend/src/components/CemeteryMap.jsx`
- Library: `leaflet` dan `react-leaflet`
- Environment variable:
  - `VITE_MAP_TILE_URL`
  - `VITE_MAP_ATTRIBUTION`
  - `VITE_ROUTING_BASE_URL`

### Implementasi backend
- Endpoint `GET /api/cemeteries/nearby?latitude=-6.2&longitude=106.8`
- Perhitungan jarak menggunakan Haversine formula di `backend/src/utils/geo.js`

## 7. Penjelasan tahapan RAD pada project ini

### 1. Requirement Planning
- Mengidentifikasi kebutuhan user dan admin.
- Menentukan entitas data inti: user, TPU, lahan makam, layanan, booking, pembayaran, dokumen.
- Menetapkan kebutuhan integrasi Leaflet, routing, dan pelaporan transaksi.

### 2. User Design
- Membuat rancangan use case, activity diagram, dan ERD.
- Menentukan struktur halaman frontend React: landing page, daftar TPU, booking, tracking, riwayat, dashboard admin.
- Menentukan desain UI modern dengan warna putih, hijau, dan abu-abu.

### 3. Construction
- Membangun backend Express.js dengan JWT, CRUD, upload dokumen, transaksi pembayaran, dan dashboard admin.
- Membangun frontend React.js dengan routing, state lokal, integrasi API, dan komponen Leaflet.
- Menyusun skema database MySQL lengkap dan seed data awal.

### 4. Cutover
- Menyiapkan file `.env.example`, script instalasi, serta panduan deployment.
- Melakukan pengujian endpoint dan validasi alur booking.
- Menyiapkan data awal admin, user demo, TPU, lahan, layanan, dan transaksi contoh.
