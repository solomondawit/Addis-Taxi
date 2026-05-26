Here is the complete **Testing Checklist for Addis Taxi**, exactly as you provided, formatted as a clear Markdown document.

---

# ✅ Testing Checklist — Addis Taxi

## Pre-Flight Checks

- [ ] MongoDB is running (`mongod`)
- [ ] Backend seeded (`node src/seed.js`)
- [ ] Mapbox token added to `.env` files
- [ ] All 4 apps running (backend, passenger, driver, admin)

---

## 1. Authentication Tests

### Passenger Registration
- [ ] Register new passenger at http://localhost:5173/register
- [ ] All fields required (name, email, phone, password)
- [ ] Password confirmation must match
- [ ] Email must be unique
- [ ] Auto-login after registration
- [ ] JWT token stored in localStorage

### Driver Registration
- [ ] Register new driver at http://localhost:5174/register
- [ ] Step 1: Personal info (name, email, phone, password)
- [ ] Step 2: Vehicle details (make, model, year, plate, color, type)
- [ ] License number required
- [ ] Driver starts as "Pending Verification"
- [ ] Auto-login after registration

### Login
- [ ] Login as passenger: `abebe@example.com` / `password123`
- [ ] Login as driver: `driver@example.com` / `password123`
- [ ] Login as admin: `admin@addistax.com` / `admin123`
- [ ] Wrong password shows error
- [ ] Invalid email shows error
- [ ] Token persists after page refresh

### Logout
- [ ] Logout clears token
- [ ] Redirects to login page
- [ ] Cannot access protected routes after logout

---

## 2. Passenger Flow Tests

### Home Page
- [ ] Map loads with Addis Ababa center
- [ ] Can click map to set pickup
- [ ] Can click map to set dropoff
- [ ] Can type address in input fields
- [ ] Autocomplete suggestions appear
- [ ] Payment method toggle (cash/telebirr)

### Ride Request
- [ ] Click "Get Estimate" shows fare preview
- [ ] Estimate shows: distance, fare, base rate, per-km rate
- [ ] Click "Request Ride" creates ride
- [ ] Shows "Finding driver..." animation
- [ ] Cannot request if already have active ride

### During Ride
- [ ] Redirects to `/ride/:id` page
- [ ] Shows ride status (requested → accepted → arrived → started → completed)
- [ ] Driver info card appears after acceptance
- [ ] Driver location marker updates on map
- [ ] Can call driver (tel: link)
- [ ] Meter display appears when trip starts
- [ ] Fare counter animates upward in real-time
- [ ] Distance and elapsed time update
- [ ] Can cancel ride before it starts

### After Ride
- [ ] Shows final fare
- [ ] Rating modal appears (1-5 stars)
- [ ] Can add optional comment
- [ ] Can skip rating
- [ ] Receipt shows all trip details
- [ ] Ride appears in history

### History Page
- [ ] Shows all past rides
- [ ] Displays: pickup, dropoff, fare, distance, date, status
- [ ] Shows rating if given
- [ ] Empty state if no rides

### Profile Page
- [ ] Shows user name, email, phone
- [ ] Can navigate to history
- [ ] Can logout

---

## 3. Driver Flow Tests

### Dashboard
- [ ] Shows online/offline toggle
- [ ] Shows earnings summary (today, total)
- [ ] Shows ride count
- [ ] Shows rating
- [ ] Shows vehicle info
- [ ] Shows verification status

### Going Online
- [ ] Click "Go Online" requests location permission
- [ ] Status changes to "You are Online"
- [ ] Button changes to "Go Offline"
- [ ] Location sent to backend
- [ ] Driver joins `drivers_online` socket room

### Receiving Ride Request
- [ ] Popup notification appears when passenger requests
- [ ] Shows passenger name and rating
- [ ] Shows pickup and dropoff addresses
- [ ] Shows estimated distance and fare
- [ ] Shows payment method
- [ ] Can accept or decline
- [ ] Auto-dismisses after 30 seconds

