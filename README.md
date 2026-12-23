# TeamUp
Requires Node.js 22.13+.

    npm install
    npm run dev:all

Open http://localhost:5173. Admin: admin@teamup.test / DemoPass123!

## API
- POST /api/auth/register {name,email,password,role} -> {data:{user,token}}
- POST /api/auth/login {email,password} -> {data:{user,token}}
- GET /api/auth/me (Bearer token) -> {data:user}
- Errors: {message}
- GET /api/users, GET /api/users/:id -> {data}
- PUT /api/users/me (token) {name,bio,university,location,github,skills,interests}

Demo: participant@teamup.test, owner@teamup.test, admin@teamup.test (DemoPass123!)
