export default function projectRoutes(app, db, auth) {
  if (!db.prepare('SELECT id FROM projects').get()) {
    const owner = db.prepare("SELECT id FROM users WHERE email='owner@teamup.test'").get()
    const add = db.prepare('INSERT INTO projects(ownerId,title,description,category,type,requiredSkills,maxMembers,status) VALUES(?,?,?,?,?,?,?,?)')
    for (const [title, category, type, skills, max, status] of [
      ['Smart Campus', 'Education', 'University Project', ['Vue.js', 'JavaScript', 'CSS', 'Git', 'TypeScript'], 5, 'open'],
      ['Eco Route', 'Environment', 'Hackathon', ['Vue.js', 'Node.js', 'UI/UX'], 4, 'open'],
      ['MedQueue', 'Healthcare', 'Startup', ['JavaScript', 'CSS'], 4, 'open'],
      ['Open Budget', 'Finance', 'Open Source', ['Python', 'SQL', 'Git'], 4, 'closed'],
      ['Volunteer Map', 'Social Impact', 'Personal Project', ['Vue.js', 'Figma', 'Git'], 6, 'open'],
      ['Quiz Arena', 'Entertainment', 'University Project', ['React', 'Node.js'], 3, 'completed']
    ]) add.run(owner.id, title, `${title} is looking for teammates to build a working product together.`, category, type, JSON.stringify(skills), max, status)
  }

  const select = `SELECT p.*, u.name AS ownerName,
    1 + (SELECT COUNT(*) FROM team_members t WHERE t.projectId=p.id) AS currentMembers
    FROM projects p JOIN users u ON u.id=p.ownerId`
  const format = ({ ownerName, ...p }) => ({ ...p, requiredSkills: JSON.parse(p.requiredSkills || '[]'), owner: { id: p.ownerId, name: ownerName } })
  const find = (id) => db.prepare(`${select} WHERE p.id=?`).get(Number(id))
  const fail = (res, code, message) => res.status(code).json({ message })

  app.get('/api/projects', (req, res) => {
    const { search = '', category, type, status, skill } = req.query
    res.json({ data: db.prepare(select).all().map(format).filter((p) =>
      p.title.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!category || p.category === category) && (!type || p.type === type) &&
      (!status || p.status === status) && (!skill || p.requiredSkills.includes(skill))) })
  })
  app.get('/api/projects/:id', (req, res) => {
    const row = find(req.params.id)
    row ? res.json({ data: format(row) }) : fail(res, 404, 'Project not found')
  })

  app.get('/api/favorites', auth, (req, res) =>
    res.json({ data: db.prepare('SELECT projectId FROM favorites WHERE userId=?').all(req.user.id) }))
  app.post('/api/favorites', auth, (req, res) => {
    if (!find(req.body.projectId)) return fail(res, 404, 'Project not found')
    db.prepare('INSERT OR IGNORE INTO favorites(userId,projectId) VALUES(?,?)').run(req.user.id, Number(req.body.projectId))
    res.status(201).json({ data: {} })
  })
  app.delete('/api/favorites/:projectId', auth, (req, res) => {
    db.prepare('DELETE FROM favorites WHERE userId=? AND projectId=?').run(req.user.id, Number(req.params.projectId))
    res.json({ data: {} })
  })

  app.post('/api/applications', auth, (req, res) => {
    const project = find(req.body.projectId)
    const text = req.body.message?.trim() || ''
    if (req.user.role !== 'participant') return fail(res, 403, 'Only participants can apply')
    if (!project) return fail(res, 404, 'Project not found')
    if (project.status !== 'open' || project.currentMembers >= project.maxMembers) return fail(res, 400, 'Project is not accepting applications')
    if (text.length < 10 || text.length > 500) return fail(res, 400, 'Message must be 10-500 characters')
    if (db.prepare("SELECT id FROM applications WHERE projectId=? AND userId=? AND status IN ('pending','accepted')").get(project.id, req.user.id))
      return fail(res, 409, 'You have already applied')
    db.prepare('INSERT INTO applications(projectId,userId,message) VALUES(?,?,?)').run(project.id, req.user.id, text)
    res.status(201).json({ data: {} })
  })
}
