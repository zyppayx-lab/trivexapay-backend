const axios = require("axios");

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;

async function transfer(amount, bankDetails) {
  return await axios.post(
    "https://api.paystack.co/transfer",
    {
      source: "balance",
      amount: amount * 100,
      recipient: bankDetails.recipient_code,
      reason: "User withdrawal",
    },
    {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET}`,
      },
    }
  );
}

module.exports = { transfer };
