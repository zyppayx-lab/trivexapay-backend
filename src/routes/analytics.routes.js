const router = require("express").Router();
const analytics = require("../controllers/analytics.controller");
const auth = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

router.get("/dashboard", auth, adminMiddleware, analytics.dashboard);

module.exports = router;
