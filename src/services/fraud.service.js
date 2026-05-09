const { db } = require("../config/firebase");

async function flagUser(userId, reason, severity = "low") {
  await db.collection("fraud_flags").add({
    userId,
    reason,
    severity,
    status: "active",
    createdAt: Date.now(),
  });

  await db.collection("users").doc(userId).update({
    blocked: true,
  });
}

module.exports = { flagUser };
