const router = require("express").Router();

const admin = require("../controllers/admin.controller");
const auth = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

// ALL ADMIN ROUTES PROTECTED
router.get("/users", auth, adminMiddleware, admin.getUsers);

router.post("/ban-user", auth, adminMiddleware, admin.toggleBanUser);

router.get("/fraud-flags", auth, adminMiddleware, admin.getFraudFlags);

router.post("/wallet-adjust", auth, adminMiddleware, admin.adjustWallet);

router.post("/approve-withdrawal", auth, adminMiddleware, admin.approveWithdrawal);

module.exports = router;
