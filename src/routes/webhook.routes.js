const router = require("express").Router();
const webhook = require("../controllers/webhook.controller");

router.post("/paystack", webhook.paystackWebhook);

module.exports = router;
