const { db } = require("../config/firebase");

async function createWallet(userId) {
  await db.collection("wallets").doc(userId).set({
    balance: 0,
    locked: 0,
    createdAt: Date.now(),
  });
}

module.exports = { createWallet };
