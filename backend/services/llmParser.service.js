const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-3.5-flash-lite",
    generationConfig: {
        responseMimeType: "application/json"
    }
});

async function parseDocument(input, type) {
    const isPO = type === "po";
    const isPDF = typeof input === "object" && input.buffer;

    const prompt = `
Extract all information from this document accurately.

Document type: ${isPO ? "Receiver Purchase Order" : "Supplier Invoice"}

Return ONLY valid JSON with these exact field names:

{
    "poNumber": null,
    "invoiceNumber": null,
    "buyerName": null,
    "supplierName": null,
    "productName": null,
    "quantity": 1,
    "unitPrice": null,
    "documentDate": null,
    "baseAmount": null,
    "gstRate": null,
    "taxAmount": null,
    "totalAmount": null
}

Rules:

1. Always use the exact property name "gstRate".
2. Extract GST percentage as a number, for example 18.
3. Never use "taxRate" instead of "gstRate".
4. For a Purchase Order, invoiceNumber must be null.
5. If invoice number is N/A, return null.
6. Extract poNumber from the PO number or invoice reference.
7. buyerName is the company purchasing the goods.
8. supplierName is the company supplying the goods.
9. Extract productName exactly as written.
10. Extract quantity as a number.
11. If quantity is not mentioned, use 1.
12. Extract unitPrice as a number. If absent, use null.
13. Extract documentDate in YYYY-MM-DD format.
14. If document date is absent or unclear, use null.
15. Extract financial values as numbers without currency symbols.
16. Never calculate or guess missing financial values. Use null.
17. Do not interchange buyerName and supplierName.
18. Read the original document carefully. Do not assume missing information.

Return only JSON. No markdown or explanation.
`;

    let result;

    if (isPDF) {
        result = await model.generateContent([
            {
                inlineData: {
                    data: input.buffer.toString("base64"),
                    mimeType: "application/pdf"
                }
            },
            {
                text: prompt
            }
        ]);
    } else {
        result = await model.generateContent(
            `${prompt}\n\nDocument:\n${input}`
        );
    }

    let response = result.response.text().trim();

    response = response
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "");

    const data = JSON.parse(response);

    const numberFields = [
        "baseAmount",
        "gstRate",
        "taxAmount",
        "totalAmount",
        "quantity",
        "unitPrice"
    ];

    for (const field of numberFields) {
        if (
            data[field] === null ||
            data[field] === undefined ||
            data[field] === ""
        ) {
            data[field] = null;
        } else {
            const value = Number(
                String(data[field])
                    .replace("%", "")
                    .replace(/,/g, "")
                    .trim()
            );

            data[field] = Number.isFinite(value) ? value : null;
        }
    }

    if (data.quantity === null || data.quantity <= 0) {
        data.quantity = 1;
    }

    const stringFields = [
        "poNumber",
        "invoiceNumber",
        "buyerName",
        "supplierName",
        "productName"
    ];

    for (const field of stringFields) {
        data[field] =
            typeof data[field] === "string" && data[field].trim()
                ? data[field].trim()
                : null;
    }

    if (
        typeof data.documentDate !== "string" ||
        !data.documentDate.trim()
    ) {
        data.documentDate = null;
    } else {
        data.documentDate = data.documentDate.trim();
    }

    if (isPO) {
        data.invoiceNumber = null;
    }

    return {
        poNumber: data.poNumber,
        invoiceNumber: data.invoiceNumber,
        buyerName: data.buyerName,
        supplierName: data.supplierName,
        productName: data.productName,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        documentDate: data.documentDate,
        baseAmount: data.baseAmount,
        gstRate: data.gstRate,
        taxAmount: data.taxAmount,
        totalAmount: data.totalAmount
    };
}

module.exports = { parseDocument };