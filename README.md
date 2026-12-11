# Capstone: full-stack portfolio

Web Programming K0126_002. My portfolio as a full-stack app: a React frontend that gets its projects from my own Express API and sends contact messages to it.

![Home page](screenshots/home.png)

## Features

- Four pages with React Router: Home, About, Projects, Contact, plus a detail page for each project and a 404 page
- Projects come from the API; filtering by technology is done by the server and kept in the address
- Contact form with validation in the browser and again on the server; messages are saved in a JSON file
- Loading, error and "server is waking up" states, and a Try again button
- CORS limited to the frontend's address, a 10 kB body limit and a rate limit on the contact form
- Works on a phone

| Projects | Contact | Phone |
|---|---|---|
| ![Projects page](screenshots/projects.png) | ![Contact page](screenshots/contact.png) | <img src="screenshots/mobile.png" alt="Projects page on a phone" width="220"> |

## API

| Method | Path | Result |
|---|---|---|
| GET | `/api/health` | `{ "status": "ok" }` |
| GET | `/api/projects` (`?tech=Python`) | `{ "data": [...], "total": 3 }` |
| GET | `/api/projects/:id` | one project, or 404 |
| GET | `/api/stats` | numbers for the home page |
| POST | `/api/contact` | 201, or 400 with a message per field, or 429 |

The API never sends the stored messages back out.

## Run it on your computer

Needs Node.js 20 or newer. Use two terminals.

```
cd server
npm install
npm start          # http://localhost:3000
```

```
cd client
npm install
npm run dev        # http://localhost:5173
```

Tests for the API: `cd server && npm test`

## Deploy

**Backend on Render** (the included `render.yaml` describes it): New > Blueprint > choose this repository. Set `ALLOWED_ORIGIN` to the address of the deployed frontend, for example `https://my-portfolio.vercel.app`.

**Frontend on Vercel:** import this repository, set the root directory to `client`, and add the environment variable `VITE_API_URL` with the Render address.

Free hosting sleeps when unused, so the first request after a pause can take up to a minute. The free disk is also temporary: saved messages are cleared when the server restarts.
