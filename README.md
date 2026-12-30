# ClassLink: frontend

ClassLink helps Sri Lankan tuition institutes run their classes, fees, attendance and results in one place. Each institute has its own web address, such as `sipwin.classlink.thirannikesh.me`, with its own logo and name.

This repository is the website, built with React, in English and Sinhala. The API is in [classlink-backend](https://github.com/thiranikesh/classlink-backend).

**Live demo:** https://demo.classlink.thirannikesh.me/login (the usernames are in the [backend README](https://github.com/thiranikesh/classlink-backend#demo-institute))

## Who uses it

| Role | What they do |
|---|---|
| Platform admin | Approves and suspends institutes |
| Owner | Sets up the institute and its staff, and sees everything, including the log of important changes |
| Office | Registers students, runs the door, collects fees and prints receipts |
| Teacher | Shares files, enters marks, writes online tests, follows progress and answers parents |
| Student | Sees the timetable, results and fees, takes online tests and asks the AI about a subject |
| Parent | Sees each child's timetable, results and fees, and writes to teachers |

## Technology

React 19, Vite 8, JavaScript, Tailwind CSS 4, shadcn/ui, TanStack Query, Axios, React Router, Formik with Yup, react-i18next and Vitest.

## Run it on your computer

You need **Node.js 24** (24.15 or later), and the [backend](https://github.com/thiranikesh/classlink-backend) running on port 8080.

```bash
npm install
npm run dev
```

| Address | Opens |
|---|---|
| `http://localhost:5173` | Main page, where institutes apply |
| `http://localhost:5173/platform/login` | Platform admin |
| `http://demo.localhost:5173/login` | The demo institute, if it is turned on in the backend |
| `http://<code>.localhost:5173/login` | Any other institute, after approval |

Keep port 5173, because the backend only accepts requests from there. No settings are needed for development. For production, see `.env.example`.

## Commands

| Command | Does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm test` | Runs all tests once |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds the website into `dist` |
| `npm run preview` | Shows the built website |

## How it is organised

```mermaid
flowchart LR
    P[Page] --> H[Hook<br/>TanStack Query]
    H --> A[API file]
    A --> X[Shared Axios client]
    X -->|/api/v1| B[Backend]
    P --> C[Components<br/>props only]
```

| Folder in `src` | Holds |
|---|---|
| `pages` | One component for each page, in a folder for each role |
| `components` | Reusable parts, which never call the API |
| `hooks`, `api` | Loading and saving data |
| `validation` | Form rules |
| `locales` | All texts, in English and Sinhala |
| `routes` | Addresses, menus and which role may open them |
| `lib` | Dates, money, addresses and error texts |
| `test` | Tests |

Some rules to know before changing the code:

- **The institute comes from the address.** `src/lib/address.js` reads `sipwin` from `sipwin.localhost`. Page and API share a host, so each institute has its own login.
- **The login token stays in memory,** never in localStorage. When it expires, the Axios client renews it once and repeats the request.
- **Every text needs both languages.** A test fails if one is missing.
- **Money is shown as** `Rs. 2,000.00`.

## Deployment

The [`deploy`](deploy) folder holds what the live server uses:

| File | Purpose |
|---|---|
| `nginx/classlink.conf` | Serves the website and passes `/api` to the backend, for every institute's address |
| `server/classlink.service` | Runs the backend as a service |
| `server/classlink-setup` | Asks for the passwords, creates the database and starts the backend |
| `server/classlink-certificate` | Gets the HTTPS certificate and turns the website on |

Build the website with your own main address:

```bash
VITE_MAIN_HOST=classlink.example.lk npm run build
```

The files contain the address `classlink.thirannikesh.me`. Change it to use another domain, whose DNS needs a record for the main address and a wildcard record for the institutes.
