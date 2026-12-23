const CATEGORIES = ['Technology', 'Education', 'Healthcare', 'Environment', 'Finance', 'Social Impact', 'Entertainment', 'Business', 'Other']
const TYPES = ['Startup', 'Hackathon', 'University Project', 'Open Source', 'Personal Project']
const STATUSES = ['open', 'closed', 'completed']

export default function managementRoutes(app, db, auth) {
  const fail = (res, code, message) => res.status(code).json({ message })
  const list = (s) => (s ? JSON.parse(s) : [])
  const all = (sql, ...params) => db.prepare(sql).all(...params)
  const get = (sql, ...params) => db.prepare(sql).get(...params)
  const run = (sql, ...params) => db.prepare(sql).run(...params)
  const count = (sql, ...params) => get(`SELECT COUNT(*) AS n FROM ${sql}`, ...params).n
  const role = (name) => (req, res, next) => (req.user.role === name ? next() : fail(res, 403, 'Access denied'))

  function transaction(work) {
    db.exec('BEGIN')
    try { work(); db.exec('COMMIT') } catch (e) { db.exec('ROLLBACK'); throw e }
  }

  const select = `SELECT p.*, u.name AS ownerName,
    1 + (SELECT COUNT(*) FROM team_members t WHERE t.projectId=p.id) AS currentMembers,
    (SELECT COUNT(*) FROM applications a WHERE a.projectId=p.id AND a.status='pending') AS pendingApplications
    FROM projects p JOIN users u ON u.id=p.ownerId`
  const format = ({ ownerName, ...p }) => ({ ...p, requiredSkills: list(p.requiredSkills), owner: { id: p.ownerId, name: ownerName } })
  const find = (id) => get(`${select} WHERE p.id=?`, Number(id))

  function ownProject(req, res, next) {
    req.project = find(req.params.id)
    if (!req.project) return fail(res, 404, 'Project not found')
    if (req.project.ownerId !== req.user.id) return fail(res, 403, 'This is not your project')
    next()
  }

  function readProject(body) {
    const text = (v) => (typeof v === 'string' ? v.trim() : '')
    const p = {
      title: text(body.title), description: text(body.description), category: body.category, type: body.type,
      skills: Array.isArray(body.requiredSkills) ? [...new Set(body.requiredSkills.map(text).filter(Boolean))] : [],
      maxMembers: body.maxMembers, status: body.status ?? 'open', image: text(body.image)
    }
    const error =
      p.title.length < 5 || p.title.length > 100 ? 'Title must be 5-100 characters'
      : p.description.length < 30 || p.description.length > 2000 ? 'Description must be 30-2000 characters'
      : !CATEGORIES.includes(p.category) ? 'Choose a category'
      : !TYPES.includes(p.type) ? 'Choose a project type'
      : !p.skills.length ? 'Add at least one skill'
      : !Number.isInteger(p.maxMembers) || p.maxMembers < 2 || p.maxMembers > 20 ? 'Team size must be 2-20'
      : !STATUSES.includes(p.status) ? 'Wrong project status'
      : p.image && !/^https?:\/\//i.test(p.image) ? 'Cover must be an http(s) link'
      : ''
    return { error, values: [p.title, p.description, p.category, p.type, JSON.stringify(p.skills), p.maxMembers, p.status, p.image] }
  }

  function removeProject(id) {
    transaction(() => {
      for (const table of ['applications', 'favorites', 'team_members']) run(`DELETE FROM ${table} WHERE projectId=?`, id)
      run('DELETE FROM projects WHERE id=?', id)
    })
  }

  app.get('/api/me/projects', auth, role('owner'), (req, res) =>
    res.json({ data: all(`${select} WHERE p.ownerId=? ORDER BY p.id DESC`, req.user.id).map(format) }))

  app.post('/api/projects', auth, role('owner'), (req, res) => {
    const { error, values } = readProject(req.body)
    if (error) return fail(res, 400, error)
    const { lastInsertRowid } = run(
      'INSERT INTO projects(title,description,category,type,requiredSkills,maxMembers,status,image,ownerId) VALUES(?,?,?,?,?,?,?,?,?)', ...values, req.user.id)
    res.status(201).json({ data: format(find(lastInsertRowid)) })
  })

  app.put('/api/projects/:id', auth, ownProject, (req, res) => {
    const { error, values } = readProject(req.body)
    if (error) return fail(res, 400, error)
    if (req.body.maxMembers < req.project.currentMembers)
      return fail(res, 400, `The team already has ${req.project.currentMembers} members`)
    run('UPDATE projects SET title=?,description=?,category=?,type=?,requiredSkills=?,maxMembers=?,status=?,image=? WHERE id=?', ...values, req.project.id)
    res.json({ data: format(find(req.project.id)) })
  })

  app.delete('/api/projects/:id', auth, ownProject, (req, res) => {
    removeProject(req.project.id)
    res.json({ data: {} })
  })

  app.get('/api/applications/me', auth, (req, res) => res.json({
    data: all(`SELECT a.*, p.title AS projectTitle, u.name AS ownerName FROM applications a
      JOIN projects p ON p.id=a.projectId JOIN users u ON u.id=p.ownerId WHERE a.userId=? ORDER BY a.id DESC`, req.user.id)
  }))

  app.get('/api/projects/:id/applications', auth, ownProject, (req, res) => res.json({
    data: all(`SELECT a.*, u.name, u.skills FROM applications a JOIN users u ON u.id=a.userId
      WHERE a.projectId=? ORDER BY a.id DESC`, req.project.id)
      .map(({ name, skills, ...a }) => ({ ...a, applicant: { id: a.userId, name, skills: list(skills) } }))
  }))

  app.patch('/api/applications/:id', auth, (req, res) => {
    const { status } = req.body
    if (!['accepted', 'rejected'].includes(status)) return fail(res, 400, 'Status must be accepted or rejected')
    const application = get('SELECT * FROM applications WHERE id=?', Number(req.params.id))
    if (!application) return fail(res, 404, 'Application not found')
    const project = find(application.projectId)
    if (project.ownerId !== req.user.id) return fail(res, 403, 'This is not your project')
    if (application.status !== 'pending') return fail(res, 409, 'Application is already processed')
    if (status === 'accepted' && project.currentMembers >= project.maxMembers) return fail(res, 400, 'The team is full')
    transaction(() => {
      run('UPDATE applications SET status=? WHERE id=?', status, application.id)
      if (status === 'accepted') run('INSERT OR IGNORE INTO team_members(projectId,userId) VALUES(?,?)', project.id, application.userId)
    })
    res.json({ data: { ...application, status } })
  })

  app.delete('/api/applications/:id', auth, (req, res) => {
    const application = get('SELECT * FROM applications WHERE id=? AND userId=?', Number(req.params.id), req.user.id)
    if (!application) return fail(res, 404, 'Application not found')
    if (application.status !== 'pending') return fail(res, 409, 'Only pending applications can be cancelled')
    run("UPDATE applications SET status='cancelled' WHERE id=?", application.id)
    res.json({ data: { ...application, status: 'cancelled' } })
  })

  app.get('/api/projects/:id/members', auth, (req, res) => {
    const project = find(req.params.id)
    if (!project) return fail(res, 404, 'Project not found')
    const owner = get('SELECT id, name, skills FROM users WHERE id=?', project.ownerId)
    const members = all(`SELECT u.id, u.name, u.skills, t.joinedAt FROM team_members t
      JOIN users u ON u.id=t.userId WHERE t.projectId=? ORDER BY t.id`, project.id)
    res.json({
      data: [{ ...owner, joinedAt: project.createdAt, role: 'Owner' }, ...members.map((m) => ({ ...m, role: 'Member' }))]
        .map((m) => ({ ...m, skills: list(m.skills) }))
    })
  })

  app.delete('/api/projects/:id/members/:userId', auth, ownProject, (req, res) => {
    const userId = Number(req.params.userId)
    if (userId === req.project.ownerId) return fail(res, 400, 'The owner cannot be removed')
    if (!get('SELECT id FROM team_members WHERE projectId=? AND userId=?', req.project.id, userId)) return fail(res, 404, 'Member not found')
    transaction(() => {
      run('DELETE FROM team_members WHERE projectId=? AND userId=?', req.project.id, userId)
      run("UPDATE applications SET status='removed' WHERE projectId=? AND userId=? AND status='accepted'", req.project.id, userId)
    })
    res.json({ data: {} })
  })

  const byStatus = (where = '', ...params) => STATUSES.map((status) => ({ status, count: count(`projects WHERE status=? ${where}`, status, ...params) }))
  const adminStats = () => ({
    totalUsers: count('users'), totalProjects: count('projects'), totalApplications: count('applications'),
    blockedUsers: count('users WHERE isBlocked=1'), activeProjects: count("projects WHERE status='open'")
  })
  const dashboards = {
    participant: (id) => ({
      stats: {
        totalApplications: count('applications WHERE userId=?', id),
        pendingApplications: count("applications WHERE userId=? AND status='pending'", id),
        acceptedApplications: count("applications WHERE userId=? AND status='accepted'", id),
        favoriteProjects: count('favorites WHERE userId=?', id)
      },
      teams: all('SELECT p.id, p.title, p.status FROM team_members t JOIN projects p ON p.id=t.projectId WHERE t.userId=? ORDER BY t.id DESC', id),
      recentApplications: all(`SELECT a.id, a.projectId, a.status, a.createdAt, p.title AS projectTitle FROM applications a
        JOIN projects p ON p.id=a.projectId WHERE a.userId=? ORDER BY a.id DESC LIMIT 5`, id)
    }),
    owner: (id) => ({
      stats: {
        totalProjects: count('projects WHERE ownerId=?', id),
        activeProjects: count("projects WHERE ownerId=? AND status='open'", id),
        pendingRequests: count("applications a JOIN projects p ON p.id=a.projectId WHERE p.ownerId=? AND a.status='pending'", id),
        totalTeamMembers: count('team_members t JOIN projects p ON p.id=t.projectId WHERE p.ownerId=?', id)
      },
      projectStatuses: byStatus('AND ownerId=?', id),
      recentApplications: all(`SELECT a.id, a.projectId, a.status, a.createdAt, p.title AS projectTitle, u.name AS applicantName FROM applications a
        JOIN projects p ON p.id=a.projectId JOIN users u ON u.id=a.userId WHERE p.ownerId=? ORDER BY a.id DESC LIMIT 5`, id)
    }),
    admin: () => ({ stats: adminStats(), projectStatuses: byStatus() })
  }
  app.get('/api/dashboard', auth, (req, res) => res.json({ data: dashboards[req.user.role](req.user.id) }))

  const admin = [auth, role('admin')]
  app.get('/api/admin/users', admin, (req, res) => res.json({
    data: all('SELECT id, name, email, role, isBlocked, createdAt FROM users ORDER BY id').map((u) => ({ ...u, isBlocked: !!u.isBlocked }))
  }))
  app.patch('/api/admin/users/:id/block', admin, (req, res) => {
    const { isBlocked } = req.body
    if (typeof isBlocked !== 'boolean') return fail(res, 400, 'isBlocked must be true or false')
    const user = get('SELECT id, role FROM users WHERE id=?', Number(req.params.id))
    if (!user) return fail(res, 404, 'User not found')
    if (user.role === 'admin') return fail(res, 400, 'Admins cannot be blocked')
    run('UPDATE users SET isBlocked=? WHERE id=?', isBlocked ? 1 : 0, user.id)
    res.json({ data: { id: user.id, isBlocked } })
  })
  app.get('/api/admin/projects', admin, (req, res) => res.json({ data: all(`${select} ORDER BY p.id DESC`).map(format) }))
  app.delete('/api/admin/projects/:id', admin, (req, res) => {
    const project = find(req.params.id)
    if (!project) return fail(res, 404, 'Project not found')
    removeProject(project.id)
    res.json({ data: {} })
  })
  app.get('/api/admin/stats', admin, (req, res) => res.json({
    data: {
      ...adminStats(),
      projectStatuses: byStatus(),
      userRoles: ['participant', 'owner', 'admin'].map((name) => ({ status: name, count: count('users WHERE role=?', name) }))
    }
  }))
}
