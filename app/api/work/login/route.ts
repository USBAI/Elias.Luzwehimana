import { NextResponse } from "next/server";
import { checkLogin, endSession, startSession } from "@/lib/work/auth";

/* A copy on a computer has its own login. Say so, or the live password looks broken. */
const WRONG = process.env.NODE_ENV === "production"
  ? "Wrong email or password."
  : "Wrong email or password. This is the copy on your computer. Its login is saved in the file .env.local and can differ from the live site.";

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
