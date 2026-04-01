import { NextResponse } from "next/server";
import { google } from "googleapis";
import { QUESTIONS } from "@/lib/exam";

type Payload = {
  name: string;
  attemptId: string;
  startedAt: number;
  endedAt: number;
  reason: "finished" | "timeout";
  answers: Record<string, string>;
};

function requiredEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

function normalizePrivateKey(key: string) {
  return key.replace(/\\n/g, "\n");
}

export async function POST(req: Request) {
  let payload: Payload;
  try {
    payload = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (!payload?.name || !payload?.attemptId) {
    return NextResponse.json({ ok: false, error: "Missing fields" }, { status: 400 });
  }

  const sheetId = requiredEnv("GOOGLE_SHEET_ID");
  const tabName = process.env.GOOGLE_SHEET_TAB || "Respuestas";

  const email = requiredEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  const privateKey = normalizePrivateKey(requiredEnv("GOOGLE_PRIVATE_KEY"));

  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });

  const startedIso = new Date(payload.startedAt).toISOString();
  const endedIso = new Date(payload.endedAt).toISOString();
  const durationSec = Math.max(0, Math.round((payload.endedAt - payload.startedAt) / 1000));

  const row = [
    new Date().toISOString(), // server received at
    payload.name,
    payload.attemptId,
    payload.reason,
    startedIso,
    endedIso,
    durationSec,
    ...QUESTIONS.map((q) => payload.answers?.[q.id] ?? ""),
  ];

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: `${tabName}!A1`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [row] },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

