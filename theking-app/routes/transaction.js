const express = require("express");
const fs = require("fs");
const path = require("path");
const CryptoJS = require("crypto-js");

const router = express.Router();

// Lokasi database
const TRANS_DB = path.join(__dirname, "../database/transactions.json");

// AES key harus sama dengan server.js
const AES_KEY = "THEKING-COFFEE-SECRET-256KEY";

// ===== LOAD & SAVE DATABASE =====
function loadTransactions() {
  if (!fs.existsSync(TRANS_DB)) return [];
  return JSON.parse(fs.readFileSync(TRANS_DB));
}

function saveTransactions(data) {
  fs.writeFileSync(TRANS_DB, JSON.stringify(data, null, 2));
}

// ===== AES Encrypt / Decrypt =====
function encrypt(text) {
  return CryptoJS.AES.encrypt(text, AES_KEY).toString();
}

function decrypt(cipher) {
  const bytes = CryptoJS.AES.decrypt(cipher, AES_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
}

// ================= GET ALL (ENCRYPTED + DECRYPTED) =================
router.get("/list", (req, res) => {
  let db = loadTransactions();

  const decrypted = db.map((tx) => ({
    customer: decrypt(tx.customer),
    menu: decrypt(tx.menu),
    price: Number(decrypt(tx.price)),
    time: Number(decrypt(tx.time)),
  }));

  res.json({
    success: true,
    encrypted: db,
    decrypted,
  });
});

// ================= ADD (ENCRYPTED) =================
router.post("/add", (req, res) => {
  const { customer, menu, price } = req.body;

  if (!customer || !menu || !price) {
    return res.json({ success: false, msg: "Data transaksi tidak lengkap" });
  }

  let encrypted = {
    customer: encrypt(customer),
    menu: encrypt(menu),
    price: encrypt(price.toString()),
    time: encrypt(Date.now().toString()),
  };

  let db = loadTransactions();
  db.push(encrypted);

  saveTransactions(db);

  res.json({ success: true, encrypted });
});

module.exports = router;
