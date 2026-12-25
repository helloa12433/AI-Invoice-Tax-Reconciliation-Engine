const validGstRates = [0, 5, 12, 18, 28];

const processedInvoices = new Set();

const round = (value) =>
    Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const normalize = (value) =>
    String(value || "").trim().toLowerCase();

function validateDocuments(po, invoice) {

    // STAGE 1: IDENTITY VERIFICATION

    const identityChecks = {
        buyerName:
            normalize(po.buyerName) !== "" &&
            normalize(po.buyerName) === normalize(invoice.buyerName),

        supplierName:
            normalize(po.supplierName) !== "" &&
            normalize(po.supplierName) === normalize(invoice.supplierName),

        poNumber:
            normalize(po.poNumber) !== "" &&
            (
                !invoice.poNumber ||
                normalize(po.poNumber) === normalize(invoice.poNumber)
            ),

        productName:
            normalize(po.productName) !== "" &&
            normalize(po.productName) === normalize(invoice.productName)
    };

    const identityErrors = [];

    if (!identityChecks.buyerName) {
        identityErrors.push(
            `Invalid Document: Buyer identity mismatch (PO: ${po.buyerName || "Missing"}, Invoice: ${invoice.buyerName || "Missing"}). Cannot reconcile.`
        );
    }

    if (!identityChecks.supplierName) {
        identityErrors.push(
            `Invalid Document: Supplier identity mismatch (PO: ${po.supplierName || "Missing"}, Invoice: ${invoice.supplierName || "Missing"}). Cannot reconcile.`
        );
    }

    if (!identityChecks.poNumber) {
        identityErrors.push(
            `Invalid Document: PO reference mismatch (PO: ${po.poNumber || "Missing"}, Invoice: ${invoice.poNumber || "Missing"}). Cannot reconcile.`
        );
    }

    if (!identityChecks.productName) {
        identityErrors.push(
            `Invalid Document: Product mismatch (PO: ${po.productName || "Missing"}, Invoice: ${invoice.productName || "Missing"}). Cannot reconcile.`
        );
    }

    if (identityErrors.length > 0) {
        return {
            po,
            invoice,
            status: "INVALID_DOCUMENT",
            identityChecks,
            comparison: identityChecks,
            errors: identityErrors,
            warnings: []
        };
    }

    // STAGE 2: FINANCIAL VERIFICATION

    const errors = [];
    const warnings = [];

    const invoiceNumber = normalize(invoice.invoiceNumber);

    if (!invoiceNumber) {
        errors.push("Invoice number is missing.");
    } else if (processedInvoices.has(invoiceNumber)) {
        errors.push(`Duplicate invoice detected: ${invoice.invoiceNumber}`);
    }

    // GST SLAB VALIDATION

    if (!validGstRates.includes(Number(po.gstRate))) {
        errors.push(`Invalid GST rate in Purchase Order: ${po.gstRate}.`);
    }

    if (!validGstRates.includes(Number(invoice.gstRate))) {
        errors.push(`Invalid GST rate in Invoice: ${invoice.gstRate}.`);
    }

    // GST RATE COMPARISON

    const gstRateMatches =
        po.gstRate !== null &&
        invoice.gstRate !== null &&
        Number(po.gstRate) === Number(invoice.gstRate);

    if (!gstRateMatches) {
        errors.push(
            `GST rate mismatch: PO ${po.gstRate}% vs Invoice ${invoice.gstRate}%.`
        );
    }

    // QUANTITY COMPARISON

    const quantityMatches =
        Number(po.quantity) === Number(invoice.quantity);

    if (!quantityMatches) {
        errors.push(
            `Quantity mismatch: Ordered ${po.quantity} units, billed ${invoice.quantity} units.`
        );
    }

    // UNIT PRICE COMPARISON

    const unitPriceMatches =
        po.unitPrice == null && invoice.unitPrice == null
            ? true
            : po.unitPrice != null &&
              invoice.unitPrice != null &&
              round(po.unitPrice) === round(invoice.unitPrice);

    if (!unitPriceMatches) {
        errors.push(
            `Unit price mismatch: PO ₹${po.unitPrice ?? "Missing"} vs Invoice ₹${invoice.unitPrice ?? "Missing"}.`
        );
    }

    // LINE ITEM MATH VALIDATION

    function checkLineItem(document, name) {
        if (
            document.unitPrice == null ||
            document.quantity == null ||
            document.baseAmount == null
        ) {
            return;
        }

        const expectedAmount = round(
            Number(document.quantity) * Number(document.unitPrice)
        );

        if (expectedAmount !== round(document.baseAmount)) {
            errors.push(
                `Line-item math mismatch: ${document.quantity} × ₹${document.unitPrice} does not equal Base Amount ₹${document.baseAmount}.`
            );
        }
    }

    checkLineItem(po, "Purchase Order");
    checkLineItem(invoice, "Invoice");

    // DOCUMENT DATE VALIDATION

    let documentDateMatches = true;

    if (po.documentDate && invoice.documentDate) {
        const poDate = new Date(po.documentDate);
        const invoiceDate = new Date(invoice.documentDate);

        if (
            !Number.isNaN(poDate.getTime()) &&
            !Number.isNaN(invoiceDate.getTime())
        ) {
            documentDateMatches = invoiceDate >= poDate;
        }

        if (!documentDateMatches) {
            errors.push(
                "Invalid Date: Invoice date cannot be earlier than PO date."
            );
        }
    }

    // BASE AMOUNT COMPARISON

    const baseAmountMatches =
        po.baseAmount !== null &&
        invoice.baseAmount !== null &&
        round(po.baseAmount) === round(invoice.baseAmount);

    if (!baseAmountMatches) {
        errors.push(
            `Base amount mismatch: PO ₹${po.baseAmount} vs Invoice ₹${invoice.baseAmount}.`
        );
    }

    // INTERNAL TAX CALCULATION

    function checkTax(document, name) {
        if (
            document.baseAmount === null ||
            document.gstRate === null ||
            document.taxAmount === null
        ) {
            errors.push(`${name}: Required tax calculation fields are missing.`);
            return;
        }

        const expectedTax = round(
            Number(document.baseAmount) * Number(document.gstRate) / 100
        );

        if (round(document.taxAmount) !== expectedTax) {
            errors.push(
                `${name}: Incorrect GST amount. Expected ₹${expectedTax}, found ₹${document.taxAmount}.`
            );
        }
    }

    checkTax(po, "Purchase Order");
    checkTax(invoice, "Invoice");

    // TAX AMOUNT COMPARISON

    const taxAmountMatches =
        po.taxAmount !== null &&
        invoice.taxAmount !== null &&
        round(po.taxAmount) === round(invoice.taxAmount);

    if (!taxAmountMatches) {
        errors.push(
            `Tax amount mismatch: PO ₹${po.taxAmount} vs Invoice ₹${invoice.taxAmount}.`
        );
    }

    // INTERNAL TOTAL CALCULATION

    function checkTotal(document, name) {
        if (
            document.baseAmount === null ||
            document.taxAmount === null ||
            document.totalAmount === null
        ) {
            errors.push(`${name}: Required total calculation fields are missing.`);
            return;
        }

        const expectedTotal = round(
            Number(document.baseAmount) + Number(document.taxAmount)
        );

        if (round(document.totalAmount) !== expectedTotal) {
            errors.push(
                `${name}: Incorrect total amount. Expected ₹${expectedTotal}, found ₹${document.totalAmount}.`
            );
        }
    }

    checkTotal(po, "Purchase Order");
    checkTotal(invoice, "Invoice");

    // PO AND INVOICE TOTAL COMPARISON

    const totalAmountMatches =
        po.totalAmount !== null &&
        invoice.totalAmount !== null &&
        round(po.totalAmount) === round(invoice.totalAmount);

    if (!totalAmountMatches) {
        errors.push(
            `Total amount mismatch: PO ₹${po.totalAmount} vs Invoice ₹${invoice.totalAmount}.`
        );
    }

    if (invoiceNumber) {
        processedInvoices.add(invoiceNumber);
    }

    const comparison = {
        buyerName: identityChecks.buyerName,
        supplierName: identityChecks.supplierName,
        productName: identityChecks.productName,
        poNumber: identityChecks.poNumber,
        quantity: quantityMatches,
        unitPrice: unitPriceMatches,
        documentDate: documentDateMatches,
        baseAmount: baseAmountMatches,
        gstRate: gstRateMatches,
        taxAmount: taxAmountMatches,
        totalAmount: totalAmountMatches
    };

    return {
        po,
        invoice,
        status: errors.length === 0 ? "MATCHED" : "MISMATCH",
        identityChecks,
        comparison,
        errors,
        warnings
    };
}

module.exports = { validateDocuments };