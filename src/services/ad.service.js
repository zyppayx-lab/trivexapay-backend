const { db } = require("../config/firebase");
const { flagUser } = require("./fraud.service");

async function recordAdView(userId) {
  const ref = db.collection("ad_views").doc(userId);
  const userRef = db.collection("users").doc(userId);

  const doc = await ref.get();
  const data = doc.exists ? doc.data() : null;

  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;

  let adsWatched = 1;

  if (data) {
    // reset daily
    if (now - data.lastReset > oneDay) {
      adsWatched = 1;
    } else {
      adsWatched = (data.adsWatchedToday || 0) + 1;
    }
  }

  // 🚨 FRAUD RULE (FIXED + REAL IMPLEMENTATION)
  if (adsWatched > 50) {
    await flagUser(userId, "Ad farming detected", "high");
    return { blocked: true };
  }

  let update = {
    userId,
    adsWatchedToday: adsWatched,
    lastReset: data?.lastReset || now,
    lowTierUnlocked: adsWatched >= 1,
    highTierUnlocked: adsWatched >= 3,
  };

  // update user visibility
  if (adsWatched >= 3) {
    await userRef.update({ taskVisibilityLevel: "high" });
  } else if (adsWatched >= 1) {
    await userRef.update({ taskVisibilityLevel: "low" });
  }

  await ref.set(update, { merge: true });

  return update;
}

module.exports = { recordAdView };
