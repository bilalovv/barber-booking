# Barber Booking

Online appointment booking for a barbershop: clients pick a barber, a service and a free time slot in a few taps, and barbers manage their services, working hours and bookings from a private dashboard.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle_ORM-4169E1?logo=postgresql&logoColor=white)

![Home page](docs/screenshots/home.png)

## Features

- **4-step booking flow**: barber, service, date and time, confirmation
- **Real availability**: free slots are calculated from the barber's schedule, service duration and existing bookings
- **My appointments**: clients look up their bookings by name and phone number
- **Barber dashboard**: today's stats, upcoming appointments, status updates (complete, cancel)
- **Service management**: create and edit services with price and duration
- **Weekly schedule editor** with working hours per day
- **Profile editor**: name, bio and photo
- Session auth with Passport and scrypt-hashed passwords; password hashes are never sent to the client
- Dark, mobile-first UI with Framer Motion animations; interface language is Russian

| Booking flow | Mobile |
|---|---|
| ![Booking](docs/screenshots/booking.png) | <img src="docs/screenshots/mobile.png" width="280"> |

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, wouter, Framer Motion |
| Backend | Node.js, Express, Passport (local strategy), express-session |
| Database | PostgreSQL, Drizzle ORM, drizzle-zod |
| Shared | Typed API contract with Zod in `shared/` |

## Getting started

Requirements: Node.js 20+ and PostgreSQL.

```bash
git clone https://github.com/bilalovv/barber-booking.git
cd barber-booking
npm install
cp .env.example .env
npm run db:push
npm run dev
```

The app runs on `http://localhost:5000`.

On the first start the database is seeded with a demo barber and services. Sign in at `/login` with the username `barber` and the password from `DEMO_BARBER_PASSWORD`; if that variable is empty, a random password is generated and printed to the server log.

### Environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Secret used to sign session cookies |
| `DEMO_BARBER_PASSWORD` | Optional password for the seeded demo barber |
| `PORT` | HTTP port, `5000` by default |

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the API and Vite dev server |
| `npm run build` | Build the client and bundle the server into `dist/` |
| `npm start` | Run the production build |
| `npm run check` | Type-check the project |
| `npm run db:push` | Sync the Drizzle schema to the database |

## Project structure

```
client/   React app (pages, hooks, UI components)
server/   Express API, auth, storage layer
shared/   Database schema and typed API routes
script/   Production build script
```

## License

[MIT](LICENSE)
