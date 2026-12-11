import { TUITION_BANDS, type CourseRequirements } from "@/lib/course-filters"

/** Entry, fee and scholarship facts for one course. Hidden when none are known. */
export function CourseRequirementsList({ course }: { course: CourseRequirements }) {
  const tuition =
    course.tuitionNote ||
    TUITION_BANDS.find((band) => band.value === course.tuitionBand)?.label
  const english = [
    course.minIelts && `IELTS ${course.minIelts} or higher`,
    course.noTestAccepted && "may be possible without IELTS / PTE",
  ]
    .filter(Boolean)
    .join("; ")
  const rows = [
    ["Intakes", course.intakes.join(", ")],
    ["Tuition", tuition],
    ["Academic requirement", course.academicRequirement],
    ["English", english],
    ["Scholarships", course.scholarship ? course.scholarshipNote || "Available" : ""],
  ].filter((row): row is [string, string] => Boolean(row[1]))
  if (rows.length === 0) return null

  return (
    <dl className="mb-10 grid gap-x-8 gap-y-4 rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-6 sm:grid-cols-2">
      {rows.map(([term, detail]) => (
        <div key={term}>
          <dt className="text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase">
            {term}
          </dt>
          <dd className="mt-1 text-sm text-brand-forest">{detail}</dd>
        </div>
      ))}
    </dl>
  )
}
