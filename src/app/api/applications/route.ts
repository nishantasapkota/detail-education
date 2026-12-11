import { ok, parseJson, withErrorHandling } from "@/lib/api/response"
import { readCampaign } from "@/lib/attribution.server"
import { assertRateLimit } from "@/lib/api/rate-limit"
import { onlineApplicationSchema } from "@/lib/validations/application"
import { createOnlineApplication } from "@/services/application.service"

/** POST /api/applications — validate and save a public online application. */
export const POST = withErrorHandling(async (request: Request) => {
  const data = await parseJson(request, onlineApplicationSchema)

  // Honeypot: return a plausible response for bots without creating a DB record.
  if (data.company) {
    return ok(
      { id: "received" },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    )
  }

  await assertRateLimit(`online-application:${data.email.toLowerCase()}`)
  return ok(await createOnlineApplication(data, await readCampaign()), {
    status: 201,
    headers: { "Cache-Control": "no-store" },
  })
})
