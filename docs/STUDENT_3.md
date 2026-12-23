# Student 3: Management and Dashboard

## My part
- My projects: create, edit and delete a project
- Manage project: accept or reject applications, team members, settings
- My applications: statuses and cancel
- Dashboard for participant, owner and admin
- Admin panel: users, projects, statistics

## How it works
- CRUD operations: Create (POST), Read (GET), Update (PUT, PATCH), Delete (DELETE)
- PUT changes the whole project. PATCH changes only one field, for example the application status
- Form validation: the form checks fields with rules (useProjectForm.js), and the server checks them again
- Pinia actions: send requests and save the result in the store (management.js, applications.js, admin.js)
- Dynamic routing: /projects/:id/manage reads the project id from the URL
- Props and emits: ApplicationsTable gets applications in props and emits accept or reject to the page
- Slots: BaseTable uses the bodyCell slot, so every page draws its own cells
- Role-based access: the router checks meta.roles, and the server checks the role and the project owner
- Dashboard statistics: the server counts real rows in SQLite with COUNT

## Important rules
- When an application is accepted, the user is added to the team in the same transaction
- The owner cannot accept more people than maxMembers
- When a member is removed, the application gets the status "removed" and the user can apply again
- Deleting a project also deletes its applications, favorites and team
- A blocked user cannot log in, and their old token stops working

## Files
- Server: server/management.js
- Components: src/components/management/
