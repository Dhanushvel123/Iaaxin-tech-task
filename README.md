# Mini CRM (MERN)

A small CRM with Authentication, Dashboard, Leads, Companies and Tasks.

- **Live app:** https://iaaxin-tech-task.netlify.app
- **API:** https://iaaxin-tech-task.onrender.com
- **Repository:** https://github.com/Dhanushvel123/Iaaxin-tech-task

> The API runs on a free Render plan, so the first request after a period of inactivity can take around 50 seconds to wake up.

## Demo logins

| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@minicrm.com | Admin@123 |
| User  | john@minicrm.com  | User@123  |
| User  | priya@minicrm.com | User@123  |

## Tech stack

- **Frontend:** React (Vite), React Router, Axios, MUI
- **Backend:** Node.js, Express.js, MongoDB with Mongoose
- **Auth:** JWT (access token) and bcrypt

## Features

- **Authentication:** login with validation and API error messages, session restored on refresh, logout confirmation
- **Dashboard:** total leads, qualified leads, tasks due today and completed tasks, all from MongoDB aggregation pipelines
- **Leads:** create, edit, list, quick status update, server-side pagination, search, status filter, soft delete
- **Companies:** create, list, detail page with associated leads
- **Tasks:** create tasks for leads, assign to users, mark as completed
- **Responsive layout:** persistent sidebar on desktop, slide-out menu on mobile

## Authorization logic

All rules live in one file: `server/src/utils/access.js`.

**Authentication:** login checks the bcrypt-hashed password and returns a JWT access token. The `protect` middleware verifies the token on every request and reloads the user from the database, so a deleted user's old token stops working.

**Roles:** `admin` and `user`.

| Resource | Admin | Normal user |
|----------|-------|-------------|
| Leads - view | all | only leads they created or that are assigned to them |
| Leads - edit / change status | all | leads they created or that are assigned to them |
| Leads - delete | all | only leads they created |
| Companies | view / create | view / create |
| Tasks - view | all | tasks they created or that are assigned to them |
| Tasks - create | for any lead | only for leads they can see |
| Tasks - update status | only if assigned | only if assigned |
| Dashboard | totals across everything | totals for their own leads and tasks |

Notes:

- "Only assigned users can update task status" is followed literally: even an admin cannot complete someone else's task.
- The UI hides or disables buttons to match these rules, but the server is the real gatekeeper and returns 403 for anything not allowed.
- **Soft delete:** deleted leads get `isDeleted: true`. A hook on the Lead model adds `isDeleted: false` to every normal query, and the dashboard aggregation filters it explicitly, so deleted leads never appear.

## API overview

All routes are under `/api` and, except login, need `Authorization: Bearer <token>`.

| Method | Route | Description |
|--------|-------|-------------|
| POST | /auth/login | Log in, returns JWT and user |
| GET | /auth/me | Current user |
| GET | /users | Users for dropdowns |
| GET | /dashboard/stats | Dashboard counts (aggregation) |
| GET | /leads?page&limit&search&status | Paginated, searchable, filterable list |
| POST | /leads | Create lead |
| GET / PUT | /leads/:id | Read / update lead |
| PATCH | /leads/:id/status | Update lead status |
| DELETE | /leads/:id | Soft delete lead |
| GET / POST | /companies | List / create companies |
| GET | /companies/:id | Company with its leads |
| GET / POST | /tasks | List / create tasks |
| PATCH | /tasks/:id/status | Update task status (assigned user only) |

## Project structure

```
client/   React app (pages, components, auth context)
server/   Express API (models, controllers, routes, middleware)
```

## Run locally

Requires Node 18+ and a MongoDB database (local or Atlas).

**Backend**

```
cd server
npm install
```

Create `server/.env`:

```
PORT=5000
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

```
npm run seed
npm run dev
```

**Frontend**

```
cd client
npm install
```

Create `client/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

```
npm run dev
```

## Deployment

- **Database:** MongoDB Atlas
- **Backend:** Render (root directory `server`, build `npm install`, start `npm start`)
- **Frontend:** Netlify (base directory `client`, build `npm run build`, publish `client/dist`)
