const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const CryptoJS = require("crypto-js");

const app = express();

// ==================== MIDDLEWARE ====================
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(
  session({
    secret: "theking_secret_key_123",
    resave: false,
    saveUninitialized: true,
  })
);

// ==================== DATABASE JSON ====================
const USERS_DB = "./database/users.json";

function loadUsers() {
  if (!fs.existsSync(USERS_DB)) return [];
  return JSON.parse(fs.readFileSync(USERS_DB));
}

function saveUsers(data) {
  fs.writeFileSync(USERS_DB, JSON.stringify(data, null, 2));
}

// AES key untuk enkripsi login (opsional, transaksi di routes terpisah)
const AES_KEY = "THEKING-COFFEE-SECRET-256KEY";

function encrypt(text) {
  return CryptoJS.AES.encrypt(text, AES_KEY).toString();
}

function decrypt(cipher) {
  const bytes = CryptoJS.AES.decrypt(cipher, AES_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
}

// ==================== LOGIN ====================
app.post("/login", (req, res) => {
  const users = loadUsers();
  const { username, password } = req.body;

  const user = users.find((u) => u.username === username);
  if (!user) return res.json({ success: false, msg: "User tidak ditemukan" });

  const match = bcrypt.compareSync(password, user.password);
  if (!match) return res.json({ success: false, msg: "Password salah" });

  req.session.user = username;
  res.json({ success: true });
});

// ==================== LOGOUT ====================
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

// ==================== SESSION CHECK ====================
app.get("/session-check", (req, res) => {
  res.json({ loggedIn: !!req.session.user });
});

// ==================== ROUTES TRANSAKSI (FULL JSON + AES) ====================
const transactionRoutes = require("./routes/transaction");
app.use("/transaction", transactionRoutes);

// ==================== START SERVER ====================
app.listen(3000, () => console.log("Server running http://localhost:3000"));

// ===================== MANUAL AES DECRYPT =====================
app.post("/aes/decrypt", (req, res) => {
  if (!req.session.user) {
    return res.json({ success: false, msg: "Unauthorized" });
  }

  const { cipher } = req.body;
  if (!cipher) {
    return res.json({ success: false, msg: "Cipher kosong" });
  }

  try {
    // STEP 1: Base64 decode + AES decrypt
    const decryptedBytes = CryptoJS.AES.decrypt(cipher, AES_KEY);

    // STEP 2: Raw bytes (WordArray)
    const rawHex = decryptedBytes.toString(CryptoJS.enc.Hex);

    // STEP 3: UTF-8 plaintext
    const plaintext = decryptedBytes.toString(CryptoJS.enc.Utf8);

    res.json({
      success: true,
      steps: {
        base64: cipher,
        aes_raw_hex: rawHex,
        utf8: plaintext
      }
    });
  } catch (err) {
    res.json({
      success: false,
      msg: "Decrypt error"
    });
  }
});
