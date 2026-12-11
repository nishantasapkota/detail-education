import { ok, parseJson, withErrorHandling } from "@/lib/api/response"
import { readCampaign } from "@/lib/attribution.server"
import { assertRateLimit } from "@/lib/api/rate-limit"
import { matchEligibility } from "@/lib/eligibility-quiz"
import { eligibilityLeadSchema } from "@/lib/validations/lead"
import { getQuizCountries } from "@/services/content.service"
import { createEligibilityLead } from "@/services/lead.service"

/** POST /api/leads/eligibility — validate and save an eligibility quiz lead. */
export const POST = withErrorHandling(async (request: Request) => {
  const data = await parseJson(request, eligibilityLeadSchema)

  // Honeypot: return a plausible result for bots without creating a CRM record.
  if (data.company) {
    return ok(matchEligibility(data.answers, await getQuizCountries()), {
      headers: { "Cache-Control": "no-store" },
    })
  }

  await assertRateLimit("eligibility-lead:" + data.phone)
  return ok(await createEligibilityLead(data, await readCampaign()), {
    status: 201,
    headers: { "Cache-Control": "no-store" },
  })
})
