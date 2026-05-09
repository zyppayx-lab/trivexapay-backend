const { db } = require("../config/firebase");
const { verifyOTP } = require("../services/otp.service");
const bcrypt = require("bcrypt");
const { flagUser } = require("../services/fraud.service");

/**
 * VERIFY WITHDRAWAL (OTP + PIN + FRAUD CHECK)
 */
exports.verifyWithdrawal = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { withdrawalId, otp, pin } = req.body;

    const withdrawalRef = db.collection("withdrawals").doc(withdrawalId);
    const withdrawalDoc = await withdrawalRef.get();

    if (!withdrawalDoc.exists) {
      return res.status(404).json({ message: "Withdrawal not found" });
    }

    const withdrawal = withdrawalDoc.data();

    if (withdrawal.userId !== userId) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (withdrawal.status !== "pending") {
      return res.status(400).json({ message: "Already processed" });
    }

    const userRef = db.collection("users").doc(userId);
    const userDoc = await userRef.get();
    const user = userDoc.data();

    const walletRef = db.collection("wallets").doc(userId);
    const walletDoc = await walletRef.get();
    const wallet = walletDoc.data();

    // 🔐 OTP CHECK
    const otpValid = await verifyOTP(user.email, "withdrawal", otp);

    // 🔐 PIN CHECK
    const pinValid = await bcrypt.compare(pin, user.withdrawalPinHash);

    if (!otpValid || !pinValid) {
      return res.status(400).json({ message: "Invalid OTP or PIN" });
    }

    // 🚨 FRAUD DETECTION (UPDATED & FIXED)
    if (withdrawal.amount > wallet.balance * 0.8) {
      await flagUser(
        userId,
        "Large withdrawal attempt detected (80%+ of balance)",
        "high"
      );

      await withdrawalRef.update({
        status: "flagged",
      });

      return res.status(403).json({
        message: "Account flagged due to suspicious activity",
      });
    }

    // ✅ APPROVE WITHDRAWAL REQUEST
    await withdrawalRef.update({
      status: "processing",
      otpVerified: true,
    });

    res.json({
      message: "Withdrawal verified successfully, pending admin approval",
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
};
