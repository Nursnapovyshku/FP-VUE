const normalize = (s) => s.trim().toLowerCase()
export function calculateMatch(userSkills = [], requiredSkills = []) {
  const mine = new Set(userSkills.map(normalize))
  const required = [...new Map(requiredSkills.map((s) => [normalize(s), s])).values()]
  const matched = required.filter((s) => mine.has(normalize(s)))
  const missing = required.filter((s) => !mine.has(normalize(s)))
  const percentage = required.length ? Math.round((matched.length / required.length) * 100) : 0
  const [label, color] = !required.length ? ['No specific skills required', '#64748B']
    : percentage >= 80 ? ['Excellent Match', '#16A34A']
    : percentage >= 60 ? ['Good Match', '#2563EB']
    : percentage >= 40 ? ['Partial Match', '#F59E0B']
    : ['Low Match', '#DC2626']
  return { matched, missing, percentage, label, color, total: required.length }
}
