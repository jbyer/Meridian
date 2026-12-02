"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAuthClient } from "@/lib/supabase/auth";
import { canEdit, getViewer, loginUrl } from "@/lib/auth";
import { ACTIVITY_TYPES, STAGES } from "@/lib/constants";
import { formText, oneOf, targetFields } from "@/lib/targets";

// Every write checks the session here first, then runs as the signed-in user so the
// database's row level security checks it again (see supabase/public-read-auth-write.sql).

async function requireUser(returnTo: string) {
  const viewer = await getViewer();
  if (!viewer.user) redirect(loginUrl(returnTo));
  return { ...viewer, user: viewer.user };
}

async function requireEditor(table: "targets" | "activities", id: string, returnTo: string) {
  const viewer = await requireUser(returnTo);
  const { data } = await createClient().from(table).select("created_by").eq("id", id).maybeSingle();
  if (!data) throw new Error("That record no longer exists.");
  if (!canEdit(viewer, data.created_by)) {
    throw new Error("Only the person who added this, or an admin, can change it.");
  }
  return viewer;
}

/** RLS hides rows you can't change instead of erroring, so treat "0 rows" as refused. */
function changed(result: { data: unknown[] | null; error: { message: string } | null }) {
  if (result.error) throw new Error(result.error.message);
  if (!result.data?.length) throw new Error("You don't have permission to change this.");
}

export async function createTarget(form: FormData) {
  const viewer = await requireUser("/targets/new");
  const fields = targetFields((k) => form.get(k));
  const { data, error } = await createAuthClient()
    .from("targets")
    .insert({ ...fields, created_by: viewer.user.id })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  revalidatePath("/");
  redirect(`/targets/${data.id}?added=1`);
}

export async function updateTarget(id: string, form: FormData) {
  await requireEditor("targets", id, `/targets/${id}`);
  const fields = targetFields((k) => form.get(k));
  changed(await createAuthClient().from("targets").update(fields).eq("id", id).select("id"));
  revalidatePath("/");
  revalidatePath(`/targets/${id}`);
  redirect(`/targets/${id}?saved=1`);
}

export async function setStage(id: string, stage: string) {
  const valid = oneOf(STAGES, stage);
  if (!valid) throw new Error("Unknown stage.");
  await requireEditor("targets", id, "/");
  changed(await createAuthClient().from("targets").update({ stage: valid }).eq("id", id).select("id"));
  revalidatePath("/");
  revalidatePath(`/targets/${id}`);
}

export async function deleteTarget(id: string) {
  await requireEditor("targets", id, `/targets/${id}`);
  changed(await createAuthClient().from("targets").delete().eq("id", id).select("id"));
  revalidatePath("/");
  redirect("/");
}

export async function addActivity(targetId: string, form: FormData) {
  const viewer = await requireUser(`/targets/${targetId}`);
  const summary = formText(form, "summary");
  const type = oneOf(ACTIVITY_TYPES, formText(form, "type"));
  if (!summary || !type) throw new Error("An activity needs a type and a summary.");
  const { error } = await createAuthClient().from("activities").insert({
    target_id: targetId,
    occurred_on: formText(form, "occurred_on") ?? undefined,
    type,
    who: formText(form, "who"),
    summary,
    outcome: formText(form, "outcome"),
    created_by: viewer.user.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/activity");
  revalidatePath(`/targets/${targetId}`);
}

export async function deleteActivity(id: string, targetId: string) {
  await requireEditor("activities", id, `/targets/${targetId}`);
  changed(await createAuthClient().from("activities").delete().eq("id", id).select("id"));
  revalidatePath("/activity");
  revalidatePath(`/targets/${targetId}`);
}
