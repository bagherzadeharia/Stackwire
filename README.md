# Stackwire

Stackwire is a full-stack technology blog with a Django backend and a React frontend. The backend provides a REST API for blog content, user accounts, and site features; the frontend consumes that API to deliver the reader experience.

## Features

- Browse and read articles, with author profiles, categories, tags, and comments.
- Search and filter posts, sort by date or views, and navigate paginated results.
- Register and sign in, confirm accounts by email, manage a profile, and reset passwords.
- Use a responsive React interface with grid and list views and light/dark themes.
- Manage blog content through Django's administration tools, including a rich-text editor.
- Use API-backed contact and newsletter signup forms.

## Technology

- **Backend:** Python, Django, Django REST Framework, and Simple JWT.
- **Frontend:** React, TypeScript, and Vite.
- **Background services:** Celery and Redis.
- **Local orchestration:** Docker Compose.

## REST API

The API is versioned under `/api/v1/`:

| Area | Endpoint |
| --- | --- |
| Site, contact, and newsletter | `/api/v1/` |
| Blog posts, categories, tags, and comments | `/blog/api/v1/` |
| Accounts, profiles, and authentication | `/accounts/api/v1/` |

Interactive API documentation is available at `/swagger/` (Swagger UI) and `/redoc/` (ReDoc) when the Django backend is running.

## Project layout

- `core/` — Django project, backend apps, API, and tests.
- `frontend/` — React and TypeScript single-page application.
- `docker-compose.yml` — local development services.
- `docker-compose-stage.yml` and `docker-compose-prod.yml` — stage and production Compose configurations.

For local configuration, start from `core/.env.example` and `frontend/.env.example`. The Docker Compose setup also uses Redis and Celery services; configure the environment files before starting the stack.
