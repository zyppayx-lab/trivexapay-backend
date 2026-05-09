const router = require("express").Router();
const task = require("../controllers/task.controller");
const auth = require("../middleware/auth.middleware");

router.post("/create", auth, task.createTask);
router.get("/", auth, task.getTasks);
router.post("/submit", auth, task.submitTask);
router.post("/approve", auth, task.approveSubmission);
router.post("/reject", auth, task.rejectSubmission);

module.exports = router;
