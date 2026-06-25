import { Redis } from "@upstash/redis";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function GET() {
  const [builds, quits] = await Promise.all([
    redis.get<number>("builds"),
    redis.get<number>("quits"),
  ]);
  return Response.json({ builds: builds ?? 0, quits: quits ?? 0 });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { vote, prev } = body as { vote: "BUILD" | "QUIT"; prev: "BUILD" | "QUIT" | null };

  if (vote !== "BUILD" && vote !== "QUIT") {
    return Response.json({ error: "invalid vote" }, { status: 400 });
  }

  if (prev && prev !== vote) {
    await redis.incr(prev === "BUILD" ? "quits" : "builds");
    await redis.decr(prev === "BUILD" ? "builds" : "quits");
  } else if (!prev) {
    await redis.incr(vote === "BUILD" ? "builds" : "quits");
  }

  const [builds, quits] = await Promise.all([
    redis.get<number>("builds"),
    redis.get<number>("quits"),
  ]);

  return Response.json({ builds: builds ?? 0, quits: quits ?? 0 });
}
