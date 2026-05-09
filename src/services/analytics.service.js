const { db } = require("../config/firebase");

/**
 * GET PLATFORM ANALYTICS (LIVE)
 */
async function getAnalytics() {
  const usersSnap = await db.collection("users").get();
  const tasksSnap = await db.collection("tasks").get();
  const withdrawalsSnap = await db.collection("withdrawals").get();
  const depositsSnap = await db.collection("transactions")
    .where("type", "==", "deposit")
    .where("status", "==", "success")
    .get();
  const fraudSnap = await db.collection("fraud_flags").get();
  const adSnap = await db.collection("ad_events").get();

  const users = usersSnap.docs.map(d => d.data());
  const tasks = tasksSnap.docs.map(d => d.data());
  const withdrawals = withdrawalsSnap.docs.map(d => d.data());

  return {
    users: {
      total: users.length,
      banned: users.filter(u => u.blocked).length,
    },

    tasks: {
      total: tasks.length,
      completed: tasks.filter(t => t.status === "completed").length,
      active: tasks.filter(t => t.status === "active").length,
    },

    finance: {
      deposits: depositsSnap.docs.length,
      withdrawals: withdrawals.length,
    },

    fraud: {
      flags: fraudSnap.docs.length,
    },

    ads: {
      totalViews: adSnap.docs.length,
    },
  };
}

module.exports = { getAnalytics };
