// middleware/requireAuth.js
const requireAuth = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: "Not authenticated" });
};

module.exports = requireAuth;

// Usage on protected routes:
// app.get("/api/dashboard", requireAuth, (req, res) => { ... })