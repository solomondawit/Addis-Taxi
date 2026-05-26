Here's the **System Architecture** document for Addis Taxi, as you provided:

---

# 🏗️ Addis Taxi — System Architecture

## High-Level Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Passenger App  │     │   Driver App    │     │  Admin Panel    │
│   (React/Vite)  │     │  (React/Vite)   │     │  (React/Vite)   │
│   Port: 5173    │     │   Port: 5174    │     │   Port: 5175    │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         │  HTTP/REST + Socket.io (WebSocket)           │
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   Backend API Server    │
                    │  Node.js + Express      │
                    │  Socket.io + JWT Auth   │
                    │      Port: 5000         │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   MongoDB Database      │
                    │  Collections: users,    │
                    │  rides, payments,       │
                    │  settings               │
                    └─────────────────────────┘
```

---

## Data Flow: Complete Ride Lifecycle

### 1. Ride Request
```
Passenger App
    │
    ├─ POST /api/rides/estimate (pickup, dropoff coords)
    │   └─ Backend calculates: distance = haversine(pickup, dropoff)
    │   └─ Returns: estimatedFare = 30 + (distance × 25)
    │
    ├─ POST /api/rides/request
    │   └─ Backend creates Ride document (status: 'requested')
    │   └─ Finds nearby drivers (MongoDB $near query, 5km radius)
    │   └─ Socket.io emits 'new_ride_request' to all nearby drivers
    │
Driver App (receives socket event)
    │
    └─ Shows popup notification with ride details
```

### 2. Driver Accepts
```
Driver App
    │
    ├─ PUT /api/driver/rides/:id/accept
    │   └─ Backend updates Ride (status: 'accepted', driverId: driver._id)
    │   └─ Marks driver as unavailable
    │   └─ Socket.io emits 'ride_accepted' to passenger
    │
Passenger App (receives socket event)
    │
    └─ Shows driver info + vehicle details
    └─ Starts listening for 'driver_moved' events
```

### 3. Driver Navigation
```
Driver App (GPS watch active)
    │
    ├─ Every 3-5 seconds: PUT /api/driver/location (lat, lng)
    │   └─ Backend updates driver.location in DB
    │   └─ Socket.io emits 'driver_moved' to passenger
    │
Passenger App (receives socket events)
    │
    └─ Updates driver marker on map in real-time
```

### 4. Driver Arrives
```
Driver App
    │
    ├─ PUT /api/driver/rides/:id/status { status: 'arrived' }
    │   └─ Backend updates Ride (status: 'arrived', arrivedAt: Date.now())
    │   └─ Socket.io emits 'ride_status_update' to passenger
    │
Passenger App
    │
    └─ Shows "Driver has arrived" notification
```

### 5. Trip Starts — Meter Activation
```
Driver App
    │
    ├─ POST /api/meter/start { rideId, lat, lng }
    │   └─ Backend:
    │       ├─ Sets ride.meterActive = true
    │       ├─ Sets ride.meterStartLocation = [lng, lat]
    │       ├─ Sets ride.meterCurrentFare = BASE_FARE (30 ETB)
    │       ├─ Sets ride.lastMeterLocation = [lng, lat]
    │       └─ Socket.io emits 'meter_started' to passenger
    │
    ├─ Starts GPS watch (high accuracy, 3-second interval)
    │
    ├─ Every 3 seconds: POST /api/meter/update { rideId, lat, lng }
    │   └─ Backend:
    │       ├─ Calculates: incrementalKm = haversine(lastLocation, newLocation)
    │       ├─ If incrementalKm > 0.005 km (filters GPS noise):
    │       │   ├─ ride.meterDistance += incrementalKm
    │       │   ├─ ride.meterCurrentFare = 30 + (meterDistance × 25)
    │       │   ├─ ride.lastMeterLocation = [lng, lat]
    │       │   └─ Socket.io emits 'meter_update' to passenger
    │       │       { distanceKm, currentFare, elapsedSeconds }
    │
Passenger App (receives 'meter_update' every 3s)
    │
    └─ Animates fare counter upward
    └─ Updates distance and elapsed time
