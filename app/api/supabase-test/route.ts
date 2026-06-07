import { NextResponse } from "next/server";

import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { error } = await supabase.auth.getUser(
      "supabase-connection-test-token"
    );

    if (!error) {
      return NextResponse.json({
        ok: true,
        message: "Supabaseへ接続できました。",
      });
    }

    const status =
      typeof (error as { status?: unknown }).status === "number"
        ? (error as { status: number }).status
        : null;

    if (status === 401 || status === 403) {
      return NextResponse.json({
        ok: true,
        message:
          "Supabaseへ到達できました（テスト用トークンに対する401/403応答を確認）。",
      });
    }

    return NextResponse.json(
      {
        ok: false,
        message: "Supabaseへの接続確認に失敗しました。",
        error: error.message,
        status,
      },
      { status: 500 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: "Supabaseへの接続確認中に例外が発生しました。",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
