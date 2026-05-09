const { db } = require("../config/firebase");
const { sendEmail } = require("./email.service");

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function sendOTP(email, type) {
  const otp = generateOTP();

  await db.collection("otps").doc(email + "_" + type).set({
    otp,
    type,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  await sendEmail(
    email,
    "Your Verification Code",
    `<p>Your OTP is <b>${otp}</b>. It expires in 10 minutes.</p>`
  );
}

async function verifyOTP(email, type, otp) {
  const doc = await db.collection("otps").doc(email + "_" + type).get();

  if (!doc.exists) return false;

  const data = doc.data();

  if (Date.now() > data.expiresAt) return false;

  return data.otp === otp;
}

module.exports = { sendOTP, verifyOTP };
