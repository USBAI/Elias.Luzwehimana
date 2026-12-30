import { NextResponse } from "next/server";
import { checkLogin, endSession, startSession } from "@/lib/work/auth";

/* A copy on a computer, without the database, has its own test login. Say so, or the live password looks broken. */
const isLocalCopy = process.env.NODE_ENV !== "production" && !process.env.MONGODB_URI;
const WRONG = isLocalCopy
  ? "Wrong email or password. This is the local copy, and it has its own test login, saved in the file .env.local. Your live password only works on the live site."
  : "Wrong email or password.";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!checkLogin(String(body.email ?? ""), String(body.password ?? ""))) {
    await new Promise((r) => setTimeout(r, 600)); // slows down guessing
    return NextResponse.json({ error: WRONG }, { status: 401 });
  }
  await startSession();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await endSession();
  return NextResponse.json({ ok: true });
}
