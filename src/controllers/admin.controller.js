const { db } = require("../config/firebase");

/**
 * GET ALL USERS
 */
exports.getUsers = async (req, res) => {
  try {
    const snapshot = await db.collection("users").get();

    const users = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(users);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

/**
 * BAN / UNBAN USER
 */
exports.toggleBanUser = async (req, res) => {
  try {
    const { userId } = req.body;

    const ref = db.collection("users").doc(userId);
    const doc = await ref.get();

    if (!doc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = doc.data();

    await ref.update({
      blocked: !user.blocked,
    });

    res.json({
      message: user.blocked ? "User unbanned" : "User banned",
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
};

/**
 * VIEW FRAUD FLAGS
 */
exports.getFraudFlags = async (req, res) => {
  try {
    const snapshot = await db.collection("fraud_flags").get();

    const flags = snapshot.docs.map((doc) => doc.data());

    res.json(flags);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

/**
 * OVERRIDE WALLET
 */
exports.adjustWallet = async (req, res) => {
  try {
    const { userId, amount } = req.body;

    const ref = db.collection("wallets").doc(userId);
    const doc = await ref.get();

    const wallet = doc.data();

    await ref.update({
      balance: (wallet.balance || 0) + amount,
    });

    res.json({ message: "Wallet updated" });
  } catch (err) {
    res.status(500).json(err.message);
  }
};

/**
 * APPROVE WITHDRAWAL (ADMIN CONTROL)
 */
exports.approveWithdrawal = async (req, res) => {
  try {
    const { withdrawalId } = req.body;

    const ref = db.collection("withdrawals").doc(withdrawalId);
    const doc = await ref.get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Not found" });
    }

    const withdrawal = doc.data();

    const walletRef = db.collection("wallets").doc(withdrawal.userId);
    const walletDoc = await walletRef.get();

    const wallet = walletDoc.data();

    if (wallet.balance < withdrawal.amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    await db.runTransaction(async (t) => {
      t.update(walletRef, {
        balance: wallet.balance - withdrawal.amount,
      });

      t.update(ref, {
        status: "paid",
      });
    });

    res.json({ message: "Withdrawal approved" });
  } catch (err) {
    res.status(500).json(err.message);
  }
};
