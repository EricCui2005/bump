import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { keys, redis } from "@/lib/store/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const uid = session.user.id;
  const peopleKey = keys.peopleHash(uid);

  let peopleCount = 0;
  let sample: string[] = [];
  try {
    const hash = (await redis().hgetall<Record<string, unknown>>(peopleKey)) ?? {};
    const ids = Object.keys(hash);
    peopleCount = ids.length;
    sample = ids.slice(0, 5);
  } catch (err) {
    return NextResponse.json(
      {
        authenticated: true,
        uid,
        email: session.user.email,
        redisKey: peopleKey,
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    authenticated: true,
    uid,
    email: session.user.email,
    name: session.user.name,
    redisKey: peopleKey,
    peopleCount,
    samplePersonIds: sample,
  });
}
