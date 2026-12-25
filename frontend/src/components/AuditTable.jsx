import React from "react";

function AuditTable({ result }) {
    if (!result) return null;

    const {
        po,
        invoice,
        status,
        errors = [],
        comparison = {}
    } = result;

    const invalidDocument = status === "INVALID_DOCUMENT";

    const rows = [
        {
            label: "Buyer Name",
            field: "buyerName",
            po: po?.buyerName,
            invoice: invoice?.buyerName
        },
        {
            label: "Supplier Name",
            field: "supplierName",
            po: po?.supplierName,
            invoice: invoice?.supplierName
        },
        {
            label: "Product",
            field: "productName",
            po: po?.productName,
            invoice: invoice?.productName
        },
        {
            label: "PO Number",
            field: "poNumber",
            po: po?.poNumber,
            invoice: invoice?.poNumber || "N/A"
        },
        {
            label: "Invoice Number",
            field: "invoiceNumber",
            po: "N/A",
            invoice: invoice?.invoiceNumber || "N/A"
        },
        {
            label: "Quantity",
            field: "quantity",
            po: po?.quantity,
            invoice: invoice?.quantity
        },
        {
            label: "Unit Price",
            field: "unitPrice",
            po: po?.unitPrice != null ? `₹${po.unitPrice}` : "Missing",
            invoice: invoice?.unitPrice != null
                ? `₹${invoice.unitPrice}`
                : "Missing"
        },
        {
            label: "Document Date",
            field: "documentDate",
            po: po?.documentDate,
            invoice: invoice?.documentDate
        },
        {
            label: "Base Amount",
            field: "baseAmount",
            po: po?.baseAmount,
            invoice: invoice?.baseAmount
        },
        {
            label: "GST Rate",
            field: "gstRate",
            po: po?.gstRate != null ? `${po.gstRate}%` : "Missing",
            invoice: invoice?.gstRate != null
                ? `${invoice.gstRate}%`
                : "Missing"
        },
        {
            label: "Tax Amount",
            field: "taxAmount",
            po: po?.taxAmount,
            invoice: invoice?.taxAmount
        },
        {
            label: "Total Amount",
            field: "totalAmount",
            po: po?.totalAmount,
            invoice: invoice?.totalAmount
        }
    ];

    function isMismatch(field) {
        if (invalidDocument) {
            return (
                ["buyerName", "supplierName", "productName", "poNumber"]
                    .includes(field) &&
                comparison[field] === false
            );
        }

        return field !== "invoiceNumber" && comparison[field] === false;
    }

    const cellStyle = (mismatch) => ({
        padding: "12px",
        borderBottom: "1px solid #334155",
        color: mismatch ? "#ff4d4f" : "inherit",
        backgroundColor: mismatch
            ? "rgba(255, 0, 0, 0.10)"
            : "transparent",
        fontWeight: mismatch ? "600" : "400"
    });

    return (
        <div className="audit-result">
            <div
                style={{
                    padding: "14px",
                    marginBottom: "18px",
                    borderRadius: "8px",
                    backgroundColor: invalidDocument
                        ? "#7f1d1d"
                        : status === "MATCHED"
                        ? "#14532d"
                        : "#78350f",
                    color: "#ffffff",
                    fontWeight: "bold",
                    textAlign: "center"
                }}
            >
                {invalidDocument
                    ? "INVALID DOCUMENT — CANNOT RECONCILE"
                    : status === "MATCHED"
                    ? "MATCHED"
                    : "MISMATCH"}
            </div>

            {invalidDocument && (
                <div
                    style={{
                        backgroundColor: "#450a0a",
                        color: "#fecaca",
                        border: "1px solid #ef4444",
                        borderRadius: "8px",
                        padding: "14px",
                        marginBottom: "18px"
                    }}
                >
                    <strong>Identity Verification Failed</strong>

                    {errors.map((error, index) => (
                        <p key={index}>{error}</p>
                    ))}

                    <strong>
                        Financial verification was not performed.
                    </strong>
                </div>
            )}

            <h3>Document Comparison</h3>

            <div style={{ overflowX: "auto" }}>
                <table
                    style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        textAlign: "left"
                    }}
                >
                    <thead>
                        <tr>
                            <th style={cellStyle(false)}>Field</th>
                            <th style={cellStyle(false)}>Receiver PO</th>
                            <th style={cellStyle(false)}>Supplier Invoice</th>
                        </tr>
                    </thead>

                    <tbody>
                        {rows.map((row) => {
                            const mismatch = isMismatch(row.field);

                            return (
                                <tr key={row.field}>
                                    <td style={cellStyle(mismatch)}>
                                        {row.label}
                                    </td>

                                    <td style={cellStyle(mismatch)}>
                                        {row.po ?? "Missing"}
                                    </td>

                                    <td style={cellStyle(mismatch)}>
                                        {row.invoice ?? "Missing"}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {!invalidDocument && errors.length > 0 && (
                <div style={{ marginTop: "20px" }}>
                    <h3>Financial Verification Errors</h3>

                    {errors.map((error, index) => (
                        <p
                            key={index}
                            style={{ color: "#ff4d4f" }}
                        >
                            • {error}
                        </p>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AuditTable;