```

### 6. Trip Completes
```
Driver App
    │
    ├─ POST /api/meter/stop { rideId }
    │   └─ Backend:
    │       ├─ Sets ride.meterActive = false
    │       ├─ Sets ride.fare = ride.meterCurrentFare (final fare)
    │       ├─ Sets ride.distance = ride.meterDistance
    │       └─ Socket.io emits 'meter_stopped' to passenger
    │           { finalFare, totalDistance, duration }
    │
    ├─ PUT /api/driver/rides/:id/status { status: 'completed' }
    │   └─ Backend:
    │       ├─ Sets ride.status = 'completed'
    │       ├─ Sets ride.completedAt = Date.now()
    │       ├─ Updates driver.totalEarnings += ride.fare
    │       ├─ Sets driver.isAvailable = true
    │       └─ Socket.io emits 'ride_status_update' to passenger
    │
Passenger App
    │
    └─ Shows final fare + rating modal
```

### 7. Rating & Payment
```
Passenger App
    │
    ├─ POST /api/rides/:id/rate { rating: 5, comment: "Great!" }
    │   └─ Backend:
    │       ├─ Sets ride.rating = 5
    │       ├─ Updates driver.ratingSum += 5
    │       ├─ Updates driver.totalRatings += 1
    │       └─ Recalculates driver.rating = ratingSum / totalRatings
    │
    ├─ POST /api/payment/initiate { rideId, method: 'cash' }
    │   └─ Backend:
    │       ├─ Creates Payment document
    │       ├─ Sets ride.paymentStatus = 'paid'
    │       └─ Returns transactionId
    │
    └─ Shows receipt
