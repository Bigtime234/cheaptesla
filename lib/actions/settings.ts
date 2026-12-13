"use server"
import { SettingsSchema } from "@/types/settings-schema"
import { createSafeActionClient } from "next-safe-action"
import { auth } from "@/server/auth"
import { db } from "@/server"
import { eq } from "drizzle-orm"
import { users } from "@/server/schema"
import { revalidatePath } from "next/cache"

const action = createSafeActionClient()

export const settings = action
  .schema(SettingsSchema)
  .action(async ({ parsedInput: values }) => {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) return { error: "Please sign in" }

    try {
      // Only the signed-in user's own name and picture can change here.
      const [updated] = await db
        .update(users)
        .set({ name: values.name, image: values.image })
        .where(eq(users.id, userId))
        .returning({ id: users.id })

      if (!updated) return { error: "User not found" }

      revalidatePath("/dashboard/settings")
      return { success: "Settings updated successfully!" }
    } catch (error) {
      console.error("settings failed:", error)
      return { error: "Could not update your settings" }
    }
  })