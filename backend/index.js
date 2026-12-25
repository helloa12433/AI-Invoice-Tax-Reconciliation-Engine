require("dotenv").config();

const express = require("express");
const cors = require("cors");
const invoiceRoutes = require("./routes/invoice.routes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/api", invoiceRoutes);

app.get("/", (req, res) => {
  res.send("AI Invoice Reconciliation API is running.");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});