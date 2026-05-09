const { db } = require("../config/firebase");
const { initializePayment } = require("../services/paystack.service");
const { v4: uuidv4 } = require("uuid");

// INITIATE DEPOSIT
exports.deposit = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { amount } = req.body;

    const userRef = await db.collection("users").doc(userId).get();
    const user = userRef.data();

    const reference = uuidv4();

    // Save pending transaction
    await db.collection("transactions").doc(reference).set({
      id: reference,
      userId,
      type: "deposit",
      amount,
      status: "pending",
      reference,
      createdAt: Date.now(),
    });

    const payment = await initializePayment(user.email, amount, reference);

    res.json({
      authorization_url: payment.data.authorization_url,
      reference,
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
};
