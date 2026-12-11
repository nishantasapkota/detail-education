import { ok, parseJson, withErrorHandling } from "@/lib/api/response"
import { assertRateLimit } from "@/lib/api/rate-limit"
import { signApplicationUploadSchema } from "@/lib/validations/application"
import { getApplicationUploadTarget } from "@/services/upload.service"

/**
 * POST /api/applications/upload-sign — returns a short-lived Cloudinary upload
 * signature for a public online application document. File bytes go straight
 * from the browser to Cloudinary and never touch MongoDB.
 */
export const POST = withErrorHandling(async (request: Request) => {
  const { slot } = await parseJson(request, signApplicationUploadSchema)
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous"
  await assertRateLimit(`app-upload-sign:${ip}`)
  return ok(getApplicationUploadTarget(slot), {
    headers: { "Cache-Control": "no-store" },
  })
})
