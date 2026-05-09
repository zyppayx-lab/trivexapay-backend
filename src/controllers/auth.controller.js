const bcrypt = require("bcrypt");
const { db } = require("../config/firebase");
const { sendOTP, verifyOTP } = require("../services/otp.service");
const { createWallet } = require("../services/wallet.service");
const { signToken } = require("../services/jwt.service");
const { v4: uuidv4 } = require("uuid");

// SIGNUP
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;

    const userSnap = await db.collection("users").where("email", "==", email).get();
    if (!userSnap.empty) return res.status(400).json({ message: "User exists" });

    const hashed = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    await db.collection("users").doc(userId).set({
      id: userId,
      email,
      password: hashed,
      verified: false,
      createdAt: Date.now(),
    });

    await sendOTP(email, "verify");

    return res.json({ message: "OTP sent to email" });
  } catch (err) {
    return res.status(500).json(err.message);
  }
};

// VERIFY OTP (SIGNUP)
exports.verifySignupOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const valid = await verifyOTP(email, otp);
    if (!valid) return res.status(400).json({ message: "Invalid OTP" });

    const userSnap = await db.collection("users").where("email", "==", email).get();

    const userDoc = userSnap.docs[0];

    await db.collection("users").doc(userDoc.id).update({
      verified: true,
    });

    // AUTO WALLET CREATION
    await createWallet(userDoc.id);

    return res.json({ message: "Account verified" });
  } catch (err) {
    return res.status(500).json(err.message);
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const snap = await db.collection("users").where("email", "==", email).get();
    if (snap.empty) return res.status(400).json({ message: "User not found" });

    const user = snap.docs[0].data();

    if (!user.verified) return res.status(403).json({ message: "Verify email first" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Wrong password" });

    const token = signToken(user);

    return res.json({ token, user });
  } catch (err) {
    return res.status(500).json(err.message);
  }
};

// FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  await sendOTP(email, "reset");

  res.json({ message: "Reset OTP sent" });
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const valid = await verifyOTP(email, otp);
  if (!valid) return res.status(400).json({ message: "Invalid OTP" });

  const snap = await db.collection("users").where("email", "==", email).get();
  const userDoc = snap.docs[0];

  const hashed = await bcrypt.hash(newPassword, 10);

  await db.collection("users").doc(userDoc.id).update({
    password: hashed,
  });

  res.json({ message: "Password updated" });
};
