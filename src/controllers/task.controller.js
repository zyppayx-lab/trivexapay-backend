const { db } = require("../config/firebase");

exports.getTasks = async (req, res) => {
  try {
    const userId = req.user.uid;

    const userRef = db.collection("users").doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = userDoc.data();

    let limit = 2; // base users see 2 tasks

    // 🔓 Low tier (after ads)
    if (user.taskVisibilityLevel === "low") {
      limit = 5;
    }

    // 🔥 High tier (after 3 ads)
    if (user.taskVisibilityLevel === "high") {
      limit = 8;
    }

    const snapshot = await db
      .collection("tasks")
      .where("status", "==", "active")
      .limit(limit)
      .get();

    const tasks = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({
      visibility: user.taskVisibilityLevel || "base",
      count: tasks.length,
      tasks,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
