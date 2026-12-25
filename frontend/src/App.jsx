import { useState } from "react";
import UploadBox from "./components/UploadBox";
import AuditTable from "./components/AuditTable";
import { reconcileInvoice } from "./api/reconcileApi";

const demoPO = `PO Number: PO-1001
Buyer Name: Google
Supplier Name: Microsoft
Product Name: Laptop
Quantity: 10
Unit Price: 100
Document Date: 2026-12-20
Base Amount: 1000
GST Rate: 18%
Tax Amount: 180
Total Amount: 1180`;

const demoInvoice = `Invoice Number: INV-2001
PO Number: PO-1001
Buyer Name: Google
Supplier Name: Microsoft
Product Name: Laptop
Quantity: 10
Unit Price: 100
Document Date: 2026-12-21
Base Amount: 1200
GST Rate: 20%
Tax Amount: 240
Total Amount: 1440`;

const validPO = `PO Number: PO-1002
Buyer Name: Google
Supplier Name: Microsoft
Product Name: Laptop
Quantity: 10
Unit Price: 100
Document Date: 2026-12-20
Base Amount: 1000
GST Rate: 18%
Tax Amount: 180
Total Amount: 1180`;

function createValidInvoice() {
  const invoiceId = `INV-${Math.floor(1000 + Math.random() * 9000)}`;

  return `Invoice Number: ${invoiceId}
PO Number: PO-1002
Buyer Name: Google
Supplier Name: Microsoft
Product Name: Laptop
Quantity: 10
Unit Price: 100
Document Date: 2026-12-21
Base Amount: 1000
GST Rate: 18%
Tax Amount: 180
Total Amount: 1180`;
}

function App() {
  const [po, setPO] = useState({ file: null, text: "" });
  const [invoice, setInvoice] = useState({ file: null, text: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function loadDemo(poText, invoiceText) {
    setPO({ file: null, text: poText });
    setInvoice({ file: null, text: invoiceText });
    setResult(null);
    setError("");
  }

  async function handleReconcile() {
    if (
      (!po.file && !po.text.trim()) ||
      (!invoice.file && !invoice.text.trim())
    ) {
      setError("Please provide both the Receiver PO and Supplier Invoice.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await reconcileInvoice(po, invoice);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app">
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">R</span>
          <div>
            <span className="brand-name">RECONCILE</span>
            <span className="brand-subtitle">AI FINANCE OPERATIONS</span>
          </div>
        </div>

        <div className="nav-right">
          <span className="system-status">
            <span className="status-dot" />
            SYSTEM READY
          </span>
          <span className="nav-label">2-WAY AUDIT</span>
        </div>
      </header>

      <section className="workflow">
        <div className="workflow-heading">
          <div>
            <span className="section-kicker">
              INTELLIGENT DOCUMENT CONTROL
            </span>
            <h1>From documents to verified decisions.</h1>
            <p>
              One streamlined workflow for invoice accuracy and tax compliance.
            </p>
          </div>
          <div className="workflow-tag">AI-POWERED AUDIT</div>
        </div>

        <div className="workflow-steps">
          <div className="workflow-step">
            <div className="step-top">
              <span className="step-number">01</span>
              <span className="step-icon">⇧</span>
            </div>
            <h3>Document Input</h3>
            <p>Upload Buyer PO and Supplier Invoice as PDF or text.</p>
            <span className="step-meta">TWO SOURCE DOCUMENTS</span>
          </div>

          <div className="workflow-connector">
            <span />
          </div>

          <div className="workflow-step">
            <div className="step-top">
              <span className="step-number">02</span>
              <span className="step-icon">⌘</span>
            </div>
            <h3>AI Data Extraction</h3>
            <p>Extract parties, product details, quantity, GST and amounts.</p>
            <span className="step-meta">STRUCTURED DATA</span>
          </div>

          <div className="workflow-connector">
            <span />
          </div>

          <div className="workflow-step">
            <div className="step-top">
              <span className="step-number">03</span>
              <span className="step-icon">✓</span>
            </div>
            <h3>2-Way Audit</h3>
            <p>Detect identity mismatches, quantity, pricing and tax errors.</p>
            <span className="step-meta">VALIDATION REPORT</span>
          </div>
        </div>
      </section>

      <section className="workspace">
        <div className="workspace-header">
          <div>
            <span className="section-kicker">AUDIT WORKSPACE</span>
            <h2>Invoice Reconciliation</h2>
            <p>Compare the purchase order against the supplier invoice.</p>
          </div>

          <div className="demo-actions">
            <button
              className="demo-button demo-mismatch"
              onClick={() => loadDemo(demoPO, demoInvoice)}
            >
              Load Mismatch Demo
            </button>

            <button
              className="demo-button demo-valid"
              onClick={() => loadDemo(validPO, createValidInvoice())}
            >
              Load Valid Match Demo
            </button>
          </div>
        </div>

        <div className="input-heading">
          <h3>Source Documents</h3>
          <span className="input-hint">PDF UPLOAD OR TEXT INPUT</span>
        </div>

        <div className="input-grid">
          <UploadBox
            title="Receiver / Buyer PO"
            description="The agreed purchase order"
            value={po}
            onChange={setPO}
          />

          <UploadBox
            title="Supplier Invoice"
            description="The bill received from supplier"
            value={invoice}
            onChange={setInvoice}
          />
        </div>

        <button
          className="reconcile-button"
          onClick={handleReconcile}
          disabled={loading}
        >
          <span>
            {loading ? "Processing documents..." : "Run Reconciliation"}
          </span>
          <span className="button-arrow">→</span>
        </button>

        {error && <div className="error-box">{error}</div>}

        {result && <AuditTable result={result} />}
      </section>

      <footer>
        <span>
          RECONCILE{" "}
          <span className="footer-muted">
            · AI Invoice & Tax Reconciliation
          </span>
        </span>
        <span>SECURE DOCUMENT VALIDATION · POWERED BY GEMINI</span>
      </footer>
    </main>
  );
}

export default App;