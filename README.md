# Counting Stars — Clash of Clans Clan Website

A full-stack website for **Counting Stars** (`#29QCLVURL`), a Clash of Clans clan. The website combines live clan data from the Clash of Clans API with recruitment, announcements, statistics, and an admin dashboard.

## Live Website

- **Frontend:** https://countingstars.onrender.com
- **Backend API:** https://counting-stars-ge5i.onrender.com
- **Clan tag:** `#29QCLVURL`

> The website depends on the availability of the hosted backend, the Clash of Clans API, and the configured API proxy. Initial requests can take longer while the hosting service starts or external API requests complete.

## Screenshots

| Home | War centre |
| --- | --- |
| ![Home page with a floating 3D village](docs/screenshots/home.png) | ![Battle ready panel with a 3D war camp](docs/screenshots/battle.png) |

| Members | Wars |
| --- | --- |
| ![Clan members page with the top three on a podium](docs/screenshots/members.png) | ![Current war against another clan](docs/screenshots/wars.png) |

| Join | Mobile |
| --- | --- |
| ![Clan requirements and application form](docs/screenshots/join.png) | <img src="docs/screenshots/mobile.png" alt="Home page on a phone" width="260"> |

## Features

- **Live clan information** retrieved from the Clash of Clans API
- **Clan members and statistics** pages
- **War information and war history**
- **Recruitment form** for prospective clan members
- **Announcements** displayed on the website
- **Admin dashboard** for managing site content and clan-related settings
- **Admin authentication** using JSON Web Tokens (JWT)
- **Recruitment application management**
- **Clan settings**, including minimum Town Hall level, ranked league, and donation requirements
- **Responsive interface** built with Vue 3 and Tailwind CSS

## Tech Stack

### Frontend

- Vue 3 and Vite
- Vue Router
- Pinia
- Axios
- Tailwind CSS
- lucide-vue-next icons

### Backend

- Python and Flask
- Flask-CORS
- Flask-JWT-Extended
- Flask-SQLAlchemy / SQLAlchemy
- PostgreSQL in the hosted deployment (configured through `DATABASE_URL`)
- Gunicorn for production serving
- Clash of Clans API for live game data
- Squid HTTP proxy when a stable outbound IP is required for API access

### Hosting

- Frontend: Render
- Backend: Render
- Outbound Clash API proxy: Oracle Cloud VM running Squid

## Repository Structure

```text
counting-stars/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── services/
│       └── clash_api.py
├── src/
│   ├── services/
│   │   └── api.js
│   ├── views/
│   ├── App.vue
│   └── main.js
├── public/
├── package.json
├── vite.config.js
└── README.md
```

*This is a high-level guide to the main files; exact folders may vary as the project evolves.*

## Prerequisites

Install:

- Node.js (use a current LTS version compatible with Vite)
- npm
- Python (use a version compatible with the packages in `backend/requirements.txt`)
- Access to a Clash of Clans API token from the [official developer portal](https://developer.clashofclans.com/)
- A database supported by the backend configuration

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/adi-21-4/counting-stars.git
cd counting-stars
```

### 2. Set up the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS/Linux:**

```bash
source .venv/bin/activate
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

Create a local `backend/.env` file and configure the variables required by the backend. For example:

```dotenv
CLASH_API_TOKEN=YOUR_CLASH_API_TOKEN
JWT_SECRET_KEY=REPLACE_WITH_A_LONG_RANDOM_SECRET
DATABASE_URL=YOUR_DATABASE_CONNECTION_STRING
CLASH_PROXY_URL=YOUR_PROXY_URL_IF_REQUIRED
```

Use values appropriate for your local environment. `CLASH_PROXY_URL` is only required when using the proxy; otherwise follow the backend's configured direct-access behavior. Ensure your Clash API token allows requests from the IP address that actually makes the outbound request.

Start the Flask development server from the `backend` directory:

```bash
flask --app app run --debug
```

The backend should be available at `http://127.0.0.1:5000` unless configured otherwise.

### 3. Set up the frontend

Open a second terminal in the repository root:

```bash
npm install
npm run dev
```

Vite prints the local development URL, usually `http://localhost:5173`.

The frontend's API client is configured in `src/services/api.js`. For local development, ensure its API base URL points to the local Flask backend (`http://127.0.0.1:5000/api`). The production frontend uses the deployed backend URL.

### 4. Build the frontend

To verify that the production frontend build succeeds:

```bash
npm run build
```

## Deployment on Render

The current deployment uses separate frontend and backend services.

### Backend service

- **Root directory:** `backend`
- **Build command:** `pip install -r requirements.txt`
- **Start command:** `gunicorn app:app`

Configure the required environment variables in Render's Environment settings, including `CLASH_API_TOKEN`, `JWT_SECRET_KEY`, and `DATABASE_URL`, plus `CLASH_PROXY_URL` when a proxy is being used. Configure the clan tag (`#29QCLVURL`) wherever the backend defines its clan configuration. Keep all secret values out of source control.

Render has no single fixed outbound IP on the free plan. To use the free [RoyaleAPI proxy](https://docs.royaleapi.com/proxy.html), set `CLASH_API_BASE_URL` to `https://cocproxy.royaleapi.dev/v1`, create a Clash API key that allows the IP address listed in those docs, and leave `CLASH_PROXY_URL` unset.

### Keeping the backend awake

Render puts a free web service to sleep after 15 minutes without a request, and the next visitor then waits about a minute. Two things stop that:

- **The backend calls itself.** `backend/services/keep_alive.py` requests `/api/health` on the service's own public address every 5 minutes. On Render this needs no setup, because Render sets `RENDER_EXTERNAL_URL`. On another host, set `KEEP_ALIVE_URL` to the full health check address. `KEEP_ALIVE_INTERVAL` changes the number of seconds between calls, and `0` turns the calls off. Nothing runs locally, where neither address is set.
- **GitHub calls it from outside.** `.github/workflows/keep-alive.yml` requests the same address every 10 minutes, which wakes the service if it does fall asleep. GitHub can run scheduled workflows late, and turns them off after 60 days without a commit, so this is only a backup.

A service that never sleeps uses about 744 of the 750 free instance hours Render gives each month, so a second free web service on the same account would run out. The health check does not touch the database, so it does not keep the database awake.

### Frontend service

- **Root directory:** repository root
- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`

After changing the frontend API base URL or backend configuration, verify that the frontend points to the intended backend service.

## Security Notes

- **Never commit API tokens, proxy credentials, JWT secrets, database credentials, or private key files.** Keep them in local environment files or the hosting provider's secret environment settings.
- Ensure `.env` files and private key files are ignored by Git.
- If a token or credential has been exposed, revoke or rotate it and update the relevant deployment environment variable.
- Configure the Clash API token's allowed IP address to match the public egress IP used for API calls.
- Do not expose admin credentials or private deployment configuration in frontend code.

## Troubleshooting

- **Clan endpoint returns an error:** check the backend logs, Clash API token, configured clan tag, proxy configuration, and the token's allowed IP address.
- **Frontend cannot contact the backend:** confirm the API base URL in `src/services/api.js`, check the backend service status, and inspect the browser's Network tab.
- **Local database errors:** confirm that `DATABASE_URL` points to an available database and that its schema/migrations are up to date.
- **Slow initial page load:** inspect API timings in the browser's Network tab and compare them with the backend and proxy logs.

## Contributing

1. Create a branch for your change.
2. Make the change and test it locally.
3. Run `npm run build` for frontend changes.
4. Keep secrets and environment-specific settings out of commits.
5. Submit a pull request or push your changes according to the repository workflow.
