import express from "express";
import passport from "passport";
import { createUserAssessmentsTable } from "../db/tableHelper.js";

const router = express.Router();

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  (req, res, next) => {
    passport.authenticate("google", (err, user, info) => {
      console.log("🔁 OAuth callback hit");
      console.log("❌ err:", err);
      console.log("👤 user:", user);
      console.log("ℹ️ info:", info);

      if (err) return next(err);
      if (!user) return res.redirect("/login");

      req.logIn(user, async (loginErr) => {
        if (loginErr) {
          console.error("❌ logIn error:", loginErr);
          return next(loginErr);
        }
        console.log("✅ logIn success, session:", req.session);
        try {
          await createUserAssessmentsTable(req.user.id);
          res.redirect(process.env.CORS_ORIGINS + "/landing");
        } catch (tableErr) {
          next(tableErr);
        }
      });
    })(req, res, next);
  }
);

router.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("connect.sid", {
        path: "/",
        httpOnly: true,
        secure: false,
        sameSite: "lax",
      });
      res.redirect(process.env.CORS_ORIGINS);
    });
  });
});

router.get("/me", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ user: req.user });
  } else {
    res.status(401).json({ user: null });
  }
});

export default router;