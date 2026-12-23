import { reactive } from 'vue'

const options = (list) => list.map((value) => ({ value, label: value }))
export const categories = options(['Technology', 'Education', 'Healthcare', 'Environment', 'Finance', 'Social Impact', 'Entertainment', 'Business', 'Other'])
export const types = options(['Startup', 'Hackathon', 'University Project', 'Open Source', 'Personal Project'])
export const statuses = options(['open', 'closed', 'completed'])
export const skills = options(['Vue.js', 'React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Node.js', 'Python', 'Java', 'Spring Boot', 'SQL', 'Git', 'Figma', 'UI/UX', 'Flutter', 'Marketing', 'Project Management'])

const length = (min, max) => ({
  required: true,
  validator: (_, value) => {
    const size = (value || '').trim().length
    return size >= min && size <= max ? Promise.resolve() : Promise.reject(new Error(`Must be ${min}-${max} characters`))
  },
})

export function useProjectForm(project) {
  const empty = { title: '', description: '', category: undefined, type: undefined, requiredSkills: [], maxMembers: 4, image: '', status: 'open' }
  const form = reactive({ ...empty })
  for (const key of Object.keys(empty)) form[key] = project?.[key] ?? empty[key]
  form.requiredSkills = [...form.requiredSkills]

  const minMembers = Math.max(2, project?.currentMembers ?? 2)
  const rules = {
    title: [length(5, 100)],
    description: [length(30, 2000)],
    category: [{ required: true, message: 'Choose a category' }],
    type: [{ required: true, message: 'Choose a project type' }],
    requiredSkills: [{ required: true, type: 'array', min: 1, message: 'Add at least one skill' }],
    maxMembers: [{ required: true, type: 'integer', min: minMembers, max: 20, message: `From ${minMembers} to 20` }],
    image: [{ pattern: /^https?:\/\//i, message: 'Must be an http(s) link' }],
  }
  return { form, rules, minMembers }
}
