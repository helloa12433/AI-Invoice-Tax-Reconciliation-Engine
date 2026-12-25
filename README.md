# AI Invoice & Tax Reconciliation Agent

## Project Overview

A 2-way reconciliation tool that compares a Buyer's Purchase Order (PO) with a Supplier's Invoice.

It accepts PDF uploads and text input, uses Gemini to extract document details, and validates them using deterministic JavaScript logic.

It helps identify identity mismatches, incorrect calculations, GST errors, date issues, and duplicate invoices.

live url: https://ai-invoice-tax-reconciliation-engin.vercel.app/

## How It Works

The system follows a two-stage validation process.

### Stage 1: Identity Gatekeeper

First, it verifies:
- Buyer Name
- Supplier Name
- Product
- PO Number

If any identity field does not match, processing stops and the document is marked `INVALID_DOCUMENT`.

### Stage 2: Deterministic Financial & Tax Audit

After identity verification, JavaScript checks:

- **Line-item calculation:** Quantity × Unit Price = Base Amount.
- **Quantity and price:** Compares invoice values against the PO.
- **GST slabs:** Validates Indian GST rates (0%, 5%, 12%, 18%, 28%).
- **Tax calculation:** Checks GST amount and final invoice total.
- **Invoice date:** Ensures the invoice date is not earlier than the PO date.
- **Duplicate detection:** Checks previously processed invoice numbers.

Gemini handles document extraction. All financial calculations and validation are performed using JavaScript.

## Project Structure

```text
AI-Invoice-Tax-Reconciliation-Agent/
│
├── backend/
│   ├── index.js
│   ├── routes/
│   │   └── invoice.routes.js
│   ├── controllers/
│   │   └── invoice.controller.js
│   └── services/
│       ├── llmParser.service.js
│       └── validator.service.js
│
└── frontend/
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── UploadBox.jsx
        │   └── AuditTable.jsx
        └── api/
            └── reconcileApi.js
```

### File Responsibilities

| File / Folder | Responsibility |
|---|---|
| `backend/` | Contains the Express backend. |
| `index.js` | Starts the backend server. |
| `routes/` | Defines API endpoints. |
| `invoice.routes.js` | Maps reconciliation requests to the controller. |
| `controllers/` | Handles incoming requests and responses. |
| `invoice.controller.js` | Coordinates document parsing and validation. |
| `services/` | Contains core application logic. |
| `llmParser.service.js` | Extracts structured data from PDFs and text using Gemini. |
| `validator.service.js` | Performs identity, financial, GST, date, and duplicate checks. |
| `frontend/` | Contains the React application. |
| `App.jsx` | Main application interface. |
| `UploadBox.jsx` | Handles PO and invoice input. |
| `AuditTable.jsx` | Displays extracted data and validation results. |
| `reconcileApi.js` | Sends reconciliation requests to the backend. |

## Sample Audit States

The system produces three possible audit states:

| Status | Meaning | Example |
|---|---|---|
| `MATCHED` | All validation checks pass. | PO and invoice values match. |
| `MISMATCH` | Identities match, but financial or tax checks fail. | PO quantity is 10, but invoice quantity is 8. |
| `INVALID_DOCUMENT` | Document identity does not match. | Buyer name or PO number differs. |

## Quick Local Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd AI-Invoice-Tax-Reconciliation-Agent
```

### 2. Configure Environment Variables

Create a `.env` file inside `backend/`:

```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key
```

### 3. Install Dependencies

Backend:

```bash
cd backend
npm install
```

Frontend (in a separate terminal):

```bash
cd frontend
npm install
```

### 4. Run the Application

Start the backend:

```bash
cd backend
node index.js
```

Start the frontend:

```bash
cd frontend
npm run dev
```

Open the frontend URL displayed in your terminal.

## Tech Stack

- **Frontend:** React, JavaScript
- **Backend:** Node.js, Express.js
- **Document Extraction:** Google Gemini API
- **Validation:** JavaScript
- **Input Formats:** PDF and text
