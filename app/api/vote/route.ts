import { kv } from "@vercel/kv";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const [builds, quits] = await Promise.all([
    kv.get<number>("builds"),
    kv.get<number>("quits"),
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
    await kv.incr(prev === "BUILD" ? "quits" : "builds");
    await kv.decr(prev === "BUILD" ? "builds" : "quits");
  } else if (!prev) {
    await kv.incr(vote === "BUILD" ? "builds" : "quits");
  }

  const [builds, quits] = await Promise.all([
    kv.get<number>("builds"),
    kv.get<number>("quits"),
  ]);

  return Response.json({ builds: builds ?? 0, quits: quits ?? 0 });
}
