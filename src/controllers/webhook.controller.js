const crypto = require("crypto");
const { db } = require("../config/firebase");

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;

exports.paystackWebhook = async (req, res) => {
  const hash = crypto
    .createHmac("sha512", PAYSTACK_SECRET)
    .update(JSON.stringify(req.body))
    .digest("hex");

  if (hash !== req.headers["x-paystack-signature"]) {
    return res.status(401).send("Invalid signature");
  }

  const event = req.body;

  if (event.event === "charge.success") {
    const reference = event.data.reference;
    const amount = event.data.amount / 100;
    const email = event.data.customer.email;

    // Prevent double credit (idempotency check)
    const txRef = await db.collection("transactions").doc(reference).get();
    if (!txRef.exists || txRef.data().status === "success") {
      return res.sendStatus(200);
    }

    // Find user
    const userSnap = await db
      .collection("users")
      .where("email", "==", email)
      .get();

    if (userSnap.empty) return res.sendStatus(200);

    const user = userSnap.docs[0];

    const walletRef = db.collection("wallets").doc(user.id);

    await db.runTransaction(async (t) => {
      const walletDoc = await t.get(walletRef);

      const currentBalance = walletDoc.data().balance || 0;

      t.update(walletRef, {
        balance: currentBalance + amount,
      });

      t.update(db.collection("transactions").doc(reference), {
        status: "success",
      });
    });
  }

  res.sendStatus(200);
};
