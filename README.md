# Property Declaration Management System — Admin Frontend (`property-declaration-admin`)

Enterprise web administration frontend for the **Property Declaration Management System** (ប្រព័ន្ធគ្រប់គ្រងលិខិតប្រកាស និងផ្ទេរសិទ្ធិកាន់កាប់អចលនទ្រព្យ). Built with **Next.js 16 (App Router)**, **React 19**, **Redux Toolkit (RTK Query)**, **TailwindCSS 4**, and **shadcn/ui**, providing an authentic Cambodian cadastral document workflow, real-time dashboard analytics, staff administration, and millimeter-calibrated physical printing for preprinted official stationery.

---

## 📑 Table of Contents

- [Overview & Capabilities](#-overview--capabilities)
- [Key Features & Screens](#-key-features--screens)
- [Tech Stack](#-tech-stack)
- [Architecture & State Management](#-architecture--state-management)
- [Physical Print Calibration Engine](#-physical-print-calibration-engine)
- [Khmer Typography & Diacritic Protection](#-khmer-typography--diacritic-protection)
- [Environment Configuration](#-environment-configuration)
- [Installation & Running](#-installation--running)
- [Project Directory Layout](#-project-directory-layout)
- [Master Documentation Links](#-master-documentation-links)

---

## 🏛 Overview & Capabilities

`property-declaration-admin` delivers an authentic, bilingual interface tailored specifically for Cambodian land administration officers, registry clerks, and property legal teams. It seamlessly connects with the backend API (`property-declaration-api`) over secure, HttpOnly cookie-authenticated REST channels.

### Core Frontend Highlights
- **Framework:** Next.js 16 with React 19 and App Router architecture.
- **Port:** `3000` (Default dev server).
- **Stateless Re-authentication:** Redux Toolkit `baseQueryWithReauth` silently refreshes expired access tokens without interrupting user workflows.
- **Authentic Print Fidelity:** Tailored `@page` styling and sub-millimeter coordinate grids for Form No. 6 preprinted government stationery (**195mm × 297mm**) and standard A4 certificates.
- **Khmer Lunar Calendar Engine:** Native Gregorian-to-Khmer lunar calendar calculator producing authentic legal date strings.

---

## ⚡ Key Features & Screens

### 1. Glassmorphic Login (`/login`)
- Clean glassmorphism aesthetic enhanced with animated `ShineBorder` border styling.
- Email and password authentication with password reveal toggle and persistent "Remember Me" capability.
- Client-side `AuthGuard` protection automatically redirecting unauthenticated users to `/login`.

### 2. Executive Dashboard (`/dashboard`)
- Metric summary cards (`section-cards.tsx`) tracking Total Declarations, Monthly Transfers, Active Cadastral Records, and Pending Reviews.
- Interactive Recharts area chart (`chart-area-interactive.tsx`) with dynamic time-span filtering (3 months, 30 days, 7 days).
- Recent transactions data table (`data-table.tsx`) with direct links to view and print records.

### 3. Property Declarations Management (`/declarations`)
- Full CRUD data table view (`declarations-view.tsx`) with search, pagination, and status filters.
- **6-Tab Modal Editor (`natural-person-modal.tsx`)**:
  - *Tab 1: General Info* — Administrative boundaries (province, khan, sangkat, village) and certificate numbers.
  - *Tab 2: Cadastral Details* — Parcel number, sheet number, area, land use, boundaries.
  - *Tab 3: Parties (ភាគី)* — Dual-party Husband & Wife identity modeling for both Seller and Buyer parties.
  - *Tab 4: Legal Entities & Witnesses* — Company name, registered address, dedicated 1-person company representative, and 2-witness details.
  - *Tab 5: Document Details* — Possession source, acquisition dates, encumbrances.
  - *Tab 6: Notes & Verification* — Cadastral remarks and official seals.
- **Authentic Document Print Viewers**:
  - `OfficialDeclarationDocument`: 2-page scanned deed replica matching Ministry of Land Management standards.
  - `OfficialCadastralCertificate`: Cadastral extract certificate supporting **LMAP** and **HOUSE** document variants.

### 4. Final Sale Deed Module (`/final-sale-deed`)
- Dedicated standalone editor and print engine for **Final Sale Deed (លក់ផ្តាច់ - VENTE DEFINITIVE - Form No. 6)**.
- Calibrated strictly for **195mm × 297mm** preprinted official stationery, with fallback to standard A4 (210mm × 297mm).
- **Dual Print Modes**:
  - `original` (`fillOnly: true`): Masks out all preprinted headers, static text, and dotted lines so only user-entered data prints directly onto pre-manufactured stationery.
  - `a4` (`fillOnly: false`): Full background layout with all borders and headers for blank paper printing.
- Sub-millimeter coordinate layout for:
  - Header, Seller lines, and stacked ID cards (`IdCardStacked`)
  - Middle agreement title: "សុខចិត្តព្រមលក់ផ្តាច់ឥតមានសង្កត់អ្វីឡើយ"
  - Buyer section, capacity text, and marital status
  - **Civil Status 2-Column Table (ប្រអប់ទី ៣: តារាងអត្រានុកូលដ្ឋាន)**:
    - Row 1 (ឆ្នាំកំណើត): Label 18.5mm, Husband value 10.5mm, Divider at 29.0mm, Wife 23.0mm
    - Row 2 (ឃុំ): Label 5.5mm, Husband value 23.5mm (ឫស្សីកែវ), Divider at 29.0mm, Wife 23.0mm
    - Row 3 (ឪពុក): Label 7.0mm, Husband value 22.0mm (ជង់ ប៊ុនសួរ), Divider at 29.0mm, Wife 23.0mm
    - Row 4 (ម្តាយ): Label 7.0mm, Husband value 22.0mm (លឹម សេរីចិន្តា), Divider at 29.0mm, Wife 23.0mm
    - Rows 5–7 (សំបុត្រអាពាហ៍ពិពាហ៍លេខ, ចុះថ្ងៃ, ស្រុក)
  - Sale Price & Tax Fees: Total price in Khmer words and riel numerals, stamp duty (តែមប្រែ), tax seal fees (ប្រគាប់ត្រា), and receipt signatures
  - Page 2 Cadastral Table, Cadastral Director certification statement, and bottom footer signatures (`top: 282.0mm`)

### 5. Inheritance Deed Requests (`/inheritance`)
- Estate inheritance form (`inheritance-request-form.tsx`) capturing title deed numbers, deceased individuals, legal heirs (`applicants`), witnesses, children, and relatives.
- Official print document layout (`inheritance-request-print.tsx`) with relationship descriptions, dynamic Khmer numeral age calculations, and commune chief certification.

### 6. Property Transfer Applications (`/transfer-application`)
- Property transfer form (`transfer-application-form.tsx`) capturing transfer causes (sale, donation, exchange, division), parcel characteristics, boundaries (North, South, East, West), and co-owner shares.
- Authentic transfer deed print layout (`transfer-application-print.tsx` and `official-transfer-application.tsx`).

### 7. Bulk Parcel Renumbering (`/parcels`)
- Drag-and-drop file uploader supporting `.xlsx`, `.xls`, and `.csv` files up to 50 MB.
- Real-time controls: operation mode (`update`, `upsert`, `seed_old`, `insert_new`), custom table/column, batch size, and `dryRun` simulation toggle.
- Interactive analytics report showing total processed rows, matches, conflicts, duplicates, and execution duration.

### 8. Staff User Management (`/team`)
- Staff user directory with avatar previews, email, active/inactive status badges, and role pills (`SUPER_ADMIN`, `ADMIN`, `MODERATOR`, `VIEWER`).
- Modal dialog for creating new staff accounts with multi-role assignment.
- Interactive profile avatar uploader integrating with backend upload endpoint (`POST /api/v1/users/upload-avatar`).

### 9. Cadastral Information System (`/cis`)
- Ledger data viewer (`cis-ledger-table.tsx`, `cis-date-fill.tsx`) for reviewing parcel records.

### 10. Required Documents Checklist (`/required-document`)
- Official reference guide outlining required documentation for property transfers in Cambodia.

---

## 🛠 Tech Stack

| Technology | Version / Description |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) |
| **UI Library** | [React 19](https://react.dev/) |
| **State Management** | [Redux Toolkit](https://redux-toolkit.js.org/) + RTK Query |
| **Styling** | [TailwindCSS 4](https://tailwindcss.com/) |
| **Component Primitives** | [shadcn/ui](https://ui.shadcn.com/) (Radix UI) |
| **Charts** | [Recharts](https://recharts.org/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Date & Calendar** | Custom Khmer Lunar Calendar Engine (`khmer-lunar-calendar.ts`) |

---

## 📐 Architecture & State Management

```
                               +-----------------------------+
                               |     Next.js 16 App Router   |
                               +--------------+--------------+
                                              |
                                              v
                               +-----------------------------+
                               |      Redux Store Provider   |
                               |    (lib/redux/store.ts)     |
                               +--------------+--------------+
                                              |
                     +------------------------+------------------------+
                     |                                                 |
                     v                                                 v
        +-------------------------+                       +-------------------------+
        |       authSlice         |                       |        apiSlice         |
        |  - user profile         |                       |  (RTK Query Endpoints)  |
        |  - active roles         |                       +------------+------------+
        |  - permissions          |                                    |
        +-------------------------+                                    v
                                                      +---------------------------------+
                                                      |      baseQueryWithReauth        |
                                                      |  - credentials: 'include'       |
                                                      |  - auto refresh on 401          |
                                                      |  - /api/v1/auth/refresh         |
                                                      +----------------+----------------+
                                                                       |
                                                                       v
                                                      +---------------------------------+
                                                      |   Backend API (Port 3003)       |
                                                      |   http://localhost:3003/api/v1  |
                                                      +---------------------------------+
```

### RTK Query Modules
- **`authApi` (`lib/redux/api/authApi.ts`)**: `login`, `register`, `logout`, `getMe`.
- **`usersApi` (`lib/redux/api/usersApi.ts`)**: `listUsers`, `getUser`, `createUser`, `updateUser`, `deleteUser`, `uploadAvatar`.

---

## 🖨 Physical Print Calibration Engine

Printing official deeds onto preprinted government forms requires millimeter precision:

1. **Page Sizing Standards**:
   - Preprinted Form No. 6: `@page { size: 195mm 297mm; margin: 0; }`
   - Standard A4 Certificate: `@page { size: 210mm 297mm; margin: 0; }`

2. **Invisibility Masking (`fillOnly` Mode)**:
   - When `fillOnly = true`, static labels and lines are styled with `invisible` or `border-transparent`.
   - Only user data spans remain visible, landing precisely onto physical dotted lines when printed through laser printers.

3. **Coordinate Calibration (`components/final-sale-deed-print.tsx`)**:
   - `leftBase = 10mm` (Original 195mm) | `17.5mm` (A4 210mm)
   - `contentWidth = 175mm`
   - Absolute `top` positioning in millimeters ensures zero vertical drift between pages.

---

## 🔤 Khmer Typography & Diacritic Protection

Khmer scripts stack upper vowels (` ិ ` U+17B7), diacritics (` ់ ` U+17C7 - Bantoc), and lower vowels (` ូ ` U+17BC). To prevent characters from being clipped during rendering or printing:

- **No `truncate` on Khmer names**: Replaced `truncate` with `whitespace-nowrap overflow-visible`.
- **No `leading-none` on Khmer containers**: Replaced with `leading-normal` or explicit line-height headroom.
- **Font Sizes**: Standardized on `text-[15px]` for primary data values and `text-[12px]` for secondary labels.

---

## ⚙️ Environment Configuration

Create a `.env.local` file in the root of `property-declaration-admin`:

```ini
# Backend API Base URL (Point to NestJS backend)
NEXT_PUBLIC_API_URL="http://localhost:3003/api/v1"
```

---

## 🚀 Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. Run in development mode (starts on port 3000)
npm run dev

# 3. Build for production
npm run build

# 4. Start production server
npm run start
```

---

## 📁 Project Directory Layout

```
property-declaration-admin/
├── app/
│   ├── cis/                            # Cadastral Information System ledger
│   ├── dashboard/                      # Executive dashboard with charts & cards
│   ├── declarations/                   # Declarations CRUD table & modal viewer
│   ├── final-sale-deed/                # Standalone Final Sale Deed module (Form No. 6)
│   ├── inheritance/                    # Inheritance requests module
│   ├── login/                          # Glassmorphic login page with ShineBorder
│   ├── parcels/                        # Bulk parcel number update page
│   ├── required-document/              # Official transfer requirements checklist
│   ├── team/                           # Staff user administration page
│   ├── transfer-application/           # Property transfer applications module
│   ├── globals.css                     # Global styles & TailwindCSS 4 imports
│   ├── layout.tsx                      # Root layout with ReduxProvider & ThemeProvider
│   ├── page.tsx                        # Root redirect
│   └── print.css                       # Print styling & @page size rules
├── components/
│   ├── ui/                             # shadcn/ui components (buttons, dialogs, inputs)
│   ├── app-sidebar.tsx                 # Navigation sidebar
│   ├── auth-guard.tsx                  # Client route guard & token validator
│   ├── chart-area-interactive.tsx      # Recharts interactive area chart
│   ├── declarations-view.tsx           # Declarations management table
│   ├── final-sale-deed-form.tsx        # Form No. 6 comprehensive input form
│   ├── final-sale-deed-print.tsx       # Form No. 6 calibrated 195mm x 297mm print layout
│   ├── inheritance-request-form.tsx    # Inheritance input form
│   ├── inheritance-request-print.tsx   # Inheritance official print layout
│   ├── khmer-calendar-input-card.tsx   # Traditional Khmer lunar calendar picker
│   ├── natural-person-modal.tsx        # 6-tab modal editor for declarations & certificates
│   ├── official-declaration-document.tsx # 2-page scanned deed print layout
│   ├── official-cadastral-certificate.tsx # LMAP & HOUSE cadastral extract certificates
│   ├── transfer-application-form.tsx   # Property transfer application form
│   └── transfer-application-print.tsx  # Property transfer official print layout
├── lib/
│   ├── i18n/                           # Bilingual localization (km.json, en.json)
│   ├── redux/                          # Redux Toolkit store, slices, and RTK Query APIs
│   │   ├── api/                        # authApi, usersApi, baseQueryWithReauth
│   │   └── slices/                     # authSlice
│   ├── final-sale-deed-types.ts        # TypeScript models for Form No. 6
│   ├── inheritance-request-types.ts    # TypeScript models for inheritance requests
│   ├── khmer-lunar-calendar.ts         # Khmer lunar calendar conversion engine
│   ├── transfer-application-types.ts   # TypeScript models for transfer applications
│   └── types.ts                        # Shared declarations & cadastral definitions
├── public/                             # Static assets, fonts & logos
├── package.json                        # Scripts & dependencies
└── tsconfig.json                       # TypeScript compiler configuration
```

---

## 📚 Master Documentation Links

For cross-project architectural blueprints, backend API specifications, and detailed task checklists, visit the central documentation directory:

- [Product Requirements Document (`docs/PRD.md`)](../property-declaration-api/docs/PRD.md)
- [Implementation Plan & Phased Roadmap (`docs/PLAN.md`)](../property-declaration-api/docs/PLAN.md)
- [Granular Task Checklist (`docs/TASKS.md`)](../property-declaration-api/docs/TASKS.md)
- [Backend API README (`property-declaration-api/README.md`)](../property-declaration-api/README.md)

---

## 📄 License

Internal proprietary software — All Rights Reserved.
