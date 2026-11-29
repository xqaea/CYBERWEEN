import { Pool } from "pg";
import { missions, normalizeAnswer, quiz } from "../../game-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let pool: Pool | undefined;

function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing");
  return pool ??= new Pool({ connectionString, max: 3, connectionTimeoutMillis: 5000 });
}

async function leaderboard() {
  const { rows } = await database().query(
    `SELECT id, alias AS name, score
     FROM leaderboard_scores
     ORDER BY score DESC, created_at ASC, id ASC
     LIMIT 10`,
  );
  return rows;
}

function grade(game: unknown, answers: unknown[]) {
  if (game === "escape" && answers.length === missions.length && missions.every(
    (mission, index) => typeof answers[index] === "string"
      && normalizeAnswer(answers[index]) === normalizeAnswer(mission.answer),
  )) {
    return missions.reduce((total, mission) => total + mission.points, 0);
  }

  if (game === "quiz" && answers.length === quiz.length && quiz.every((question, index) => {
    const answer = answers[index];
    return typeof answer === "number" && Number.isInteger(answer)
      && answer >= 0 && answer < question.a.length;
  })) {
    return quiz.reduce((total, question, index) => total + (answers[index] === question.correct ? 100 : 0), 0);
  }

  return null;
}

export async function GET() {
  try {
    return Response.json(await leaderboard(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Leaderboard unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const entry = await request.json().catch(() => null);
  if (!entry || typeof entry.name !== "string" || !/^[a-z0-9_-]{1,18}$/i.test(entry.name)
    || typeof entry.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(entry.id)
    || !Array.isArray(entry.answers)) {
    return Response.json({ error: "Invalid run" }, { status: 400 });
  }

  const score = grade(entry.game, entry.answers);
  if (score === null) {
    return Response.json({ error: "Invalid answers" }, { status: 400 });
  }

  try {
    await database().query(
      `INSERT INTO leaderboard_scores (id, alias, game, score)
       VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING`,
      [entry.id, entry.name.toUpperCase(), entry.game, score],
    );
    return Response.json(await leaderboard(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Leaderboard unavailable" }, { status: 503 });
  }
}
