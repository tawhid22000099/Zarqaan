# ZARQAAN LUXURY APPAREL & E-COMMERCE PLATFORM
## Authoritative Master Technical Architecture & Specification Document

**Version:** 2.0.0  
**Project Path:** `C:\Users\tawhu\.gemini\antigravity\scratch\zarqaan-ecommerce`  
**Last Synchronized:** 2026-10-22  
**Status:** Authoritative Source of Truth  

---

## 1. Project Overview & Technology Stack

ZARQAAN is an enterprise-grade luxury apparel and modern fashion e-commerce platform built specifically for high performance, premium aesthetics, seamless order tracking, comprehensive financial auditing, and robust administrative control.

### Core Stack
- **Framework:** Next.js 15.5.28 with Turbopack compiler (`app/` router architecture, React 19).
- **Language:** TypeScript 5.x (strict type-safety enabled).
- **Styling & UI:** Tailwind CSS v4, Lucide React icons, custom glassmorphism, responsive CSS 3D presentation engine.
- **Database & ORM:** SQLite (`prisma/dev.db`) managed via Prisma ORM 5.22.0 with WAL journaling and foreign key constraints.
- **Authentication & Sessions:**
  - **Admin:** HTTP-only secure cookie JWT session (`zarqaan_admin_token`) signed with HMAC-SHA256, strictly verified on every `/admin` and `/api/admin` endpoint.
  - **Customer:** HTTP-only secure cookie JWT session (`zarqaan_customer_token`) for customer registration, login, profile, and order history.
  - **Settings/Reset Gate:** Double-credential server-side verification with rate-limiting and audit logging.
- **Media Storage:** Local disk storage in `public/uploads/` with UUID naming and MIME-type validation.
- **Export & Reporting:** PDF invoice/report generation, CSV data export, and automated audit ledger logging.

---

## 2. Database Schema & Architecture

