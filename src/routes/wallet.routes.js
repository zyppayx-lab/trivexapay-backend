const router = require("express").Router();
const wallet = require("../controllers/wallet.controller");
const auth = require("../middleware/auth.middleware");

router.post("/deposit", auth, wallet.deposit);

module.exports = router;
