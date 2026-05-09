module.exports = (req, res, next) => {
  try {
    const user = req.user;

    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Admin only access" });
    }

    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
