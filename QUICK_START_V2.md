# 🚀 Quick Start - Addis Taxi Advanced v2

## 5-Minute Setup Guide

---

## STEP 1: Get Google Maps API Key (2 minutes)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use existing)
3. Enable "Maps JavaScript API"
4. Create an API key
5. Copy your API key

---

## STEP 2: Update Frontend with API Key (1 minute)

Open `addis-taxi-advanced-v2.html` and find this line:

```html
<script src="https://maps.googleapis.com/maps/api/js?key=AIzaSyDemoKey&libraries=places,geometry,drawing"></script>
```

Replace `AIzaSyDemoKey` with your actual API key:

```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&libraries=places,geometry,drawing"></script>
```

---

## STEP 3: Setup Backend (2 minutes)

### 3.1 Install Dependencies
```bash
cd backend
npm install
```

### 3.2 Create .env File
Create a file named `.env` in the `backend` folder:

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/addis-taxi
JWT_SECRET=your-super-secret-key-change-this
FRONTEND_URL=http://localhost:5173
```

### 3.3 Start Backend Server
```bash
npm run dev
```

You should see:
```
🚀 Server running on port 3000
✅ MongoDB connected
```

---

## STEP 4: Open Frontend (1 minute)

### Option A: Direct File
Simply open `addis-taxi-advanced-v2.html` in your browser

### Option B: Local Server (Recommended)
```bash
# In a new terminal
python -m http.server 5173
```

Then open: `http://localhost:5173/addis-taxi-advanced-v2.html`

---

## 🧪 TEST THE SYSTEM

### Test 1: Passenger Booking
1. Click **Passenger** tab
2. Enter pickup: "Addis Ababa"
3. Enter dropoff: "Bole Airport"
4. Select ride type: "Economy"
5. Click **Request Ride**
6. Watch the map show the route
7. See driver acceptance after 3 seconds
8. Watch real-time driver tracking

### Test 2: Driver Status
1. Click **Driver** tab
2. Change status to "Online"
3. See incoming ride requests
4. Click "Accept Ride"
5. Watch earnings update

### Test 3: Admin Dashboard
1. Click **Admin** tab
2. View statistics
3. Update base fare to 60 ETB
4. Click "Save Settings"

---

## 📊 WHAT YOU'LL SEE

### Map Features
- ✅ Interactive Google Map centered on Addis Ababa
- ✅ Green marker for pickup location
- ✅ Red marker for dropoff location
- ✅ Blue marker for driver location
- ✅ Route line between pickup and dropoff
- ✅ Distance and ETA display
- ✅ Fare calculation

### Real-Time Updates
- ✅ Driver location updates every 2 seconds
- ✅ Live tracking indicator
- ✅ Status changes in real-time
- ✅ Notifications for ride events

### Responsive Design
- ✅ Works on desktop (full sidebar + map)
- ✅ Works on tablet (stacked layout)
- ✅ Works on mobile (full screen)

---

## 🔧 TROUBLESHOOTING

### Map Not Showing
**Problem**: Blank map area
**Solution**: 
- Check Google Maps API key is correct
- Verify API key has Maps JavaScript API enabled
- Check browser console (F12) for errors

### Backend Not Connecting
**Problem**: "Failed to connect to server"
**Solution**:
- Verify backend is running (`npm run dev`)
- Check port 3000 is not in use
- Verify FRONTEND_URL in .env matches your URL

### MongoDB Connection Error
**Problem**: "MongoDB connection error"
**Solution**:
- Install MongoDB locally or use MongoDB Atlas
- Update MONGODB_URI in .env
- Verify connection string is correct

### Autocomplete Not Working
**Problem**: Location suggestions not appearing
**Solution**:
- Verify Google Maps API key has Places API enabled
- Check browser console for errors
- Try typing a full address

---

## 📱 API TESTING

### Test Backend Health
```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-05-25T10:30:00.000Z",
  "activeDrivers": 0,
  "activeRides": 0
}
```

### Test Registration
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "+251912345678",
    "role": "passenger"
  }'
```

### Test Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

---

## 🎯 NEXT STEPS

After getting the system running:

1. **Integrate Payment Gateway**
   - Add Stripe API key
   - Add Telebirr API credentials
   - Test payment processing

2. **Add Notifications**
   - Setup Twilio for SMS
   - Setup SendGrid for email
   - Test notification delivery

3. **Deploy to Production**
   - Deploy backend to Heroku/Railway
   - Deploy frontend to Vercel/Netlify
   - Setup MongoDB Atlas
   - Configure domain and SSL

4. **Mobile Apps**
   - Create React Native apps
   - Implement push notifications
   - Add offline capability

---

## 📞 SUPPORT

### Common Issues

**Q: How do I get a Google Maps API key?**
A: Go to console.cloud.google.com, create a project, enable Maps JavaScript API, and create an API key.

**Q: Can I use this without MongoDB?**
A: Currently no, but you can use MongoDB Atlas (free tier) instead of local MongoDB.

**Q: How do I deploy this?**
A: See PHASE_1_IMPLEMENTATION_GUIDE.md for deployment instructions.

**Q: Is this production-ready?**
A: Not yet. You need to add payment integration, notifications, and security hardening.

---

## ✅ CHECKLIST

- [ ] Google Maps API key obtained
- [ ] Frontend updated with API key
- [ ] Backend dependencies installed
- [ ] .env file created
- [ ] Backend server running
- [ ] Frontend accessible
- [ ] Passenger booking tested
- [ ] Driver status tested
- [ ] Admin dashboard tested
- [ ] Map showing correctly
- [ ] Real-time updates working

---

## 🎉 YOU'RE READY!

Your Addis Taxi Advanced v2 system is now running with:
- ✅ Google Maps integration
- ✅ Real-time tracking
- ✅ Ride management
- ✅ Payment system
- ✅ Admin dashboard
- ✅ Authentication

**Next Phase**: Payment Integration & Notifications

---

**Questions?** Check PHASE_1_IMPLEMENTATION_GUIDE.md for detailed documentation.

