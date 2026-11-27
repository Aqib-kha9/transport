# Transport Booking Management Software (ERP)

A comprehensive, enterprise-grade Transport Booking Management Software (Full Truck Load - FTL Brokerage & Logistics) built with React, TypeScript, and Tailwind CSS.

## 🚀 Key Features (As per Scope of Work)

### 1. Bilty Management (Lorry Receipt / LR)
- **Create New Bilty (LR)**: Complete consignment note generator with Consignor/Consignee particulars, transit route, door delivery details, and assigned vehicle.
- **Dynamic Goods Items**: Multi-item packaging entries (Bags, Boxes, Bundles, Drums, Rolls, Cartons, Crates) with actual vs charged weight calculations, rate types (Per Kg, Per Ton, Per Pkg, Fixed FTL).
- **Comprehensive Freight Breakdown**: Basic freight, Hamali / Loading charges, Bilty / Statistical charges, Door delivery, Other charges.
- **GST Compliance (GTA SAC: 9965)**:
  - Reverse Charge Mechanism (RCM - 5%) & Forward Charge (FCM - 12%/5%).
  - Automatic Intra-State (CGST + SGST) vs Inter-State (IGST) tax calculation based on place of supply.
  - Payment types: `PAID`, `TO_PAY`, `TBB` (To Be Billed).
  - Compliance tracking: E-Way Bill Number, Expiry Date, Consignor Invoice # & Value.
- **4-Copy Official Print / PDF Format**:
  - `Consignor Copy`
  - `Consignee Copy`
  - `Driver / Transporter Copy`
  - `Office / Billing Copy`
  - Carriage by Road Act, 2007 compliant declarations and signatures.
- **Full CRUD & Register**: Filter by payment mode, status, stations, date ranges, and export to CSV.

### 2. Challan Management (Loading Challan / Dispatch Memo)
- **Truck Loading Challan**: Vehicle details (Truck No, Body Type, Capacity), Fleet Owner particulars, Driver contact and Driving License (DL) number.
- **Multi-Bilty Consolidation (Core FTL Requirement)**: Associate and load multiple Bilties into a single truck booking with live totals of cargo weight, packages, and customer revenue.
- **Truck Hire Financial Settlement**:
  - Agreed Truck Hire Freight rate.
  - Driver Advances (Cash & Bank/UPI).
  - Diesel / Fuel slip amount and petrol pump name.
  - Brokerage commission and Mamool deductions.
  - Net Balance Payable to Driver at Destination.
- **Official Print / PDF Layout**: Truck dispatch memo with manifest of loaded bilties, driver acknowledgement clause, and financial settlement slip.
- **Full CRUD & Status Lifecycle**: Prepared, Dispatched, In Transit, Arrived, Settled.

### 3. GST Reports (SAC 9965)
- Date-wise GST registers with quick presets (This Month, Last Month, Current Quarter, All Time).
- RCM vs Forward Charge breakdown.
- Detailed audit register matching GSTR-1 standards.
- One-click **Export to CSV / Excel** and Printable CA Tax Audit Register.

### 4. Booking Records & Monthly FTL Hub
- Monthly tabs with turnover, total tonnage, customer freight billed, truck hire paid, and **Estimated Gross Broker Margin**.
- Multi-Bilty FTL Truck Load visualizer showing every trip and its associated consignments.
- Unassigned Bilties queue to dispatch pending loads in one click.

### 5. Master Directories (Full CRUD)
- **Party Master**: Senders, Receivers, Fleet Owners, and Commission Brokers.
- **Fleet & Drivers Master**: Saved vehicles, capacities, owners, and default drivers.
- **Stations & Routes Master**: Origin/destination corridors, road distances, transit days, and benchmark freight rates.
- **System Settings**: Transporter registered profile, GSTIN, bank details, auto-numbering prefixes, and Carriage by Road terms.

---

## 🛠️ Technology Stack
- **React 18**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Lucide Icons**
- **LocalStorage Data Persistence** (with Instant Demo Reset)

---

## 💻 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or pnpm

### Installation
```bash
npm install
```

### Run Locally
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Build for Production
```bash
npm run build
```
