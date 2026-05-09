const { getAnalytics } = require("../services/analytics.service");

exports.dashboard = async (req, res) => {
  try {
    const data = await getAnalytics();

    res.json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
};
