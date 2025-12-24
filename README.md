# Task Manager (React + Django)

A personal Task Manager web app with:

- JWT authentication (register/login)
- Per-user tasks (CRUD)
- Search + filter + pagination
- Modern responsive UI with light/dark theme

---

## Screenshots

### Login

![Login](backend/screeshots/login.png)

### Register

![Register](backend/screeshots/Register.png)

### Dashboard

![Dashboard](backend/screeshots/dashboard.png)

### Add Task

![Add Task](backend/screeshots/add_task_form..png)

---

## Project structure

- `backend/` — Django + Django REST Framework API
- `frontend/` — React (Vite) UI

---

## Prerequisites

### Backend

- Python 3.10+ recommended
- (Optional) MySQL / XAMPP if you want MySQL instead of SQLite

### Frontend

- Node.js 18+ recommended
- npm 9+

---

## Backend setup (Django)

From the repo root:

1. Create/activate a virtual environment

- Windows (PowerShell):

```bash
python -m venv .venv
.venv\Scripts\activate
```

- macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

2. Install dependencies:

```bash
pip install -r backend/requirements.txt
```

3. Database

- **Recommended (XAMPP MySQL)**: Configure MySQL directly in `backend/backend/settings.py` under `DATABASES`.

### XAMPP MySQL (recommended)

1. Start XAMPP:

- Start **Apache** (optional)
- Start **MySQL** (required)

2. Create the database:

- Open `http://localhost/phpmyadmin`
- Create a database (example: `task_manager_db`)

3. Ensure `backend/backend/settings.py` matches your MySQL settings:

- `HOST`: usually `127.0.0.1`
- `PORT`: usually `3306`
- `USER`: usually `root`
- `PASSWORD`: often empty for XAMPP default

4. MySQL driver on Windows

This project uses **PyMySQL** (already in `backend/requirements.txt`) and enables it in `backend/backend/__init__.py`.

4. Run migrations:

```bash
python backend/manage.py migrate
```

5. (Optional) Create an admin user:

```bash
python backend/manage.py createsuperuser
```

6. Start the server:

```bash
python backend/manage.py runserver
```

Backend runs at:

- `http://127.0.0.1:8000`

---

## Frontend setup (React)

From the repo root:

1. Install dependencies:

```bash
npm install --prefix frontend
```

2. Start the dev server:

```bash
npm run dev --prefix frontend
```

Frontend runs at:

- `http://127.0.0.1:5173`

---

## Frontend pages

- `GET /login`
  - Login page (username/password)
- `GET /register`
  - Create a new account
- `GET /dashboard`
  - Main tasks dashboard (search, filter, pagination, actions)
- `GET /task/new`
  - Create a new task
- `GET /task/edit/:id`
  - Edit an existing task

### API base URL (optional)

The frontend defaults to `http://127.0.0.1:8000`.

To change it without using an env file, edit:

- `frontend/src/config.js` (`API_BASE_URL`)

---

## API endpoints

### Auth

- `POST /api/auth/register/`
- `POST /api/auth/login/`  → returns `{ access, refresh }`
- `POST /api/auth/refresh/` → returns `{ access }`
- `GET /api/auth/me/`

### Tasks

- `GET /api/tasks/` (paginated)
  - query params:
    - `search` (searches title/description)
    - `status` = `all` | `completed` | `pending`
    - `page` (1-based)
- `POST /api/tasks/`
- `GET /api/tasks/<id>/`
- `PATCH /api/tasks/<id>/`
- `DELETE /api/tasks/<id>/`

---

## Common issues

- **CORS errors**: Backend is configured with permissive CORS in development.

---

## Notes

- JWT tokens are stored in `localStorage` by the frontend.
- The UI uses a CSS-based design system (no Tailwind dependency required).
