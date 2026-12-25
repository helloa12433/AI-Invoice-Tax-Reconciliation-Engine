const { parseDocument } = require("../services/llmParser.service");
const { validateDocuments } = require("../services/validator.service");

function getDocumentInput(file, text) {
    if (file) {
        if (file.mimetype !== "application/pdf") {
            throw new Error("Only PDF files are allowed.");
        }

        if (!file.buffer) {
            throw new Error("PDF file buffer is missing.");
        }

        return {
            buffer: file.buffer,
            mimeType: file.mimetype
        };
    }

    if (typeof text === "string" && text.trim()) {
        return text.trim();
    }

    throw new Error("Please upload a PDF or provide document text.");
}

async function reconcileInvoice(req, res) {
    try {
        const poInput = getDocumentInput(
            req.files?.poFile?.[0],
            req.body.poText
        );

        const invoiceInput = getDocumentInput(
            req.files?.invoiceFile?.[0],
            req.body.invoiceText
        );

        const [po, invoice] = await Promise.all([
            parseDocument(poInput, "po"),
            parseDocument(invoiceInput, "invoice")
        ]);

        const result = validateDocuments(po, invoice);

        return res.status(200).json(result);

    } catch (error) {
        console.error("Reconciliation error:", error.message);

        return res.status(400).json({
            message: error.message || "Reconciliation failed."
        });
    }
}

module.exports = { reconcileInvoice };