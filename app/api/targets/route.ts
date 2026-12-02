import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAuthClient } from "@/lib/supabase/auth";
import { getViewer } from "@/lib/auth";
import { targetFields } from "@/lib/targets";

export const dynamic = "force-dynamic";

/** Public: search targets. GET /api/targets?q=&stage=&category= */
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const q = (p.get("q") ?? "").trim().toLowerCase();
  let query = createClient().from("targets").select("*").order("name");
  if (p.get("stage")) query = query.eq("stage", p.get("stage")!);
  if (p.get("category")) query = query.eq("category", p.get("category")!);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Couldn't load targets." }, { status: 500 });
  const rows = (data ?? []).filter(
    (t) => !q || [t.name, t.contact, t.owner, t.notes, t.next_step].some((v: string | null) => v?.toLowerCase().includes(q)),
  );
  return NextResponse.json({ targets: rows });
}

/** Signed-in users only: add a target. Anyone else gets 401. */
export async function POST(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer.user) {
    return NextResponse.json({ error: "Sign in to add a target." }, { status: 401 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Send JSON." }, { status: 415 });
  }
  let fields;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    fields = targetFields((k) => body[k]);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Invalid request." }, { status: 400 });
  }
  const { data, error } = await createAuthClient()
    .from("targets")
    .insert({ ...fields, created_by: viewer.user.id })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 403 });
  return NextResponse.json({ target: data }, { status: 201 });
}
