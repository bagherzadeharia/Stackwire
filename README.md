# Stackwire

Stackwire is a technology blog built with a Django REST API and a React single-page frontend. The frontend can run with local mock data or connect to the Django API. Docker Compose configurations cover local development, staging, and production.

## Features

- Browse a landing page, article feed, article details, authors, categories, and tags.
- Search, filter, sort, and paginate articles; view comments, likes, and saved bookmarks.
- Register and activate accounts, sign in with JWT, edit a profile, change a password, and request a password reset.
- Submit contact messages and subscribe to the newsletter.
- Use responsive layouts, light and dark themes, and frontend mock data for development without the API.
- Manage content in Django Admin, with Summernote rich-text editing.
- Send email and scheduled work through Celery; use Redis for task brokering and caching.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Motion, and Lucide.
- **Backend:** Python 3.13, Django 5.2, Django REST Framework, Simple JWT, and django-filter.
- **Services:** PostgreSQL in non-debug deployments, Redis, Celery worker and beat, Nginx, and Docker Compose.
- **CI/CD:** GitHub Actions runs backend tests for pull requests and pushes to `main`; successful pushes to `main` deploy to a configured VPS over SSH.

## Repository layout

```text
core/                         Django project and backend apps
  accounts/                   Registration, JWT, profiles, and password flows
  blog/                       Posts, categories, tags, and comments
  website/                    Landing page, contact, and newsletter APIs
  locust/                     Locust load-test scenario
frontend/                     React and TypeScript application
docker-compose.yml            Local development services
docker-compose-stage.yml      Staging configuration
docker-compose-prod.yml       Production configuration
.github/workflows/main.yml    Test and production deployment workflow
```

## Run locally with Docker Compose

1. Copy `core/.env.example` to `core/.env` and `frontend/.env.example` to `frontend/.env`.
2. Set a development `SECRET_KEY` in `core/.env`. For the default local mail catcher, keep `EMAIL_HOST=smtp4dev`, `EMAIL_PORT=25`, and `EMAIL_USE_TLS=False`.
3. Start the stack from the repository root:

   ```sh
   docker compose up --build
   ```

4. Open the frontend at <http://localhost:3000>, the Django API at <http://localhost:8000>, and smtp4dev at <http://localhost:5000>.

The development Compose file runs Django's development server and uses SQLite by default (`DEBUG=True`). It also starts Redis, Celery worker and beat, smtp4dev, and optional Locust load-test services. To start Locust, run `docker compose --profile loadtest up --build`; its web interface is at <http://localhost:8089>.

The frontend API mode is controlled by `VITE_API_MODE` in `frontend/.env`. Set it to `mock` to use seeded browser-local data, or to `live` to call Django. In live mode, set `VITE_DRF_BASE_URL` to the backend origin (for example, `http://localhost:8000`) and `VITE_DRF_BLOG_PREFIX` to `/blog/api/v1`.

## Run without Docker

### Backend

```sh
cd core
python -m venv .venv
# Activate the virtual environment, then:
pip install -r core/requirements.txt
```

Create `core/.env` from `core/.env.example`. When running Django directly on the host, set `EMAIL_HOST=localhost` if you use smtp4dev from Docker. Then:

```sh
python manage.py migrate
python manage.py runserver
```

Start Redis separately and run the Celery worker or beat process if you need background tasks. The default `CELERY_BROKER_URL` in the example file uses the Compose service hostname `redis-stackwire`; for host-based execution, change it to the appropriate Redis address, commonly `redis://localhost:6379/0`.

### Frontend

```sh
cd frontend
npm install
npm run dev
```

Vite serves the app at <http://localhost:3000>. Set `VITE_API_MODE`, `VITE_DRF_BASE_URL`, and `VITE_DRF_BLOG_PREFIX` in `frontend/.env` before starting the dev server to configure live API access. These values are embedded at build time for static deployments.

## API and documentation

The backend routes are grouped as follows:

| Area | Base path | Examples |
| --- | --- | --- |
| Landing page, contact, newsletter | `/api/v1/` | `/api/v1/`, `/api/v1/message/`, `/api/v1/newsletter/sign-up/` |
| Blog | `/blog/api/v1/` | `posts/`, `categories/`, `tags/`, `author/<username>` |
| Accounts | `/accounts/api/v1/` | `sign-up/`, `jwt/create/`, `user-profile/`, password and activation flows |

When the backend is running, interactive API documentation is available at <http://localhost:8000/swagger/> and <http://localhost:8000/redoc/>. Django Admin is at <http://localhost:8000/admin/>.

## Tests and frontend checks

Run backend tests from `core/`:

```sh
python manage.py test
```

The GitHub Actions workflow currently runs `pytest .` in the backend container. For frontend type checking and a production build, run from `frontend/`:

```sh
npm run lint
npm run build
```

## Staging and production

The staging and production Compose files run the frontend as a built Nginx image and use PostgreSQL, Redis, Django/Gunicorn, Nginx for backend static and media files, and Celery worker and beat. Configure the required values using `core/.env` and, where present in the selected Compose file, `frontend/.env`; start either stack with:

```sh
docker compose -f docker-compose-stage.yml up --build -d
docker compose -f docker-compose-prod.yml up --build -d
```

For production, configure real secret, database, email, allowed-host, site URL, CORS/CSRF, and frontend build settings before deployment. The GitHub Actions deploy job expects repository secrets for the VPS host, SSH key and known hosts, deployment path, and application environment values. It updates the `main` checkout on the VPS and starts `docker-compose-prod.yml` after the CI test job passes.
