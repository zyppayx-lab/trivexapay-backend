const router = require("express").Router();
const ad = require("../controllers/ad.controller");
const auth = require("../middleware/auth.middleware");

router.post("/watch", auth, ad.watchAd);

module.exports = router;
