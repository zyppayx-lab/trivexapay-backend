const { db } = require("../config/firebase");
const crypto = require("crypto");
const { flagUser } = require("../services/fraud.service");

/**
 * VERIFY AD NETWORK SIGNATURE (GENERIC TEMPLATE)
 */
function verifySignature(req, secret) {
  const signature = req.headers["x-signature"];

  const hash = crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(req.body))
    .digest("hex");

  return hash === signature;
}

/**
 * AD NETWORK CALLBACK (SERVER VERIFIED)
 */
exports.adRewardCallback = async (req, res) => {
  try {
    const secret = process.env.AD_NETWORK_SECRET;

    // 🔐 VERIFY REQUEST COMES FROM AD NETWORK
    if (!verifySignature(req, secret)) {
      return res.status(401).json({ message: "Invalid signature" });
    }

    const { userId, rewardType, transactionId, provider } = req.body;

    // 🚨 Prevent duplicate reward
    const existing = await db
      .collection("ad_events")
      .where("transactionId", "==", transactionId)
      .get();

    if (!existing.empty) {
      return res.status(200).json({ message: "Already processed" });
    }

    const userRef = db.collection("users").doc(userId);
    const adRef = db.collection("ad_views").doc(userId);

    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(404).send("User not found");
    }

    const user = userDoc.data();

    let visibility = user.taskVisibilityLevel || "base";

    // 🔓 Update ad tracking
    const adDoc = await adRef.get();
    const data = adDoc.exists ? adDoc.data() : {};

    let adsWatched = (data.adsWatchedToday || 0) + 1;

    // 🚨 FRAUD CHECK (server-side)
    if (adsWatched > 100) {
      await flagUser(userId, "Ad farming detected via network", "high");
      return res.status(403).json({ message: "Blocked" });
    }

    // 🎯 Unlock logic
    if (adsWatched >= 3) {
      visibility = "high";
    } else if (adsWatched >= 1) {
      visibility = "low";
    }

    await userRef.update({
      taskVisibilityLevel: visibility,
    });

    await adRef.set(
      {
        userId,
        adsWatchedToday: adsWatched,
        lastReset: Date.now(),
      },
      { merge: true }
    );

    // 📌 log event
    await db.collection("ad_events").add({
      userId,
      provider,
      rewardType,
      transactionId,
      verified: true,
      createdAt: Date.now(),
    });

    res.json({ message: "Reward credited" });
  } catch (err) {
    res.status(500).json(err.message);
  }
};
