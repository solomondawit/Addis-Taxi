# 🚀 Quick Reference — Addis Taxi

## Start Everything (Windows)

**Double-click**: `start-all.bat`

Or manually in 4 terminals:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd passenger-app && npm run dev

# Terminal 3
cd driver-app && npm run dev

# Terminal 4
cd admin-panel && npm run dev
```

---

## URLs

| App | URL | Port |
|-----|-----|------|
| Backend API | http://localhost:5000 | 5000 |
| Passenger App | http://localhost:5173 | 5173 |
| Driver App | http://localhost:5174 | 5174 |
| Admin Panel | http://localhost:5175 | 5175 |

---

## Default Logins

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@addistax.com | admin123 |
| Passenger | abebe@example.com | password123 |
| Driver | driver@example.com | password123 |

---

## Seed Database

```bash
cd backend
node src/seed.js
```

---

## Fare Formula

```
fare = 30 ETB + (distance_km × 25 ETB/km)
```

Configurable in Admin Panel → Settings

---

## Key Commands

```bash
# Install all dependencies
npm run install-all

# Seed database
npm run seed

# Start backend only
npm run dev:backend

# Start passenger app only
npm run dev:passenger

# Start driver app only
npm run dev:driver

# Start admin panel only
npm run dev:admin

# Build all frontends
npm run build:all
```

---

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/addis_taxi
JWT_SECRET=your_secret_here
BASE_FARE=30
PER_KM_RATE=25
```

### Passenger App (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_MAPBOX_TOKEN=pk.your_token_here
```

### Driver App (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_MAPBOX_TOKEN=pk.your_token_here
```

### Admin Panel (.env)
```
VITE_API_URL=http://localhost:5000/api
```

---

## API Endpoints (Quick List)

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Passenger
- `POST /api/rides/estimate`
- `POST /api/rides/request`
- `GET /api/rides/:id/status`
- `POST /api/rides/:id/rate`
- `POST /api/rides/:id/cancel`

### Driver
- `PUT /api/driver/toggle-availability`
- `PUT /api/driver/rides/:id/accept`
- `PUT /api/driver/rides/:id/status`
- `PUT /api/driver/location`
- `GET /api/driver/earnings`

### Meter
- `POST /api/meter/start`
- `POST /api/meter/update`
- `POST /api/meter/stop`

### Admin
- `GET /api/admin/users`
- `GET /api/admin/rides`
- `GET /api/admin/stats`
- `PUT /api/admin/settings`

---

## Socket.io Events

| Event | Direction | When |
|-------|-----------|------|
| `new_ride_request` | Server → Driver | Passenger requests |
| `ride_accepted` | Server → Passenger | Driver accepts |
| `driver_moved` | Server → Passenger | GPS update |
| `meter_update` | Server → Passenger | Every 3s during trip |
| `meter_stopped` | Server → Passenger | Trip completes |

---

## Database Collections

1. **users** — passengers, drivers, admins
2. **rides** — all ride records
3. **payments** — transaction logs
4. **settings** — platform config

---

## Troubleshooting

### "Cannot connect to MongoDB"
```bash
mongod
```

### "Map not loading"
Get Mapbox token: https://account.mapbox.com

### "Port already in use"
Kill process or change port in vite.config.js

### "Driver not receiving requests"
1. Driver must click "Go Online"
2. Check backend is running
3. Check browser console for socket errors

---

## File Structure

```
addis-taxi/
├── backend/
│   ├── src/
│   │   ├── models/        (User, Ride, Payment, Settings)
│   │   ├── routes/        (auth, rides, driver, meter, admin, payment)
│   │   ├── middleware/    (auth)
│   │   ├── socket/        (socketHandler)
│   │   ├── utils/         (haversine, jwt)
│   │   ├── server.js
│   │   └── seed.js
│   ├── .env
│   └── package.json
│
├── passenger-app/
│   ├── src/
│   │   ├── components/    (Map, MeterDisplay)
│   │   ├── pages/         (Home, Ride, History, Profile, Login, Register)
│   │   ├── store/         (authStore, rideStore)
│   │   ├── lib/           (api, socket)
│   │   └── App.jsx
│   ├── .env
│   └── package.json
│
├── driver-app/
│   ├── src/
│   │   ├── pages/         (Dashboard, ActiveRide, Earnings, Login, Register)
│   │   ├── store/         (authStore, driverStore)
│   │   ├── lib/           (api, socket)
│   │   └── App.jsx
│   ├── .env
│   └── package.json
│
├── admin-panel/
│   ├── src/
│   │   ├── components/    (Sidebar)
│   │   ├── pages/         (Dashboard, Users, Rides, Transactions, Settings, Login)
│   │   ├── lib/           (api)
│   │   └── App.jsx
│   ├── .env
│   └── package.json
│
├── README.md
├── START.md
├── ARCHITECTURE.md
├── TESTING.md
├── PROJECT_SUMMARY.md
├── QUICK_REFERENCE.md
├── start-all.bat
└── package.json
```

---

## Testing Flow

1. **Start MongoDB**: `mongod`
2. **Seed database**: `node backend/src/seed.js`
3. **Start all apps**: Double-click `start-all.bat`
4. **Login as driver** (port 5174) → Go Online
5. **Login as passenger** (port 5173) → Request ride
6. **Driver accepts** → Navigate → Start Trip → Meter runs → Complete
7. **Passenger rates** → View receipt
8. **Login as admin** (port 5175) → View dashboard

---

## Production Deployment

### Backend
- Deploy to Railway/Render
- Set env vars
- Use MongoDB Atlas

### Frontends
- Build: `npm run build`
- Deploy `dist/` to Vercel/Netlify
- Update API URLs

---

## Support

- **Documentation**: See README.md, START.md, ARCHITECTURE.md
- **Testing Guide**: See TESTING.md
- **Project Summary**: See PROJECT_SUMMARY.md

---

**Built for Addis Ababa 🇪🇹 | Ready to Scale 🚀**