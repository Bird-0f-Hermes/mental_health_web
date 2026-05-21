-- schema
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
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

-- index for user_id
CREATE INDEX idx_assessments_user_id ON assessments (user_id);
