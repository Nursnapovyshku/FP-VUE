import projectRoutes from './projects.js'
import managementRoutes from './management.js'
import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { DatabaseSync } from 'node:sqlite'

const SECRET = process.env.JWT_SECRET || 'dev-secret'
const db = new DatabaseSync('server/teamup.db')
db.exec(`CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, password TEXT, role TEXT)`)
for (const c of ['bio', 'university', 'location', 'github', 'skills', 'interests'])
  try { db.exec(`ALTER TABLE users ADD COLUMN ${c} TEXT DEFAULT ''`) } catch {}
for (const c of ['isBlocked INTEGER DEFAULT 0', 'createdAt TEXT'])
  try { db.exec(`ALTER TABLE users ADD COLUMN ${c}`) } catch {}
db.exec(`CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY, ownerId INTEGER, title TEXT, description TEXT, category TEXT, type TEXT, requiredSkills TEXT, maxMembers INTEGER, status TEXT DEFAULT 'open', image TEXT, createdAt TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS applications(id INTEGER PRIMARY KEY, projectId INTEGER, userId INTEGER, message TEXT, status TEXT DEFAULT 'pending', createdAt TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS favorites(id INTEGER PRIMARY KEY, userId INTEGER, projectId INTEGER, UNIQUE(userId, projectId));
CREATE TABLE IF NOT EXISTS team_members(id INTEGER PRIMARY KEY, projectId INTEGER, userId INTEGER, joinedAt TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(projectId, userId))`)
const insert = db.prepare('INSERT INTO users(name,email,password,role,createdAt) VALUES(?,?,?,?,CURRENT_TIMESTAMP)')
const byEmail = db.prepare('SELECT * FROM users WHERE email=?')
if (!byEmail.get('admin@teamup.test'))
  insert.run('Admin', 'admin@teamup.test', bcrypt.hashSync('DemoPass123!', 10), 'admin')

for (const role of ['participant', 'owner'])
  if (!byEmail.get(`${role}@teamup.test`))
    insert.run(`Demo ${role}`, `${role}@teamup.test`, bcrypt.hashSync('DemoPass123!', 10), role)
const list = (s) => (s ? JSON.parse(s) : [])
const clean = ({ password, ...u }) => ({ ...u, skills: list(u.skills), interests: list(u.interests) })
const byId = db.prepare('SELECT * FROM users WHERE id=?')

const app = express()
app.use(express.json())
const session = (user) => ({
  data: { user: clean(user), token: jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '1d' }) }
})
const fail = (res, code, message) => res.status(code).json({ message })

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role } = req.body
  if (!name?.trim() || !email?.includes('@') || !(password?.length >= 8) || !['participant', 'owner'].includes(role))
    return fail(res, 400, 'Check the form fields')
  if (byEmail.get(email.toLowerCase())) return fail(res, 409, 'Email already registered')
  insert.run(name.trim(), email.toLowerCase(), bcrypt.hashSync(password, 10), role)
  res.status(201).json(session(byEmail.get(email.toLowerCase())))
})

app.post('/api/auth/login', (req, res) => {
  const { email = '', password = '' } = req.body
  const user = byEmail.get(email.toLowerCase())
  if (!user || !bcrypt.compareSync(password, user.password)) return fail(res, 401, 'Wrong email or password')
  if (user.isBlocked) return fail(res, 403, 'Your account is blocked')
  res.json(session(user))
})

export function auth(req, res, next) {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], SECRET)
  } catch { return fail(res, 401, 'Please sign in') }
  const user = byId.get(req.user.id)
  if (!user || user.isBlocked) return fail(res, 401, 'Your account is not available')
  next()
}

const sendUser = (res, row) => row ? res.json({ data: clean(row) }) : fail(res, 404, 'User not found')
app.get('/api/auth/me', auth, (req, res) => sendUser(res, byId.get(req.user.id)))
app.get('/api/users', (req, res) => res.json({
  data: db.prepare("SELECT * FROM users WHERE role != 'admin'").all().map(clean).map(({ email, isBlocked, ...u }) => u)
}))
app.get('/api/users/:id', (req, res) => {
  const row = byId.get(req.params.id)
  if (!row) return fail(res, 404, 'User not found')
  const { email, isBlocked, ...user } = clean(row)
  res.json({ data: user })
})
app.put('/api/users/me', auth, (req, res) => {
  const { name, bio = '', university = '', location = '', github = '', skills = [], interests = [] } = req.body
  if (!(name?.trim().length >= 2)) return fail(res, 400, 'Name is too short')
  db.prepare('UPDATE users SET name=?, bio=?, university=?, location=?, github=?, skills=?, interests=? WHERE id=?')
    .run(name.trim(), bio ?? '', university ?? '', location ?? '', github ?? '', JSON.stringify(skills), JSON.stringify(interests), req.user.id)
  sendUser(res, byId.get(req.user.id))
})

projectRoutes(app, db, auth)
managementRoutes(app, db, auth)
app.listen(3000, () => console.log('API: http://localhost:3000'))

