function signToken(user) {
  return jwt.sign(
    {
      uid: user.id,
      email: user.email,
      role: user.role || "user", // 👈 IMPORTANT
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}
