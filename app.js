require("dotenv").config();

const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());

// Global rate limiter (basic protection)
app.use(
  rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 120, // adjust later per route if needed
    message: "Too many requests, try again later.",
  })
);

/* =========================
   ROUTES
========================= */

// 🔐 AUTH (signup, login, OTP, reset)
const authRoutes = require("./routes/auth.routes");
app.use("/api/auth", authRoutes);

// 💰 WALLET (deposit)
const walletRoutes = require("./routes/wallet.routes");
app.use("/api/wallet", walletRoutes);

// 🧩 TASK SYSTEM
const taskRoutes = require("./routes/task.routes");
app.use("/api/tasks", taskRoutes);

// 📺 ADS (user action tracking)
const adRoutes = require("./routes/ad.routes");
app.use("/api/ads", adRoutes);

// 📡 ADS WEBHOOK (REAL AD NETWORK CALLBACK - NO AUTH)
const adWebhookRoutes = require("./routes/adWebhook.routes");
app.use("/api/ad-webhook", adWebhookRoutes);

// 🧑‍💼 ADMIN DASHBOARD API
const adminRoutes = require("./routes/admin.routes");
app.use("/api/admin", adminRoutes);

// 📊 ANALYTICS DASHBOARD API
const analyticsRoutes = require("./routes/analytics.routes");
app.use("/api/analytics", analyticsRoutes);

/* =========================
   HEALTH CHECK
========================= */
app.get("/", (req, res) => {
  res.json({
    status: "OK",
    message: "Task Platform API is running",
    timestamp: Date.now(),
  });
});

/* =========================
   ERROR HANDLING
========================= */
app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  res.status(500).json({
    message: "Internal Server Error",
  });
});

/* =========================
   START SERVER
========================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
