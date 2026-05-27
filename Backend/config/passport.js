import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Pool } from "pg";
import dotenv from "dotenv";
dotenv.config();

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,  // always a plain string, no URL parsing
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:5000/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      console.log("🔑 Google strategy called for:", profile.emails[0].value);
      try {
        // Check if user already exists
        const existing = await pool.query(
          "SELECT * FROM users WHERE google_id = $1",
          [profile.id]
        );
         console.log("👤 Existing user:", existing.rows[0]);
        if (existing.rows.length > 0) {
          return done(null, existing.rows[0]);
        }

        // Create new user
        const newUser = await pool.query(
          `INSERT INTO users (google_id, email, display_name, avatar_url)
           VALUES ($1, $2, $3, $4) RETURNING *`,
          [
            profile.id,
            profile.emails[0].value,
            profile.displayName,
            profile.photos?.[0]?.value ?? null,
          ]
        );

        return done(null, newUser.rows[0]);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Store only user ID in the session cookie
passport.serializeUser((user, done) => {
  console.log("💾 serializeUser called with:", user.id);
  done(null, user.id);
});

// Fetch full user from DB on every request using the ID from the cookie
passport.deserializeUser(async (id, done) => {
  console.log("🔍 deserializeUser called with id:", id, typeof id);
  try {
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    console.log("🔍 deserializeUser result:", result.rows[0]);
    if (result.rows.length === 0) return done(null, false);
    done(null, result.rows[0]);
  } catch (err) {
    console.error("❌ deserializeUser error:", err);
    done(err, null);
  }
});

export default passport;