const router = require("express").Router();
const adWebhook = require("../controllers/adWebhook.controller");

// NO AUTH MIDDLEWARE (external system calls this)
router.post("/reward", adWebhook.adRewardCallback);

module.exports = router;
