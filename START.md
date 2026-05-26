# 🚀 START HERE — Addis Taxi

## Step 1: Start MongoDB

Open a terminal and run:
```bash
mongod
```

Leave this running. If you get an error, install MongoDB from https://www.mongodb.com/try/download/community

---

## Step 2: Seed the Database

Open a **new terminal**:
```bash
cd backend
node src/seed.js
```

You should see:
```
✅ Connected to MongoDB
✅ Admin created  →  admin@addistax.com / admin123
✅ Sample passenger  →  abebe@example.com / password123
✅ Sample driver  →  driver@example.com / password123
✅ Fare settings seeded  →  Base: 30 ETB, Per-km: 25 ETB
🎉 Seed complete!
```

---

## Step 3: Get Mapbox Token (FREE)

1. Go to https://account.mapbox.com/access-tokens/
2. Sign up (free)
3. Copy your **Default public token** (starts with `pk.`)
4. Open `passenger-app/.env` and replace the placeholder:
   ```
   VITE_MAPBOX_TOKEN=pk.eyJ1Ijoi...YOUR_ACTUAL_TOKEN
   ```
5. Do the same in `driver-app/.env`

---

## Step 4: Start All 4 Apps

Open **4 separate terminals**:

### Terminal 1 — Backend
```bash
cd backend
npm run dev
```
✅ Should show: `🚀 Server running on port 5000`

### Terminal 2 — Passenger App
```bash
cd passenger-app
npm run dev
```
✅ Opens at http://localhost:5173

### Terminal 3 — Driver App
```bash
cd driver-app
npm run dev
```
✅ Opens at http://localhost:5174

### Terminal 4 — Admin Panel
```bash
cd admin-panel
npm run dev
```
✅ Opens at http://localhost:5175

---

## Step 5: Test the Full Flow

### 1. Login as Driver (Terminal 3 / Port 5174)
- Email: `driver@example.com`
- Password: `password123`
- Click **"Go Online"** (allow location access)
- Leave this window open

### 2. Login as Passenger (Terminal 2 / Port 5173)
- Email: `abebe@example.com`
- Password: `password123`
- Set pickup and dropoff (click map or type)
- Click **"Get Estimate"**
- Click **"Request Ride"**

### 3. Back to Driver Window
- You'll see a **popup notification** with the ride request
- Click **"Accept"**

### 4. Driver Actions
- Click **"I Arrived at Pickup"**
- Click **"Start Trip"** → **Meter activates** 🟢
- Walk around (or simulate GPS movement)
- Watch the fare counter increment in real-time
- Click **"Complete Trip"**

### 5. Back to Passenger Window
- See the **final fare**
- Rate the driver (1-5 stars)
- Done! 🎉

### 6. Login as Admin (Port 5175)
- Email: `admin@addistax.com`
- Password: `admin123`
- View dashboard stats
- See all users, rides, transactions
- Change fare settings (Settings page)

---

## 🔥 Key Features to Test

✅ **Real-time meter** — fare updates every ~3 seconds as driver moves  
✅ **Live driver tracking** — passenger sees driver location on map  
✅ **Socket.io notifications** — instant ride updates  
✅ **Rating system** — passenger rates driver after trip  
✅ **Admin controls** — verify drivers, suspend users, adjust fares  
✅ **Payment methods** — cash or Telebirr (mock)  
✅ **Ride history** — view past trips with receipts  

---

## 🐛 Troubleshooting

### "Cannot connect to MongoDB"
- Make sure `mongod` is running in a separate terminal
- Or install MongoDB: https://www.mongodb.com/try/download/community

### "Map not loading"
- You need a real Mapbox token in `.env` files
- Get one free at https://account.mapbox.com

### "Port already in use"
- Backend uses 5000, passenger 5173, driver 5174, admin 5175
- Kill any process using those ports or change in vite.config.js

### "Driver not receiving ride requests"
- Make sure driver clicked "Go Online"
- Check browser console for socket connection errors
- Backend must be running on port 5000

---

## 📱 Production Deployment

### Backend
- Deploy to Railway, Render, or AWS
- Set environment variables (JWT_SECRET, MONGODB_URI)
- Update CORS origins

### Frontend Apps
- Build: `npm run build`
- Deploy `dist/` folder to Vercel, Netlify, or Cloudflare Pages
- Update API URLs in `.env` files

### Database
- Use MongoDB Atlas (free tier)
- Update MONGODB_URI in backend `.env`

---

## 🎯 Next Steps

- [ ] Add real Telebirr payment integration
- [ ] Implement push notifications (Firebase)
- [ ] Add trip cancellation fees
- [ ] Driver earnings withdrawal system
- [ ] Multi-language support (Amharic, Oromo)
- [ ] Surge pricing during peak hours
- [ ] Driver background checks workflow
- [ ] In-app chat between driver and passenger
- [ ] Trip sharing (split fare)
- [ ] Scheduled rides

---

**Built with ❤️ for Addis Ababa**
