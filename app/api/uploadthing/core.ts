import { createUploadthing, type FileRouter } from "uploadthing/next"
import { UploadThingError } from "uploadthing/server"
import { auth } from "@/server/auth"

const f = createUploadthing()

export const ourFileRouter = {
  // Profile pictures: any signed-in user
  avatarUploader: f({ image: { maxFileSize: "2MB" } })
    .middleware(async () => {
      const session = await auth()
      if (!session?.user?.id) throw new UploadThingError("Please sign in")
      return { userId: session.user.id }
    })
    .onUploadComplete(async () => {}),

  // Car photos: admins only
  variantUploader: f({ image: { maxFileCount: 10, maxFileSize: "8MB" } })
    .middleware(async () => {
      const session = await auth()
      if (!session?.user?.id) throw new UploadThingError("Please sign in")
      if (session.user.role !== "admin") throw new UploadThingError("Admins only")
      return { userId: session.user.id }
    })
    .onUploadComplete(async () => {}),
} satisfies FileRouter

export type OurFileRouter = typeof ourFileRouter