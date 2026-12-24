"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { AuthError, requireStaff } from "@/lib/access";
import { ApiError } from "@/lib/api-route";
import { reportTaskProblem } from "@/server/services/worker-dashboard";

/** Worker → manager problem note on their own task. */
export async function sendProblemNote(form: FormData): Promise<void> {
  const taskId = String(form.get("id") ?? "");
  const back = `/worker/tasks/${taskId}`;
  try {
    const actor = await requireStaff();
    await reportTaskProblem(actor, taskId, form.get("note"));
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) redirect("/staff-login");
    const message =
      error instanceof AuthError || error instanceof ApiError
        ? error.message
        : "নোট পাঠানো যায়নি — আবার চেষ্টা করুন";
    redirect(`${back}?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/worker", "layout");
  redirect(`${back}?ok=${encodeURIComponent("সমস্যার নোট ম্যানেজারের কাছে পৌঁছেছে।")}`);
}
