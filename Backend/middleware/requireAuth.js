export function requireAuth(req, res, next) {
  console.log("Session:", req.session);
  console.log("isAuthenticated:", req.isAuthenticated());
  console.log("User:", req.user);

  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}