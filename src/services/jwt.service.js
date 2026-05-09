const jwt = require("jsonwebtoken");

function signToken(user) {
  return jwt.sign(
    {
      uid: user.id,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

module.exports = { signToken };