The database is defined in [`prisma/schema.prisma`](file:///C:/Users/tawhu/.gemini/antigravity/scratch/zarqaan-ecommerce/prisma/schema.prisma):

### Key Models & Relationships
1. **`AdminUser`**:
   - `id`, `username` (unique), `passwordHash`, `role` (default: "ADMIN"), `lastLogin`, `createdAt`, `updatedAt`.
2. **`SettingsCredential`**:
   - `id`, `username`, `passwordHash`, `requireAdminPrompt`, `requireSettingsPrompt`, `updatedAt`.
3. **`StoreSettings`**:
   - `id` ("default"), `storeName`, `logoUrl`, `brandDescription`, `contactPhone`, `contactEmail`, `address`, `footerInfo`, `defaultShippingCharge`, `freeShippingThreshold`, `lowStockThreshold`, `shippingPolicy`, `returnPolicy`, `privacyPolicy`, `termsAndConditions`.
   - `homepageConfig`: JSON string holding full customizable homepage sections, banners, headlines, and visibility flags.
   - `logo3DConfig`: JSON string holding 3D logo depth, lighting, tilt effects, and theme assets.
4. **`HelpCentreSettings`**:
   - `id`, `whatsappNumber`, `displayName`, `supportInstructions`, `updatedAt`.
5. **`ProductGroup`** (Categories):
   - `id`, `name` (unique), `slug` (unique), `description`, `coverImage`, `displayOrder`, `isActive`, `products` (Product[]).
6. **`Product`**:
   - `id`, `name`, `slug` (unique), `description`, `fabric`, `regularPrice`, `offerPrice`, `actualPurchaseCost`, `availableStock`, `sku` (unique), `isAvailable`, `isFeatured`, `brand`, `tags`, `weight`, `displayOrder`, `groupId` (FK -> ProductGroup).
   - Relations: `images` (ProductImage[]), `variants` (ProductVariant[]), `orderItems` (OrderItem[]), `reviews` (CustomerReview[]), `inventoryLogs` (InventoryTransaction[]).
7. **`ProductImage`**:
   - `id`, `url`, `alt`, `displayOrder`, `isPrimary`, `productId` (FK -> Product).
8. **`ProductVariant`**:
   - `id`, `sku` (unique), `color`, `size`, `imageUrl`, `actualPurchaseCost`, `regularPrice`, `offerPrice`, `stockQuantity`, `isAvailable`, `productId` (FK -> Product).
9. **`Customer`**:
   - `id`, `phone` (unique), `passwordHash`, `fullName`, `address`, `altPhone`, `isSuspended`.
   - Relations: `orders` (Order[]), `carts` (Cart[]), `reviews` (CustomerReview[]).
10. **`Cart` & `CartItem`**:
    - Supports both authenticated customer carts and guest sessions.
11. **`Order`**:
    - `id`, `orderNumber` (unique), `customerId`, `customerName`, `phone`, `whatsappNumber`, `deliveryAddress`, `deliveryInstructions`.
    - Internal status: `PENDING`, `CONFIRMED`, `PROCESSING`, `READY_FOR_DISPATCH`, `OUT_FOR_DELIVERY`, `DELIVERED`, `REJECTED`, `CANCELED`.
    - Customer-facing status: `"Order Placed"`, `"Your parcel is ready"`, `"Your parcel has been ready to delivery"`, `"Your parcel delivery successful"`, `"Rejected or Cancelled"`.
    - Financials: `subtotal`, `shippingCharge`, `discount`, `totalAmount`, `paymentMethod`, `paymentStatus`.
    - Relations: `items` (OrderItem[]), `statusHistory` (OrderStatusHistory[]), `inventoryLogs` (InventoryTransaction[]).
12. **`OrderItem`**:
    - Snapshot of product details, variant, color, size, unitSellingPrice, unitPurchaseCost, quantity, subtotal, totalPurchaseCost.
13. **`CustomerReview`**:
    - `id`, `productId` (FK -> Product), `customerId` (FK -> Customer), `orderId`, `rating` (1-5), `comment`, `mediaUrls`, `isVerifiedPurchase`, `isApproved`, `isHidden`, `createdAt`.
14. **`InventoryTransaction`**:
    - Full ledger recording: `INITIAL_STOCK`, `RESTOCK`, `ORDER_PLACED`, `ORDER_CANCELED`, `ORDER_REJECTED`, `MANUAL_ADJUSTMENT`.
15. **`AuditLog`**:
    - Immutable security & administrative activity records: `action`, `targetType`, `targetId`, `details`, `performedBy`, `ipAddress`, `createdAt`.

---

## 3. Design System & Theme Engine

### Visual Aesthetic (Matching Dual Mode Mockup)
- **Design Metaphor:** Modern Luxury & Cyber Fashion with frosted glassmorphism, subtle blue lighting rings, neon glow accents, and precision typography.
- **Color Tokens:**
  - **Dark Mode:** Deep obsidian background (`#000000`), card surfaces (`#0a0a0a` / `#111111`), borders (`#1f2937` / `#292929`), electric blue accent (`#0066FF` / `#0070F3`), cyber glow (`rgba(0, 102, 255, 0.35)`).
  - **Light Mode:** Crisp white background (`#ffffff`), soft slate surfaces (`#f8fafc` / `#f1f5f9`), borders (`#e2e8f0`), deep black typography (`#000000`), sapphire blue accents (`#0066FF`).
- **3D Presentation Engine (`Logo3D` & Hero Pedestal):**
  - High-precision CSS 3D transforms (`perspective`, `rotateX`, `rotateY`, `translateZ`).
  - Specular lighting and drop-shadow depth simulation without heavy WebGL overhead.
  - Interactive mouse tilt physics on desktop and smooth gyroscope/touch response on mobile.

---

## 4. Homepage Customization Engine

All content on the homepage is dynamically driven by the database with resilient fallbacks:
1. **Hero Section:** Customizable headline, subtitle, badge, primary CTA button text/link, trending product card, and 3D stage presentation.
2. **Shop by Category:** Configurable category cards (T-Shirts, Hoodies, Caps, Backpacks, Accessories, Men's Fashion, Women's Fashion) with cover images and direct links.
3. **Popular Products:** Real-time filter pills (`All`, `T-Shirts`, `Hoodies`, `Caps`, `Accessories`), live prices, offer badges, star ratings, and 1-click cart addition.
4. **Bestsellers / Most Sold Products Section:** Dedicated showcase for high-volume products with admin toggle and selection control.
5. **Promotional Banners:** Dual banners with editable badges, titles, subtitles, checkmark feature bullets, and model imagery.
6. **Customer Reviews Section:** Real customer testimonials with verified purchase badges, star ratings, and direct links.
7. **Newsletter & Social Media:** Configurable social channel links (Facebook, Instagram, YouTube, TikTok, X).
8. **Footer:** Editable store bio, quick links, customer service links, policy links, and payment method badges.

---

## 5. Review & Rating Management System

- **Customer Capabilities:**
  - Authenticated customers can submit star ratings (1-5) and written feedback on `/products/[slug]`.
  - Automatic detection of `isVerifiedPurchase` based on delivered order history.
- **Administrator Capabilities (`/admin/reviews`):**
  - Real-time review moderation dashboard.
  - Approve or un-approve reviews with 1 click.
  - Hide or show reviews on the storefront.
  - Permanently delete inappropriate, spam, or test reviews.
  - Manually add verified customer testimonials from admin panel.
  - Live review metrics: Total reviews, average rating, star distribution.

---

## 6. Product Sharing Engine

- Every product has a canonical, stable public URL (`/products/[slug]`).
- Native **Web Share API** integration on mobile devices (WhatsApp, Messenger, SMS, Instagram).
- Fallback 1-click **Copy Link** with instant visual feedback badge.
- Direct **WhatsApp** deep link pre-filled with product title, price, and URL.
- Direct **Facebook** share dialog.
- Instant **QR Code** rendering for mobile scanning in store or promotions.
- Open Graph social meta tags for rich social media cards.

---

## 7. Financial Auditing & Dashboard Mathematics

The Activity Dashboard (`/admin/activities`) calculates and reports:
1. **Unit Profit (একক লাভ):** `Effective Selling Price - Unit Purchase Cost`.
2. **Current Stock Selling Value (বর্তমান স্টকের বিক্রয়মূল্য):** `SUM(Available Stock * Selling Price)`.
3. **Current Stock Cost (বর্তমান স্টকের ক্রয়মূল্য):** `SUM(Available Stock * Purchase Cost)`.
4. **Potential Stock Profit (স্টকের সম্ভাব্য মোট লাভ):** `Current Stock Selling Value - Current Stock Cost`.
5. **Realized Revenue (বাস্তবায়িত বিক্রয়মূল্য):** Real revenue strictly from orders with status `DELIVERED`.
6. **Cost of Sold Products (বিক্রি হওয়া পণ্যের আসল ক্রয়মূল্য):** Real cost basis from `DELIVERED` orders.
7. **Realized Gross Profit (বাস্তবায়িত মোট লাভ):** `Realized Revenue - Cost of Sold Products`.
8. **Time Filtering:** Filtering by `today`, `week`, `this_month`, `last_month`, or `custom` recalculates realized revenue, orders count, and gross profit dynamically.
9. **Cancellations & Rejections:** Canceled and rejected orders are strictly separated and excluded from realized revenue and gross profit.

---

## 8. Secure Website Reset & Backup System

A 3-tier safety gate inside `/admin/settings/reset-website`:
- **Tier 1 (Access Gate):** Password `ZARQAAN PASSWD` checked on server.
- **Tier 2 (Confirmation Gate):** Password `ZARQAAN PASSWD KALI` checked on server.
- **Tier 3 (Explicit Phrase):** Administrator must type `RESET ENTIRE WEBSITE`.
- **Automated Backup:** Verified JSON snapshot of products, categories, orders, customers, reviews, and settings created in `backups/` before any destructive wipe.
- **Safety Boundary:** Never drops database tables or wipes core admin recovery credentials.

---

## 9. Security & Access Control

- Passwords hashed using bcrypt.
- JWT session cookies use `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- Middleware [`src/middleware.ts`](file:///C:/Users/tawhu/.gemini/antigravity/scratch/zarqaan-ecommerce/src/middleware.ts) enforces route protection for `/admin/*` and `/account/*`.
- All mutation endpoints validate input types and sanitize against XSS.

---

## 10. Premium 3D Order Confirmation Experience & Animated Packaging System

A production-ready, interactive 3D Order Confirmation system is integrated into the checkout and order placement workflow:

### 1. Architectural Choreography
- **Stage A (Confirming the Order):** Triggered immediately upon user submission. The submit button displays an active spinner and repeated clicks are blocked (idempotent guard). A floating 3D luxury parcel box renders in center stage with dynamic lighting, radial floor spotlight, and reassuring feedback ("Confirming your order...").
- **Stage B (Products Fly into Parcel):** Triggered only upon verified 200 HTTP response from `/api/orders`. Client-rendered representations of purchased item thumbnails smoothly arc and fly into the 3D box. The 3D box folds its front/back/left/right flaps, and a signature gold ZARQAAN ribbon and seal snap on with specular flash.
- **Stage C (Order Success Animation):** Transitions smoothly into an animated emerald success indicator. The circular badge springs up with twin expanding ripple shockwaves. An SVG checkmark draws itself with dynamic stroke animation alongside gold/emerald particle embers. Heading: *"Order Placed Successfully!"*
- **Stage D (Actual Order Information Card & Actions):** Reveals a glassmorphic confirmation card loaded strictly with real backend order data:
  - Actual backend-generated order number (with instant 1-click copy button).
  - Order date and time formatted in Asia/Dhaka timezone.
  - 4-step Visual Order Progress Tracker (`Order Placed` -> `Preparing Parcel` -> `Ready for Delivery` -> `Delivered`).
  - Itemized thumbnails, sizes, colors, quantities, and prices.
  - Subtotal, delivery fee, and net payable amount.
  - Customer shipping address (displayed only to the authorized customer).
  - 4 Functional Action Buttons:
    1. **View My Order:** Navigates directly to `/account/orders/[id]`.
    2. **Continue Shopping:** Returns to `/products`.
    3. **Share Order Summary:** Safe Web Share API / Copy Link with public summary (no sensitive tokens or credentials).
    4. **Download Invoice:** Opens official printable A4 tax & order invoice via [`OrderInvoiceModal`](file:///C:/Users/tawhu/.gemini/antigravity/scratch/zarqaan-ecommerce/src/components/customer/OrderInvoiceModal.tsx) with one-click print/PDF download.

### 2. Failure & Idempotency Safeguards
- If network error, stock exhaustion, or validation failure occurs on the server, the animation is aborted, the user remains on the checkout form, and the cart items in `sessionStorage` are strictly preserved.
- Cart is only cleared upon verified creation in the database.
- Supports `prefers-reduced-motion` to bypass 3D rotational animations for users with motion sensitivity.
- Full dark and light mode contrast compliance matching ZARQAAN design tokens.
