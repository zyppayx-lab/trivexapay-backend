const { recordAdView } = require("../services/ad.service");

/**
 * USER WATCHES AD
 */
exports.watchAd = async (req, res) => {
  try {
    const userId = req.user.uid;

    const result = await recordAdView(userId);

    res.json({
      message: "Ad recorded",
      data: result,
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
};
