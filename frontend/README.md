# Stackwire — Modern DRF Tech Blog Frontend

A modern, responsive, and performance-optimized React 19 frontend engineered specifically for a decoupled **Django REST Framework (DRF)** backend architecture (`accounts`, `blog`, and `website` apps).

Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Vite**, and **Lucide Icons**, following editorial design principles, 60-30-10 color balance, Space Grotesk typography, and dark/light mode.

---

## Table of Contents

- [How to Connect Your Backend API (Copy-Paste Guide)](#how-to-connect-your-backend-api-copy-paste-guide)
- [Features](#features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Frontend Quickstart](#frontend-quickstart)
- [Docker & Docker Compose (Dev, Stage, Prod)](#docker--docker-compose-dev-stage-prod)
- [Django REST Framework (DRF) Integration Guide](#django-rest-framework-drf-integration-guide)
  - [1. Backend App Structure](#1-backend-app-structure)
  - [2. CORS Configuration](#2-cors-configuration)
  - [3. DRF Endpoints Contract](#3-drf-endpoints-contract)
  - [4. JWT Authentication Setup](#4-jwt-authentication-setup)
  - [5. DRF Pagination Format](#5-drf-pagination-format)
- [Sending Requests to the Self-Developed API](#sending-requests-to-the-self-developed-api)
  - [1. Switching Between Mock and Live Backend](#1-switching-between-mock-and-live-backend)
  - [2. How the Frontend Request Layer Works (`liveFetch`)](#2-how-the-frontend-request-layer-works-livefetch)
  - [3. Sending Requests from Frontend Components (`apiClient`)](#3-sending-requests-from-frontend-components-apiclient)
  - [4. Sending Direct HTTP Requests to the API (`curl` Examples)](#4-sending-direct-http-requests-to-the-api-curl-examples)
  - [5. Error Handling & Troubleshooting](#5-error-handling--troubleshooting)
- [Project Directory Structure](#project-directory-structure)
- [Available Scripts](#available-scripts)

---

## How to Connect Your Backend API (Copy-Paste Guide)

You do **not** need to know React (which is a UI library, not a full framework) to connect this frontend to your Django REST Framework backend. You only need to paste your API address into **one** place.

### Understand How Your API Link Is Split

Suppose your Django posts endpoint is:
`http://127.0.0.1:8000/blog/api/v1/posts/`

Think of that link in **3 parts**:

1. **Server address (`VITE_DRF_BASE_URL`)**: `http://127.0.0.1:8000`
   - Only the domain and port. **Do not** add a `/` at the end, and **do not** include `/blog/api/v1/posts/`.
2. **Blog path prefix (`VITE_DRF_BLOG_PREFIX`)**: `/blog/api/v1`
   - Everything between the server address and `/posts/`.
3. **Resource path** *(already handled automatically)*: `/posts/`, `/categories/`, `/tags/`, etc.

When combined, the frontend automatically sends requests to:
`http://127.0.0.1:8000` + `/blog/api/v1` + `/posts/` = **`http://127.0.0.1:8000/blog/api/v1/posts/`**

---

### Option 1: Using a `.env` File (Easiest — No Code Editing)

1. In the main project folder (the same folder as `package.json`), create a file named **`.env`**.
2. Copy and paste these 3 lines into `.env` and replace the URL if your backend runs somewhere else:

```env
VITE_API_MODE=live
VITE_DRF_BASE_URL=http://127.0.0.1:8000
VITE_DRF_BLOG_PREFIX=/blog/api/v1
```

> **Examples for other backend URLs:**
> - If your posts URL is `https://api.mysite.com/blog/api/v1/posts/`
>   → `VITE_DRF_BASE_URL=https://api.mysite.com` and `VITE_DRF_BLOG_PREFIX=/blog/api/v1`
> - If your posts URL is `http://127.0.0.1:8000/api/posts/`
>   → `VITE_DRF_BASE_URL=http://127.0.0.1:8000` and `VITE_DRF_BLOG_PREFIX=/api`

3. Restart the dev server (`Ctrl+C`, then `npm run dev`).
4. **Important**: If you opened the site earlier in fake/mock mode, the browser saved `'mock'` in `localStorage`. Open your browser in an **Incognito/Private window** (or press `F12` → **Application** → **Local Storage** → delete `drf_api_config_v1` and refresh).

---

### Option 2: Paste Directly into One File (`src/services/apiClient.ts`)

If you prefer editing a file directly instead of creating `.env`, open **`src/services/apiClient.ts`** and look at **lines 37–41**:

```ts
export const defaultApiConfig: APIConfig = {
  mode: (import.meta.env?.VITE_API_MODE === 'live' ? 'live' : 'mock'),
  baseUrl: import.meta.env?.VITE_DRF_BASE_URL || 'http://127.0.0.1:8000',
  blogPrefix: import.meta.env?.VITE_DRF_BLOG_PREFIX || '/blog/api/v1',
};
```

Simply replace those lines with your own link:

```ts
export const defaultApiConfig: APIConfig = {
  mode: 'live',
  baseUrl: 'http://127.0.0.1:8000',     // <-- Paste your server domain/port here (no trailing /)
  blogPrefix: '/blog/api/v1',           // <-- Paste the path before /posts/ here
};
```

Save the file, clear `drf_api_config_v1` from `localStorage` (or refresh in a Private/Incognito tab), and the app will immediately fetch real posts from Django.

### Quick Django CORS Checklist

If the browser console says **"CORS error"** or **"Failed to fetch"** even though your URL is correct, make sure `django-cors-headers` is installed in Django and `settings.py` allows the frontend address (`http://localhost:3000` or your AI Studio preview URL) under `CORS_ALLOWED_ORIGINS`. See [2. CORS Configuration](#2-cors-configuration) below.

---

## Features

- **Homepage / Marquee Landing**:
  - Hero lead article with headline, excerpt, and author byline.
  - **Trending Engineering Studies**: Horizontal snap scroll on mobile/tablet screens.
  - **Explore by Domain**: Technical topic taxonomy with horizontal scroll.
  - **The Feed**: Latest published dispatches in an aligned horizontal scroll track on smaller viewports.
- **Posts Catalog Page (PLP)**:
  - Multi-criteria filtering by category taxonomy.
  - Full-text keyword search across post titles, excerpts, and author names.
  - Sorting & ordering (`-created_at`, `-views_count`, `-likes_count`, `created_at`).
  - Dual layout view switcher (**Grid View** vs **List View**).
  - Django PageNumberPagination controls (custom page size and page selector).
- **Post Reader Page (PDP)**:
  - Markdown-rendered article body with syntax-styled code blocks and copy buttons.
  - Real-time scroll progress indicator bar.
  - Single-level comments section for reader feedback.
  - Related posts drawer grouped by category.
- **Dedicated Author Profile Page**:
  - Displays author avatar, full name, `@username`, editorial role, and biography.
  - Contribution metrics: total dispatches, cumulative view counts, and reader recommendations.
  - Catalog of all articles authored by the contributor.
- **JWT Authentication Modal**:
  - Login and user registration modal with field validation and demo credentials.
  - Profile editor modal (first name, last name, avatar URL, bio).
- **Website App Pages**:
  - **About Us**: Editorial mission statement, architectural philosophy, and editorial board contributors.
  - **Contact Us**: Proposal submission desk with categorized inquiry forms.
  - **Newsletter**: Instant subscription with validation feedback.
- **Design & Theme**:
  - Zero-pill architectural design with Space Grotesk logotype.
  - Dark and Light mode support with system and manual persistence.

---

## Architecture & Tech Stack

- **UI Library**: React 19 (SPA)
- **Language**: TypeScript (strict types for all DRF responses)
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4 (`@import "tailwindcss";` with CSS variable color palette)
- **Icons**: Lucide React
- **Animations**: Motion (Framer Motion engine)
- **API Client**: Native `fetch` service layer (`src/services/apiClient.ts`) supporting seamless switching between simulated DRF responses and live Django endpoints

---

## Frontend Quickstart

### Prerequisites

- Node.js (version 18 or higher recommended)
- npm (or yarn / pnpm)

### 1. Clone & Install Dependencies

```bash
git clone <repository-url>
cd <project-folder>
npm install
```

### 2. Start the Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`.

### 3. Build for Production

```bash
npm run build
npm run preview
```

---

## Docker & Docker Compose (Dev, Stage, Prod)

This repository includes a multi-stage `Dockerfile` and dedicated Compose files tailored for each lifecycle phase:

| Phase | Target | Port | Features | Run Command |
| :--- | :--- | :--- | :--- | :--- |
| **Development** | `dev` | `3000` | Hot-reloading, volume-mounted code, anonymous `node_modules` volume | `docker compose -f docker-compose.dev.yml up --build` |
| **Staging** | `stage` | `8080` | Built assets, Nginx Alpine, staging headers, healthchecks | `docker compose -f docker-compose.stage.yml up --build -d` |
| **Production** | `prod` | `80` | Minified bundle, hardened Nginx, Gzip, 1-year asset cache, resource limits | `docker compose -f docker-compose.prod.yml up --build -d` |

### 1. Development Phase (`docker-compose.dev.yml`)

The development container mounts your local directory into `/app` so edits to React components trigger instant Vite HMR updates inside Docker without rebuilding images.

```bash
# Start development container with hot-reloading
docker compose -f docker-compose.dev.yml up --build

# Or run in background
docker compose -f docker-compose.dev.yml up -d

# Stop development containers
docker compose -f docker-compose.dev.yml down
```

Open `http://localhost:3000` in your browser.

> **Tip**: You can change the port or backend target in `.env` (or copy `.env.docker.example` to `.env`):
> ```env
> FRONTEND_PORT=3000
> VITE_API_MODE=mock
> VITE_DRF_BASE_URL=http://localhost:8000
> VITE_DRF_BLOG_PREFIX=/blog/api/v1
> ```

---

### 2. Staging Phase (`docker-compose.stage.yml`)

The staging environment mirrors production by compiling a static production build and serving it through an Nginx container with staging configuration, liveness healthcheck probes, and custom error handling.

```bash
# Build and start staging container
docker compose -f docker-compose.stage.yml up --build -d

# Inspect health and logs
docker compose -f docker-compose.stage.yml ps
docker compose -f docker-compose.stage.yml logs -f

# Verify healthcheck endpoint
curl http://localhost:8080/healthz

# Stop staging
docker compose -f docker-compose.stage.yml down
```

Open `http://localhost:8080` in your browser.

---

### 3. Production Phase (`docker-compose.prod.yml`)

The production container delivers maximum speed and security:
- **Zero build tool bloat**: Pure static files inside lightweight `nginx:1.27-alpine`.
- **Performance**: High-efficiency Gzip compression for HTML, CSS, JavaScript, JSON, and SVG assets.
- **Cache Strategy**: 1-year immutable caching (`max-age=31536000, immutable`) for hashed assets in `/assets/`, with `no-store` on `index.html` to guarantee users receive updates immediately.
- **Security Hardening**: Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), non-privileged execution, and resource limits (CPUs & memory reservations).

```bash
# Build with live backend endpoint build arguments
docker compose -f docker-compose.prod.yml up --build -d

# Monitor container status and health
docker compose -f docker-compose.prod.yml ps

# Check container resource usage
docker stats stackwire-frontend-prod

# Stop production
docker compose -f docker-compose.prod.yml down
```

Open `http://localhost` (port 80) in your browser.

---

### 4. Direct Docker CLI Commands (Without Compose)

You can also target any stage directly with standard Docker commands:

```bash
# Build & run Development target
docker build --target dev -t stackwire-frontend:dev .
docker run -p 3000:3000 -v $(pwd):/app -v /app/node_modules stackwire-frontend:dev

# Build & run Staging target
docker build --target stage \
  --build-arg VITE_API_MODE=live \
  --build-arg VITE_DRF_BASE_URL=https://stage-api.yourdomain.com \
  -t stackwire-frontend:stage .
docker run -p 8080:80 stackwire-frontend:stage

# Build & run Production target
docker build --target prod \
  --build-arg VITE_API_MODE=live \
  --build-arg VITE_DRF_BASE_URL=https://api.yourdomain.com \
  -t stackwire-frontend:prod .
docker run -p 80:80 stackwire-frontend:prod
```

---

## Django REST Framework (DRF) Integration Guide

This frontend is designed to consume standard DRF endpoints from your Django project.

### 1. Backend App Structure

Recommended Django apps layout:

```
my_django_project/
├── manage.py
├── my_django_project/
│   ├── settings.py
│   └── urls.py
├── accounts/          # User model, JWT, author profiles
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   └── urls.py
├── blog/              # Posts, Categories, Tags, Comments
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   └── urls.py
└── website/           # Contact submissions, Newsletter subscribers
    ├── models.py
    ├── serializers.py
    ├── views.py
    └── urls.py
```

---

### 2. CORS Configuration

Install `django-cors-headers` in your Django virtual environment:

```bash
pip install django-cors-headers
```

In `settings.py`:

```python
INSTALLED_APPS = [
    ...,
    'corsheaders',
    'rest_framework',
    'accounts',
    'blog',
    'website',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # Place at the very top
    'django.middleware.common.CommonMiddleware',
    ...,
]

# Allow requests from the frontend dev server and production URLs:
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

CORS_ALLOW_HEADERS = [
    "accept",
    "authorization",
    "content-type",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
]
```

---

### 3. DRF Endpoints Contract

The frontend interacts with the following REST API endpoints:

#### Accounts App (`accounts/`)
| Method | Endpoint | Description | Payload / Response |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/token/` | Obtain JWT access + refresh tokens | `{ username, password }` -> `{ access, refresh }` |
| `POST` | `/api/v1/auth/register/` | Register new user account | `{ username, email, first_name, last_name, password }` -> `{ user, tokens }` |
| `GET` | `/api/v1/auth/user/` | Retrieve current authenticated profile | Requires `Bearer <access_token>` -> `User` |
| `PATCH` | `/api/v1/auth/user/` | Update profile information | `{ first_name, last_name, avatar, bio }` -> `User` |

#### Blog App (`blog/` — mounted at `/blog/api/v1/` by default)
| Method | Endpoint | Description | Query Parameters / Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/blog/api/v1/posts/` | List paginated posts with filters | `?page=1&page_size=12&category=systems&tag=ebpf&search=kernel&ordering=-created_at` |
| `GET` | `/blog/api/v1/posts/:idOrSlug/` | Retrieve single post details | Returns full post record |
| `POST` | `/blog/api/v1/posts/` | Create a new post | `{ title, excerpt, content, category_id, featured_image?, tag_ids? }` |
| `POST` | `/blog/api/v1/posts/:idOrSlug/like/` | Toggle like reaction *(currently commented out in post detail UI)* | Returns `{ likes_count, is_liked }` |
| `GET` | `/blog/api/v1/posts/:postId/comments/` | Retrieve comments for post | Returns list of single comments |
| `POST` | `/blog/api/v1/posts/:postId/comments/` | Add a comment | `{ content }` |
| `GET` | `/blog/api/v1/categories/` | List all categories | `[{ id, name, slug, description, post_count }]` |
| `GET` | `/blog/api/v1/tags/` | List all tags | `[{ id, name, slug }]` |

#### Website App (`website/`)
| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/contact/` | Submit editorial contact form | `{ name, email, topic, subject, message }` |
| `POST` | `/api/v1/newsletter/` | Subscribe email to newsletter | `{ email }` |

---

### 4. JWT Authentication Setup

Using `djangorestframework-simplejwt`:

```bash
pip install djangorestframework-simplejwt
```

In `settings.py`:

```python
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 12,
}
```

In `urls.py`:

```python
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('api/v1/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/v1/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/v1/auth/', include('accounts.urls')),
    path('blog/api/v1/', include('blog.urls')),
    path('api/v1/', include('website.urls')),
]
```

---

### 5. DRF Pagination & Post Format

The frontend natively accepts both custom `links: { next, previous }` DRF pagination and standard `PageNumberPagination`, as well as integer IDs or nested objects for `author`, `category`, and `tags` (automatically normalizing `image`, `views`, and missing `excerpt`/`slug` fields):

```json
{
  "links": {
    "next": "http://127.0.0.1:8000/blog/api/v1/posts/?page=2",
    "previous": null
  },
  "count": 41,
  "results": [
    {
      "id": 41,
      "title": "Catch card recognize sister next into.",
      "content": "Article body text...",
      "is_published": true,
      "image": null,
      "views": 0,
      "created_at": "2026-11-17T23:24:22.001502+03:30",
      "updated_at": "2026-11-17T23:24:22.001526+03:30",
      "author": 45,
      "category": [48],
      "tags": [48, 49, 50]
    }
  ]
}
```

---

## Sending Requests to the Self-Developed API

All API communication in Stackwire goes through the singleton `api` client (`DRFApiService`) in `src/services/apiClient.ts`. Out of the box, it runs in **`mock`** mode using `localStorage` so the UI works without a backend, and switches to real HTTP `fetch()` requests against your self-developed Django REST Framework API when configured for **`live`** mode.

### 1. Switching Between Mock and Live Backend

You can point the frontend to your self-developed API in any of three ways:

#### Option A: Environment Variables (Recommended)

Create a `.env` file in the project root (or pass build args in Docker):

```env
VITE_API_MODE=live
VITE_DRF_BASE_URL=http://127.0.0.1:8000
VITE_DRF_BLOG_PREFIX=/blog/api/v1
```

`src/services/apiClient.ts` reads these Vite variables on startup:

```typescript
export const defaultApiConfig: APIConfig = {
  mode: import.meta.env?.VITE_API_MODE === 'live' ? 'live' : 'mock',
  baseUrl: import.meta.env?.VITE_DRF_BASE_URL || 'http://127.0.0.1:8000',
  blogPrefix: import.meta.env?.VITE_DRF_BLOG_PREFIX || '/blog/api/v1',
};
```

> **Note**: If you previously ran the app, `DRFApiService` caches the active config in `localStorage` under `drf_api_config_v1`. After changing `.env`, clear `drf_api_config_v1` in browser DevTools (or call `api.setConfig(...)`) so the new environment variables take effect.

#### Option B: Runtime Update via `api.setConfig()`

You can switch the target backend dynamically at runtime from application code or the browser console:

```typescript
import { api } from './services/apiClient';

api.setConfig({
  mode: 'live',
  baseUrl: 'http://127.0.0.1:8000',
  blogPrefix: '/blog/api/v1',
});
```

---

### 2. How the Frontend Request Layer Works (`liveFetch`)

When `mode === 'live'`, every method on `api` delegates to the internal `liveFetch<T>(endpoint, options)` helper in `src/services/apiClient.ts`:

1. **URL Resolution**: Concatenates `baseUrl` (with trailing slash stripped) + `blogPrefix` + resource path (e.g., `http://127.0.0.1:8000/blog/api/v1/posts/`).
2. **Default Headers**: Automatically sets `Accept: application/json`, and sets `Content-Type: application/json` whenever a JSON request body is sent.
3. **JWT Authorization**: Reads the stored tokens from `localStorage` (`drf_auth_tokens_v1`). If `tokens.access` exists, it automatically injects:
   ```http
   Authorization: Bearer <access_token>
   ```
4. **Response Normalization & Error Parsing**: Parses JSON on `2xx` responses, normalizes DRF `links`, `image`, `views`, and ID-based relations (`author`, `category`, `tags`), and on `4xx`/`5xx` responses throws `Error(err.detail || "DRF Error: <status>")`.

---

### 3. Sending Requests from Frontend Components (`apiClient`)

Import `api` from `src/services/apiClient.ts` to call any endpoint with full TypeScript types (`src/types/api.ts`):

```typescript
import { api } from '../services/apiClient';

// 1. Authenticate (stores JWT tokens in localStorage automatically)
const { user, tokens } = await api.login('elena_v', 'your-password');

// 2. Fetch paginated, filtered posts
const postsPage = await api.getPosts({
  category: 'distributed-systems',
  ordering: '-created_at',
  page: 1,
  page_size: 4,
});

// 3. Fetch a single post by slug
const post = await api.getPostBySlug('demystifying-ebpf-subsystem');

// 4. Create a new post (requires valid Bearer access token)
const created = await api.createPost({
  title: 'Lock-Free Ring Buffers in Rust',
  category_id: 1,
  excerpt: 'Designing single-producer single-consumer queues with acquire/release ordering.',
  content: '## Memory Ordering\n...',
});

// 5. Fetch & add comments on a post
const comments = await api.getComments(post.id);
const newComment = await api.addComment(post.id, 'Great benchmark breakdown!');

// 6. Submit Contact Us form or Newsletter signup
await api.submitContactMessage({
  name: 'Alex Chen',
  email: 'alex@example.com',
  topic: 'editorial',
  subject: 'Article Pitch',
  message: 'Proposal details...',
});
await api.subscribeNewsletter('alex@example.com');
```

---

### 4. Sending Direct HTTP Requests to the API (`curl` Examples)

You can test or integrate directly against your self-developed API using `curl` (or Postman / Swagger / HTTPie).

#### Step 1: Obtain a JWT Access Token

```bash
curl -X POST http://127.0.0.1:8000/api/v1/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "elena_v",
    "password": "your-password"
  }'
```

Response:

```json
{
  "access": "<JWT_ACCESS_TOKEN>",
  "refresh": "<JWT_REFRESH_TOKEN>"
}
```

#### Step 2: Register a New User

```bash
curl -X POST http://127.0.0.1:8000/api/v1/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "jdoe",
    "email": "jdoe@example.com",
    "first_name": "Jane",
    "last_name": "Doe",
    "password": "StrongPassword123!"
  }'
```

#### Step 3: Fetch & Update Authenticated User Profile

```bash
# Get current user profile
curl -X GET http://127.0.0.1:8000/api/v1/auth/user/ \
  -H "Authorization: Bearer <JWT_ACCESS_TOKEN>"

# Update profile bio or name
curl -X PATCH http://127.0.0.1:8000/api/v1/auth/user/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_ACCESS_TOKEN>" \
  -d '{
    "bio": "Systems engineer focused on storage engines."
  }'
```

#### Step 4: List, Filter, Read, and Create Posts

```bash
# List paginated posts with optional filters
curl -X GET "http://127.0.0.1:8000/blog/api/v1/posts/?page=1&page_size=12&ordering=-created_at"

# Retrieve a single post by ID or slug
curl -X GET http://127.0.0.1:8000/blog/api/v1/posts/41/

# Create a new post (authenticated)
curl -X POST http://127.0.0.1:8000/blog/api/v1/posts/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_ACCESS_TOKEN>" \
  -d '{
    "title": "Zero-Copy Networking with io_uring",
    "category_id": 1,
    "excerpt": "Reducing syscall overhead in high-throughput TCP proxies.",
    "content": "## Submission Queues\nDetailed walkthrough..."
  }'
```

#### Step 5: Comments, Categories, Contact, and Newsletter

```bash
# Fetch comments for post ID 1
curl -X GET http://127.0.0.1:8000/blog/api/v1/posts/1/comments/

# Add a comment
curl -X POST http://127.0.0.1:8000/blog/api/v1/posts/1/comments/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_ACCESS_TOKEN>" \
  -d '{
    "content": "Helpful latency numbers!"
  }'

# List categories and tags
curl -X GET http://127.0.0.1:8000/blog/api/v1/categories/
curl -X GET http://127.0.0.1:8000/blog/api/v1/tags/

# Submit Contact Us form
curl -X POST http://127.0.0.1:8000/api/v1/contact/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alex Chen",
    "email": "alex@example.com",
    "topic": "editorial",
    "subject": "Guest Post Inquiry",
    "message": "I would like to pitch a systems post-mortem."
  }'

# Subscribe to newsletter
curl -X POST http://127.0.0.1:8000/api/v1/newsletter/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alex@example.com"
  }'
```

---

### 5. Error Handling & Troubleshooting

- **Standard DRF Error Shape**: The frontend expects error responses to include a `detail` key (e.g. `{"detail": "Authentication credentials were not provided."}`). If `detail` is missing, `liveFetch` falls back to `DRF Error: <HTTP_STATUS>`.
- **Trailing Slashes**: Django / DRF URLs include trailing slashes (`/`). All live endpoints in `src/services/apiClient.ts` include trailing slashes to avoid `301` redirect issues on `POST`/`PATCH` requests.
- **CORS Issues**: Make sure your frontend origin (e.g. `http://localhost:3000`) is listed in `CORS_ALLOWED_ORIGINS` and `"authorization"` and `"content-type"` are included in `CORS_ALLOW_HEADERS`.
- **Token Expiry (`401 Unauthorized`)**: `liveFetch` sends `drf_auth_tokens_v1.access` directly; if your access token expires, obtain a new token via `POST /api/v1/auth/token/` (or sign out and sign back in via the UI).

---

## Project Directory Structure

```
├── index.html                   # HTML entry point with Space Grotesk fonts
├── metadata.json                # AI Studio application metadata
├── package.json                 # Dependencies and npm scripts
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite configuration with Tailwind CSS v4
└── src/
    ├── main.tsx                 # React DOM root entry
    ├── App.tsx                  # Main router and top-level application coordinator
    ├── index.css                # Global Tailwind CSS imports & dark mode rules
    ├── types/
    │   └── api.ts               # Complete TypeScript models (Post, User, Category, Comment, DRF Response)
    ├── services/
    │   ├── apiClient.ts         # DRF API client (Live fetch + Mock adapter fallback)
    │   └── mockData.ts          # Sample engineering dispatches and contributors
    ├── context/
    │   ├── AuthContext.tsx      # User authentication, JWT tokens, and login/logout state
    │   └── ThemeContext.tsx     # Light/Dark mode state with localStorage persistence
    └── components/
        ├── Navbar.tsx           # Sticky navigation with Space Grotesk brand, search, & auth buttons
        ├── HomePage.tsx         # Marquee hero, Trending scroll, Topics scroll, & The Feed scroll
        ├── PostsListPage.tsx    # Posts Catalog (PLP) with category tabs, search, and DRF pagination
        ├── ArticleCard.tsx      # Standardized post card component with clickable author byline
        ├── ArticleDetailView.tsx # Post Reader (PDP) with reading progress, markdown, comments, & related posts
        ├── AuthorProfilePage.tsx # Author Profile with avatar, bio, metrics, & authored posts grid
        ├── CommentsThread.tsx   # Single-level comments list and comment composer
        ├── Pagination.tsx       # Django DRF page selector & page size controller
        ├── AboutView.tsx            # "About Us" editorial desk & contributors view
        ├── ContactView.tsx          # "Contact Us" inquiry and article pitch form
        ├── PrivacyPolicyView.tsx    # Privacy Policy page
        ├── CopyrightPolicyView.tsx  # Copyright Policy page
        ├── LoginPage.tsx            # Email-based sign-in page
        ├── SignupPage.tsx           # Account registration page
        ├── ProfilePage.tsx          # Authenticated user profile editor
        ├── ErrorPage.tsx            # 404 / API connection error view
        ├── SearchModal.tsx          # Instant search dialog with hotkeys and live filtering
        └── Footer.tsx               # Editorial footer with newsletter subscription and links
```

---

## Available Scripts

In the project root:

| Command | Action |
| :--- | :--- |
| `npm run dev` | Runs the Vite dev server at `http://localhost:3000` |
| `npm run build` | Compiles TypeScript and creates optimized production assets in `dist/` |
| `npm run preview` | Locally previews the production build |
| `npm run lint` | Runs `tsc --noEmit` to validate all TypeScript types |
| `npm run clean` | Cleans up the `dist` directory |
