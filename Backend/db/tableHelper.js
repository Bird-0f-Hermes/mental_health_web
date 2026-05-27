import { pool } from "../config/db.js";

export function getTableName(userId) {
  return `assessments_${userId.toString().replace(/-/g, "_")}`;
}

export async function createUserAssessmentsTable(userId) {
  const tableName = getTableName(userId);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${tableName} (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      depression_score INT NOT NULL,
      anxiety_score INT NOT NULL,
      stress_score INT NOT NULL,
      depression_level TEXT NOT NULL,
      anxiety_level TEXT NOT NULL,
      stress_level TEXT NOT NULL,
      timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      depression_responses JSONB NOT NULL,
      anxiety_responses JSONB NOT NULL,
      stress_responses JSONB NOT NULL
    );
  `);
  console.log(`✅ Table ensured: ${tableName}`);
  return tableName;
}