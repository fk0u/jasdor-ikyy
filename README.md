# IKYY JASDOR — Premium Coffee Jasa Order Web App

Aplikasi web **production-grade** untuk layanan Jasa Order (JASDOR) kopi dengan nuansa native app premium (dark mode terinspirasi Apple Human Interface Guidelines), mendukung **Fore**, **Kopi Kenangan**, **Janji Jiwa**, dan **Tomoro Coffee**.

---

## Fitur Utama

### Customer Experience
- **Brand Onboarding**: Overlay fullscreen elegan saat pertama kali membuka aplikasi (tersimpan di `localStorage`).
- **Home / Menu Page**:
  - Sticky header glassmorphic dengan logo **IKYY JASDOR** & badge keranjang real-time.
  - Promo carousel auto-play & swipeable.
  - Search bar dengan debounce.
  - Filter brand horizontal (`layoutId` animated pill) & filter kategori.
  - Product grid dengan badge promo (`-XX%`), badge `New`, harga coret + harga promo, fallback gambar otomatis.
  - Pull-to-refresh ringan untuk perangkat mobile.
- **Product Customization Bottom Sheet**:
  - Size (`Regular` / `Large`) dengan update harga real-time.
  - Temperature (`Ice` / `Hot`).
  - Ice Level (`Less` / `Normal` / `Extra`) — muncul hanya saat `Ice` dipilih.
  - Sugar Level (`No Sugar` / `Less Sugar` / `Normal` / `Extra`).
  - Quantity selector & drag-to-dismiss di mobile.
- **Cart & Checkout (`/cart`)**:
  - Floating Cart Bar persistent di bawah layar.
  - Edit kuantitas & hapus item dengan animasi halus.
  - Validasi ketat menggunakan **React Hook Form + Zod**.
  - Checkbox **Delivery (+Rp12.000)** dan **Tas (+Rp8.000)** (Tas hanya aktif jika Delivery dicentang).
  - Pratinjau format pesan WhatsApp & tombol **Kirim Order via WhatsApp** ke nomor tujuan `6285654848429`.
- **PWA Ready**: Manifest, ikon SVG, service worker via `@ducanh2912/next-pwa`, dan banner install prompt elegan.

### Admin Dashboard (`/admin`)
- Proteksi password (default: `ikyyjasdor2025`, dapat dioverride lewat env `ADMIN_PASSWORD`).
- Ringkasan katalog (total produk, produk aktif, sedang promo, total brand).
- CRUD lengkap (tambah, edit, aktif/nonaktif, hapus).
- Edit `basePrice`, `promoPrice`, `largePriceDelta`, urutan (`sortOrder`), kategori, dan URL gambar dengan live preview.
- Export & Import file `products.json`.

---

## Tech Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS** + `tailwindcss-animate`
- **Framer Motion**
- **Zustand** (persisted cart & UI preferences)
- **React Hook Form** + **Zod**
- **Lucide React** (tanpa emoji sebagai ikon UI)
- **@ducanh2912/next-pwa**

---

## Instalasi & Menjalankan Lokal

Pastikan menggunakan **Node.js >= 18.18.0** (disarankan Node.js 20/22 LTS).

```bash
# 1. Install dependencies
npm install

# 2. Jalankan mode development
npm run dev

# 3. Buka di browser
http://localhost:3000
```

Untuk build production:

```bash
npm run type-check
npm run build
npm run start
```

---

## Mengubah Konfigurasi & Data Produk

1. **Nomor WhatsApp, Biaya Jasa/Delivery/Tas, dan Daftar Outlet**
   Edit di [`src/lib/constants.ts`](src/lib/constants.ts):
   - `WHATSAPP_NUMBER` (default: `"6285654848429"`)
   - `SERVICE_FEE` (default: `1000`)
   - `DELIVERY_FEE` (default: `12000`)
   - `BAG_FEE` (default: `8000`)
   - `POPULAR_OUTLETS`

2. **Data Produk**
   - Melalui **Admin Dashboard**: buka `/admin` → login dengan `ikyyjasdor2025`.
   - Atau edit langsung file [`data/products.json`](data/products.json).

3. **Password Admin (Production)**
   Tambahkan environment variable:
   ```env
   ADMIN_PASSWORD=password-rahasia-kamu
   ```

---

## Deploy ke Vercel

1. Push repository ini ke GitHub/GitLab.
2. Import project di [Vercel](https://vercel.com).
3. (Opsional) Tambahkan Environment Variable `ADMIN_PASSWORD`.
4. Klik **Deploy**.

> **Catatan Filesystem di Vercel**: Vercel bersifat read-only saat runtime. Jika Anda mengedit produk melalui `/admin` di deployment Vercel, gunakan tombol **Export** untuk mengunduh JSON terbaru, lalu replace `data/products.json` di repository dan push ulang.

---

## Struktur Folder

```text
data/
  products.json          # Database JSON katalog produk
public/
  manifest.json          # Konfigurasi PWA
  icons/                 # Ikon aplikasi IKYY JASDOR
src/
  app/
    page.tsx             # Home / Menu page (Server Component)
    cart/page.tsx        # Cart & Checkout page
    admin/page.tsx       # Admin Dashboard
    api/                 # REST API routes (products, import, admin auth)
  components/
    ui/                  # Button, Input, Badge, Skeleton, Toast
    layout/              # StickyHeader, FloatingCartBar, PWAInstallBanner
    onboarding/          # BrandOnboarding overlay
    home/                # HomeClient, PromoCarousel, SearchBar, Tabs, Grid, Card
    product/             # ProductSheet customization modal
    cart/                # CartItemRow, CheckoutSummary
    admin/               # AdminLogin, AdminDashboard, ProductFormModal
  hooks/                 # useDebounce, useMounted, usePWAInstall
  lib/                   # constants, format, whatsapp, validation, products-store, utils
  store/                 # Zustand stores (cart & UI)
  types/                 # TypeScript interfaces
```
