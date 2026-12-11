import { NextResponse } from "next/server"

import { AppError } from "@/lib/api/errors"
import { withErrorHandling } from "@/lib/api/response"
import { requireUser } from "@/lib/auth/session"
import { getApplication } from "@/services/application.service"
import { getSignedApplicationDocumentUrl } from "@/services/upload.service"

const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
}

function buildContentDisposition(originalName: string, asDownload: boolean) {
  // HTTP header values must be ISO-8859-1 (ByteString); macOS filenames often include U+202F.
  const asciiName =
    originalName
      .replace(/[^\x20-\x7E]/g, "_")
      .replace(/["\\;]/g, "_")
      .trim()
      .slice(0, 180) || "document"
  const utf8Name = encodeURIComponent(originalName.slice(0, 180))
  const mode = asDownload ? "attachment" : "inline"
  return `${mode}; filename="${asciiName}"; filename*=UTF-8''${utf8Name}`
}

async function fetchFromCloudinary(doc: {
  publicId: string
  resourceType: "raw" | "image"
  deliveryType?: "upload" | "authenticated"
  format?: string
  url: string
}) {
  // 1. Primary: API-signed private_download_url (works for both authenticated private files & public files).
  const signedPrimary = getSignedApplicationDocumentUrl(doc, { attachment: false })
  let res = await fetch(signedPrimary, { cache: "no-store" })
  if (res.ok && res.body) return res

  // 2. Fallback for raw files where public_id didn't embed the extension.
  if (doc.resourceType === "raw" && doc.format) {
    const signedWithFormat = getSignedApplicationDocumentUrl(doc, {
      attachment: false,
      forceFormat: doc.format,
    })
    res = await fetch(signedWithFormat, { cache: "no-store" })
    if (res.ok && res.body) return res
  }

  // 3. Final fallback for legacy non-authenticated uploads only.
  if (doc.deliveryType !== "authenticated") {
    const direct = await fetch(doc.url, { cache: "no-store" })
    if (direct.ok && direct.body) return direct
  }

  const detail = await res.text().catch(() => "")
  console.error("[applications] Cloudinary document fetch failed", {
    status: res.status,
    publicId: doc.publicId,
    resourceType: doc.resourceType,
    deliveryType: doc.deliveryType,
    detail: detail.slice(0, 300),
  })
  throw new AppError(
    "INTERNAL_ERROR",
    `Could not retrieve document from Cloudinary (HTTP ${res.status})`
  )
}

/**
 * GET /api/admin/applications/[id]/documents/[slot]
 * Authenticates staff and streams the document from Cloudinary via an API-signed
 * download URL, bypassing Cloudinary's public PDF/raw delivery restriction.
 */
export const GET = withErrorHandling(
  async (
    request: Request,
    context: RouteContext<"/api/admin/applications/[id]/documents/[slot]">
  ) => {
    await requireUser("applications.manage")
    const { id, slot } = await context.params
    const application = await getApplication(id)
    const doc = application.documents.find((item) => item.slot === slot)
    if (!doc) throw AppError.notFound("Document")

    const url = new URL(request.url)
    const asDownload = url.searchParams.get("download") === "1"

    const upstream = await fetchFromCloudinary(doc)
    const buffer = await upstream.arrayBuffer()

    const ext = (
      doc.format ||
      doc.originalName.split(".").pop() ||
      ""
    ).toLowerCase()
    const contentType =
      CONTENT_TYPES[ext] ??
      upstream.headers.get("content-type") ??
      "application/octet-stream"

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": buildContentDisposition(doc.originalName, asDownload),
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  }
)