### Accepting Ride
- [ ] Click "Accept" assigns ride to driver
- [ ] Redirects to `/ride/:id` page
- [ ] Shows passenger info
- [ ] Shows pickup and dropoff on map
- [ ] Can call passenger
- [ ] Status shows "Heading to Pickup"

### Trip Progression
- [ ] Click "I Arrived at Pickup" → status: arrived
- [ ] Click "Start Trip" → meter activates
- [ ] Meter shows: fare, distance, elapsed time
- [ ] Green pulsing indicator when meter active
- [ ] GPS watch starts (every 3 seconds)
- [ ] Walk around → fare increases
- [ ] Click "Complete Trip" → meter stops
- [ ] Shows final fare and distance
- [ ] Redirects to dashboard after 3 seconds

### Earnings Page
- [ ] Shows total earnings
- [ ] Shows today's earnings
- [ ] Shows today's ride count
- [ ] Shows total ride count
- [ ] Shows rating

### Going Offline
- [ ] Click "Go Offline" stops receiving requests
- [ ] Cannot accept rides while offline
- [ ] Location tracking stops

---

## 4. Admin Panel Tests

### Dashboard
- [ ] Shows total passengers count
- [ ] Shows total drivers count
- [ ] Shows active drivers count
- [ ] Shows total rides count
- [ ] Shows today's rides count
- [ ] Shows total revenue
- [ ] Charts render (weekly rides, weekly revenue)
- [ ] Platform health stats

### Users Page
- [ ] Shows all users in table
- [ ] Can filter by role (all, passenger, driver, admin)
- [ ] Can search by name, email, phone
- [ ] Shows: name, email, phone, role, status, rating
- [ ] Can verify unverified drivers
- [ ] Can suspend active users
- [ ] Pagination works

### Rides Page
- [ ] Shows all rides in table
- [ ] Can filter by status
- [ ] Shows: passenger, driver, pickup, status, fare, distance, date
- [ ] Click "View" opens detail modal
- [ ] Modal shows full ride info
- [ ] Pagination works

### Transactions Page
- [ ] Shows all payments
- [ ] Shows: transaction ID, passenger, driver, amount, method, status, date
- [ ] Pagination works

### Settings Page
- [ ] Shows current BASE_FARE
- [ ] Shows current PER_KM_RATE
- [ ] Can edit both values
- [ ] Live preview updates as you type
- [ ] Shows fare examples (1km, 3km, 5km)
- [ ] Click "Save Settings" updates database
- [ ] Success message appears
- [ ] New fares apply to future rides

---

## 5. Real-Time Tests

### Socket.io Connection
- [ ] Open browser console → see "Socket connected"
- [ ] Backend logs show connection
- [ ] Disconnect backend → frontend shows error
- [ ] Reconnect backend → auto-reconnects

### Driver Location Updates
- [ ] Passenger sees driver marker on map
- [ ] Marker moves as driver moves
- [ ] Updates every 3-5 seconds
- [ ] Smooth animation (not jumpy)

### Meter Updates
- [ ] Passenger sees fare counter
- [ ] Counter animates upward
- [ ] Updates every ~3 seconds
- [ ] Distance increases
- [ ] Elapsed time ticks up
- [ ] Stops when trip completes

### Ride Status Updates
- [ ] Passenger sees status change instantly
- [ ] Driver sees status change instantly
- [ ] No page refresh needed

### Notifications
- [ ] Driver receives ride request popup
- [ ] Passenger sees "Driver accepted" notification
- [ ] Passenger sees "Driver arrived" notification

---

## 6. Edge Cases & Error Handling

### Network Errors
- [ ] Disconnect internet → shows error message
- [ ] Reconnect → auto-retries
- [ ] Failed API calls show error toast

### GPS Errors
- [ ] Deny location permission → uses Addis center fallback
- [ ] GPS unavailable → shows warning
- [ ] Inaccurate GPS → meter filters noise (< 5m ignored)

### Concurrent Rides
- [ ] Passenger cannot request 2 rides at once
- [ ] Driver cannot accept 2 rides at once
- [ ] Error message shown

