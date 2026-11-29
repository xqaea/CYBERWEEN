BEGIN;

CREATE TABLE IF NOT EXISTS leaderboard_scores (
  id uuid PRIMARY KEY,
  alias varchar(18) NOT NULL CHECK (alias ~ '^[A-Z0-9_-]{1,18}$'),
  game text NOT NULL,
  score integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (game = 'escape' AND score = 400)
    OR (game = 'quiz' AND score BETWEEN 0 AND 500 AND score % 100 = 0)
  )
);

CREATE INDEX IF NOT EXISTS leaderboard_scores_rank_idx
  ON leaderboard_scores (score DESC, created_at ASC, id ASC);

COMMIT;
