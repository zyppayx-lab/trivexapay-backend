const { db } = require("../config/firebase");
const { transfer } = require("../services/paystack.transfer");

exports.approveWithdrawal = async (req, res) => {
  try {
    const { withdrawalId } = req.body;

    const ref = db.collection("withdrawals").doc(withdrawalId);
    const doc = await ref.get();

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

    await transfer(withdrawal.amount, withdrawal.bankDetails);

    res.json({ message: "Withdrawal completed" });
  } catch (err) {
    res.status(500).json(err.message);
  }
};
