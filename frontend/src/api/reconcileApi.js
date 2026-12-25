const API_URL = "http://localhost:5000/api/reconcile";

export async function reconcileInvoice(po, invoice) {
  const formData = new FormData();

  if (po.file) {
    formData.append("poFile", po.file);
  } else {
    formData.append("poText", po.text);
  }

  if (invoice.file) {
    formData.append("invoiceFile", invoice.file);
  } else {
    formData.append("invoiceText", invoice.text);
  }

  const response = await fetch(API_URL, {
    method: "POST",
    body: formData
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Reconciliation failed.");
  }

  return data;
}