```

---

## Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  phone: String,
  password: String (bcrypt hashed),
  role: 'passenger' | 'driver' | 'admin',
  
  // Driver-specific
  vehicle: {
    make: String,
    model: String,
    year: String,
    plateNumber: String,
    color: String,
    type: 'sedan' | 'suv' | 'minibus' | 'bajaj'
  },
  licenseNumber: String,
  isAvailable: Boolean,
  isVerified: Boolean,
  totalEarnings: Number,
  
  // Location (GeoJSON)
  location: {
    type: 'Point',
    coordinates: [lng, lat]  // [38.7578, 9.0192]
  },
  
  // Ratings
  rating: Number (1-5),
  totalRatings: Number,
  ratingSum: Number,
  
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Ride Collection
```javascript
{
  _id: ObjectId,
  passengerId: ObjectId (ref: User),
  driverId: ObjectId (ref: User),
  
  pickup: {
    address: String,
    coordinates: { type: 'Point', coordinates: [lng, lat] }
  },
  dropoff: {
    address: String,
    coordinates: { type: 'Point', coordinates: [lng, lat] }
  },
  
  status: 'requested' | 'accepted' | 'arrived' | 'started' | 'completed' | 'cancelled',
  
  // Fare
  estimatedFare: Number,
  estimatedDistance: Number,
  fare: Number,              // final fare (from meter)
  distance: Number,          // actual traveled km
  
  // Meter fields
  meterActive: Boolean,
  meterStartTime: Date,
  meterStartLocation: { type: 'Point', coordinates: [lng, lat] },
  meterDistance: Number,     // accumulated km
  meterCurrentFare: Number,  // real-time fare
  lastMeterLocation: { type: 'Point', coordinates: [lng, lat] },
  
  // Payment
  paymentMethod: 'cash' | 'telebirr',
  paymentStatus: 'pending' | 'paid' | 'failed',
  
  // Rating
  rating: Number (1-5),
  ratingComment: String,
  
  // Timestamps
  acceptedAt: Date,
  arrivedAt: Date,
  startedAt: Date,
  completedAt: Date,
  cancelledAt: Date,
  
  createdAt: Date,
  updatedAt: Date
}
```

### Payment Collection
```javascript
{
  _id: ObjectId,
  rideId: ObjectId (ref: Ride),
  passengerId: ObjectId (ref: User),
  driverId: ObjectId (ref: User),
  amount: Number,
  method: 'cash' | 'telebirr',
  transactionId: String (auto-generated),
  status: 'pending' | 'completed' | 'failed' | 'refunded',
  telebirrRef: String,
  processedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Settings Collection
```javascript
{
  _id: ObjectId,
  key: String (unique),  // 'BASE_FARE', 'PER_KM_RATE'
  value: Mixed,          // 30, 25
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## Socket.io Event Flow

### Connection
```javascript
// Client connects with JWT token
socket = io('http://localhost:5000', {
  auth: { token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
});

// Server authenticates and joins rooms
socket.join(`${user.role}_${user._id}`);  // e.g., 'driver_507f1f77bcf86cd799439011'
if (user.role === 'driver') socket.join('drivers_online');
```

### Events

| Event | Direction | Trigger | Payload |
|-------|-----------|---------|---------|
| `new_ride_request` | Server → Driver | Passenger requests ride | `{ rideId, passenger, pickup, dropoff, estimatedFare }` |
| `ride_accepted` | Server → Passenger | Driver accepts | `{ rideId, driver: { name, phone, rating, vehicle, location } }` |
| `driver_moved` | Server → Passenger | Driver sends location | `{ rideId, location: { lat, lng } }` |
| `ride_status_update` | Server → Passenger | Status changes | `{ rideId, status, fare, distance }` |
| `meter_started` | Server → Passenger | Driver starts trip | `{ rideId, startFare, startTime }` |
| `meter_update` | Server → Passenger | GPS update (every 3s) | `{ rideId, distanceKm, currentFare, elapsedSeconds, location }` |
| `meter_stopped` | Server → Passenger | Driver completes trip | `{ rideId, finalFare, totalDistance, duration }` |
| `ride_cancelled` | Server → Both | Either cancels | `{ rideId }` |

---

## Security

### Authentication
- JWT tokens (7-day expiry)
- Passwords hashed with bcrypt (12 rounds)
- Token stored in localStorage
- Axios interceptor attaches `Authorization: Bearer <token>` to all requests

### Authorization
- Middleware checks `req.user.role` for protected routes
- Passengers can only access their own rides
- Drivers can only accept/update rides assigned to them
- Admins have full access

### Socket.io
- Token verified on connection
- Users can only join their own rooms
- Server validates all incoming events

---

## Performance Optimizations

### Database
- Indexes on `User.location` (2dsphere for geospatial queries)
- Indexes on `Ride.passengerId`, `Ride.driverId`, `Ride.status`
- Compound index on `{ status: 1, createdAt: -1 }`

### Real-time
- Socket.io rooms prevent broadcasting to all clients
- GPS updates throttled to 3-second intervals
- Meter updates only emit if distance > 5 meters (filters noise)

### Frontend
- Zustand for lightweight state management
- React.memo for expensive components
- Debounced search inputs
- Lazy-loaded routes

---

## Deployment Architecture (Production)

```
┌─────────────────────────────────────────────────────────┐
│                    Cloudflare / CDN                     │
│              (Static assets, DDoS protection)           │
└────────────────────────┬────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
    ┌────▼────┐    ┌────▼────┐    ┌────▼────┐
    │Passenger│    │ Driver  │    │  Admin  │
    │   App   │    │   App   │    │  Panel  │
    │ (Vercel)│    │(Vercel) │    │(Vercel) │
    └────┬────┘    └────┬────┘    └────┬────┘
         │               │               │
         └───────────────┼───────────────┘
                         │
                    ┌────▼────┐
                    │ Backend │
                    │(Railway)│
                    │ + Redis │
                    └────┬────┘
                         │
                    ┌────▼────┐
                    │ MongoDB │
                    │ (Atlas) │
                    └─────────┘
```

### Scaling Considerations
- **Horizontal scaling**: Multiple backend instances behind load balancer
- **Socket.io adapter**: Redis adapter for multi-instance socket sync
- **Database**: MongoDB Atlas with replica sets
- **Caching**: Redis for session storage and frequent queries
- **CDN**: Cloudflare for static assets and API caching
- **Monitoring**: Sentry for error tracking, Datadog for metrics

---

**Built for scale. Optimized for Addis Ababa. 🚕**