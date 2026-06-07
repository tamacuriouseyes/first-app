import { NextRequest, NextResponse } from "next/server";

import { supabaseServer } from "@/lib/supabase-server";

const CHAT_HISTORY_TABLE = "chat_history";
const HISTORY_LIMIT = 20;

type ChatHistoryRow = {
  id: number;
  user_message: string;
  assistant_message: string;
  created_at: string;
};

export async function GET() {
  const { data, error } = await supabaseServer
    .from(CHAT_HISTORY_TABLE)
    .select("id,user_message,assistant_message,created_at")
    .order("created_at", { ascending: true })
    .limit(HISTORY_LIMIT);

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "履歴の取得に失敗しました。",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    items: (data ?? []) as ChatHistoryRow[],
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const userMessage =
    typeof body.userMessage === "string" ? body.userMessage.trim() : "";
  const assistantMessage =
    typeof body.assistantMessage === "string" ? body.assistantMessage.trim() : "";

  if (!userMessage || !assistantMessage) {
    return NextResponse.json(
      {
        ok: false,
        message: "userMessage と assistantMessage は必須です。",
      },
      { status: 400 }
    );
  }

  const { error } = await supabaseServer.from(CHAT_HISTORY_TABLE).insert({
    user_message: userMessage,
    assistant_message: assistantMessage,
  });

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "履歴の保存に失敗しました。",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