### Cancellations
- [ ] Passenger can cancel before trip starts
- [ ] Driver can cancel before trip starts
- [ ] Cannot cancel after trip starts
- [ ] Driver marked available after cancellation

### Invalid Data
- [ ] Empty form fields show validation errors
- [ ] Invalid email format rejected
- [ ] Short passwords rejected (< 6 chars)
- [ ] Negative fare values rejected
- [ ] Invalid coordinates rejected

### Token Expiry
- [ ] Expired token redirects to login
- [ ] 401 response clears localStorage
- [ ] User must re-login

---

## 7. Performance Tests

### Page Load
- [ ] Passenger app loads < 2 seconds
- [ ] Driver app loads < 2 seconds
- [ ] Admin panel loads < 3 seconds
- [ ] Backend responds < 100ms (local)

### Map Performance
- [ ] Map renders smoothly
- [ ] Markers update without lag
- [ ] Zoom/pan is responsive
- [ ] No memory leaks (check DevTools)

### Socket Performance
- [ ] 100+ location updates → no lag
- [ ] Multiple drivers online → no slowdown
- [ ] Disconnect/reconnect is fast

### Database Queries
- [ ] Nearby driver search < 50ms
- [ ] Ride history loads < 100ms
- [ ] Admin tables load < 200ms

---

## 8. Mobile Responsiveness

### Passenger App
- [ ] Works on mobile viewport (375px)
- [ ] Map is touch-friendly
- [ ] Buttons are large enough
- [ ] Text is readable
- [ ] No horizontal scroll

### Driver App
- [ ] Works on mobile viewport
- [ ] Ride request popup fits screen
- [ ] Meter display is clear
- [ ] Action buttons are accessible

### Admin Panel
- [ ] Tables scroll horizontally on mobile
- [ ] Charts resize properly
- [ ] Forms are usable

---

## 9. Browser Compatibility

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Mobile Chrome (Android)

---

## 10. Security Tests

### Authentication
- [ ] Cannot access protected routes without token
- [ ] Cannot use expired token
- [ ] Cannot use another user's token
- [ ] Password is hashed in database (not plain text)

### Authorization
- [ ] Passenger cannot access driver routes
- [ ] Driver cannot access admin routes
- [ ] Cannot view other users' rides
- [ ] Cannot accept rides assigned to other drivers

### Input Validation
- [ ] SQL injection attempts blocked
- [ ] XSS attempts sanitized
- [ ] CSRF protection (if implemented)
- [ ] Rate limiting (if implemented)

---

## 11. Data Integrity Tests

### Ride Lifecycle
- [ ] Ride status follows correct flow
- [ ] Cannot skip statuses (e.g., requested → completed)
- [ ] Timestamps are accurate
- [ ] Final fare matches meter calculation

### Meter Accuracy
- [ ] Distance calculation is accurate (±5%)
- [ ] Fare formula is correct: 30 + (km × 25)
- [ ] No negative distances
- [ ] No negative fares

### Ratings
- [ ] Rating must be 1-5
- [ ] Driver rating updates correctly
- [ ] Average is calculated properly
- [ ] Cannot rate twice

### Payments
- [ ] Transaction ID is unique
- [ ] Amount matches ride fare
- [ ] Status updates correctly
- [ ] Cannot pay twice

---

## 12. Stress Tests

### Load Testing
- [ ] 10 concurrent passengers → no errors
- [ ] 10 concurrent drivers → no errors
- [ ] 50 rides in database → queries still fast
- [ ] 100 socket connections → no crashes

### Memory Leaks
- [ ] Run for 1 hour → memory stable
- [ ] Create/cancel 50 rides → no leaks
- [ ] Socket reconnect 100 times → no leaks

---

## ✅ All Tests Passed?

If yes, you're ready for production! 🚀

If no, check:
1. Browser console for errors
2. Backend logs for API errors
3. MongoDB logs for database errors
4. Network tab for failed requests

---

**Happy Testing! 🧪**