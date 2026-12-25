const express = require("express");
const multer = require("multer");

const { reconcileInvoice } = require("../controllers/invoice.controller");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

router.post(
  "/reconcile",
  upload.fields([
    { name: "poFile", maxCount: 1 },
    { name: "invoiceFile", maxCount: 1 }
  ]),
  reconcileInvoice
);

module.exports = router;