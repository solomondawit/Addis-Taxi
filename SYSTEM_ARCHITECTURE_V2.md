# 🏗️ SYSTEM ARCHITECTURE - Addis Taxi Advanced v2

## Complete System Design

---

## 📊 HIGH-LEVEL ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                        ADDIS TAXI ADVANCED V2                   │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                         FRONTEND LAYER                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │         addis-taxi-advanced-v2.html                     │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │   │
│  │  │  Passenger   │  │    Driver    │  │    Admin     │ │   │
│  │  │     App      │  │     App      │  │  Dashboard   │ │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │   │
│  │                                                         │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │         Google Maps Integration                 │ │   │
│  │  │  - Interactive Map                              │ │   │
│  │  │  - Real-Time Markers                            │ │   │
│  │  │  - Route Drawing                                │ │   │
│  │  │  - Distance/ETA Calculation                     │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  │                                                         │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │         Socket.io Client                        │ │   │
│  │  │  - Real-Time Updates                            │ │   │
│  │  │  - Live Location Tracking                       │ │   │
│  │  │  - Event Broadcasting                           │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                              ↕
                    HTTP + WebSocket
                              ↕
┌──────────────────────────────────────────────────────────────────┐
│                         BACKEND LAYER                            │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Express.js Server                         │   │
│  │              (server.js)                               │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │         Socket.io Server                        │ │   │
│  │  │  - Driver Location Broadcasting                 │ │   │
│  │  │  - Ride Request Handling                        │ │   │
│  │  │  - Real-Time Updates                            │ │   │
│  │  │  - Active Driver/Ride Management                │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  │                                                         │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │         API Routes                              │ │   │
│  │  │  ├─ /api/auth/* (Authentication)               │ │   │
│  │  │  ├─ /api/rides/* (Ride Management)             │ │   │
│  │  │  ├─ /api/drivers/* (Driver Management)         │ │   │
│  │  │  ├─ /api/payments/* (Payment Processing)       │ │   │
│  │  │  └─ /api/admin/* (Admin Dashboard)             │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  │                                                         │   │
│  │  ┌──────────────────────────────────────────────────┐ │   │
│  │  │         Middleware                              │ │   │
│  │  │  ├─ JWT Verification                            │ │   │
│  │  │  ├─ Role-Based Access Control                   │ │   │
│  │  │  ├─ Error Handling                              │ │   │
│  │  │  └─ CORS Protection                             │ │   │
│  │  └──────────────────────────────────────────────────┘ │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                              ↕
                         MongoDB
                              ↕
┌──────────────────────────────────────────────────────────────────┐
│                       DATABASE LAYER                             │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              MongoDB Database                           │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │                                                          │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │  │
│  │  │    Users     │  │    Rides     │  │   Drivers    │  │  │
│  │  │  Collection  │  │  Collection  │  │  Collection  │  │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │  │
│  │                                                          │  │
│  │  ┌──────────────┐  ┌──────────────┐                    │  │
│  │  │   Payments   │  │   Settings   │                    │  │
│  │  │  Collection  │  │  Collection  │                    │  │
│  │  └──────────────┘  └──────────────┘                    │  │
│  │                                                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🔄 DATA FLOW ARCHITECTURE

### Ride Request Flow
```
Passenger
    ↓
[Request Ride]
    ↓
Frontend (addis-taxi-advanced-v2.html)
    ↓
HTTP POST /api/rides/request
    ↓
Backend (server.js)
    ↓
[Create Ride Document]
    ↓
MongoDB (Ride Collection)
    ↓
[Find Nearest Driver]
    ↓
Socket.io Broadcast
    ↓
Driver App
    ↓
[Accept/Decline]
    ↓
HTTP POST /api/rides/:rideId/accept
    ↓
Backend (server.js)
    ↓
[Update Ride Status]
    ↓
MongoDB (Ride Collection)
    ↓
Socket.io Broadcast
    ↓
Passenger App
    ↓
[Show Driver Info]
```

### Real-Time Location Flow
```
Driver App
    ↓
[Get GPS Location]
    ↓
Socket.io emit 'driver-location'
    ↓
Backend (server.js)
    ↓
[Update activeDrivers Map]
    ↓
Socket.io broadcast 'driver-location-updated'
    ↓
All Connected Clients
    ↓
Frontend (addis-taxi-advanced-v2.html)
    ↓
[Update Marker on Map]
    ↓
Google Maps API
    ↓
[Display Updated Location]
```

### Payment Flow
```
Ride Completed
    ↓
[Calculate Fare]
    ↓
HTTP POST /api/payments/charge
    ↓
Backend (server.js)
    ↓
[Create Payment Document]
    ↓
MongoDB (Payment Collection)
    ↓
[Process Payment]
    ↓
Payment Gateway (Stripe/Telebirr)
    ↓
[Update Payment Status]
    ↓
MongoDB (Payment Collection)
    ↓
HTTP Response
    ↓
Frontend
    ↓
[Show Receipt]
```

---

## 🗂️ COMPONENT ARCHITECTURE

### Frontend Components
```
addis-taxi-advanced-v2.html
├── Header
│   ├── Logo
│   ├── Title
│   └── Status
├── Sidebar
│   ├── Tabs (Passenger, Driver, Admin)
│   ├── Passenger Tab
│   │   ├── Location Input
│   │   ├── Ride Type Selector
│   │   ├── Request Button
│   │   └── Ride Status Display
│   ├── Driver Tab
│   │   ├── Status Selector
│   │   ├── Earnings Display
│   │   └── Incoming Ride Display
│   └── Admin Tab
│       ├── Statistics Display
│       └── Settings Form
├── Map Container
│   ├── Google Map
│   ├── Markers
│   ├── Route Line
│   └── Map Controls
└── Notifications
    ├── Success Notifications
    ├── Error Notifications
    └── Info Notifications
```

### Backend Components
```
server.js
├── Express App
├── Socket.io Server
├── MongoDB Connection
├── Routes
│   ├── auth.js
│   ├── rides.js
│   ├── driver.js
│   ├── payment.js
│   └── admin.js
├── Models
│   ├── User.js
│   ├── Ride.js
│   ├── Driver.js
│   ├── Payment.js
│   └── Settings.js
├── Middleware
│   └── auth.js
└── Utilities
    ├── Distance Calculation
    ├── Nearest Driver Algorithm
    └── Error Handling
```

---

## 🔐 SECURITY ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Layer 1: CORS Protection                                  │
│  ├─ Allowed Origins                                        │
│  ├─ Allowed Methods                                        │
│  └─ Allowed Headers                                        │
│                                                             │
│  Layer 2: Authentication                                   │
│  ├─ User Registration                                      │
│  ├─ Password Hashing (bcryptjs)                            │
│  ├─ JWT Token Generation                                   │
│  └─ Token Verification                                     │
│                                                             │
│  Layer 3: Authorization                                    │
│  ├─ Role-Based Access Control                              │
│  │  ├─ Passenger Role                                      │
│  │  ├─ Driver Role                                         │
│  │  └─ Admin Role                                          │
│  └─ Route Protection                                       │
│                                                             │
│  Layer 4: Input Validation                                 │
│  ├─ Email Validation                                       │
│  ├─ Password Validation                                    │
│  ├─ Location Validation                                    │
│  └─ Payment Validation                                     │
│                                                             │
│  Layer 5: Error Handling                                   │
│  ├─ Try-Catch Blocks                                       │
│  ├─ Error Logging                                          │
│  └─ User-Friendly Messages                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📡 REAL-TIME COMMUNICATION ARCHITECTURE

### Socket.io Events
```
Client → Server
├─ driver-online
│  └─ Payload: {driverId, name, lat, lng, rating, vehicle, plate}
├─ driver-location
│  └─ Payload: {lat, lng}
├─ ride-requested
│  └─ Payload: {pickupLat, pickupLng, dropoffLat, dropoffLng, rideType}
├─ ride-accepted
│  └─ Payload: {rideId, driverName, vehicle, plate, rating}
├─ ride-started
│  └─ Payload: {rideId}
└─ ride-completed
   └─ Payload: {rideId, fare, distance, duration}

Server → Client (Broadcast)
├─ driver-list-updated
│  └─ Payload: [Array of active drivers]
├─ driver-location-updated
│  └─ Payload: {driverId, lat, lng, timestamp}
├─ ride-request
│  └─ Payload: {rideId, passenger, pickupLat, pickupLng, distance, rideType}
├─ ride-accepted
│  └─ Payload: {rideId, driverId, driverName, vehicle, plate, rating}
├─ ride-started
│  └─ Payload: {rideId, startedAt}
└─ ride-completed
   └─ Payload: {rideId, fare, distance, duration}
```

---

## 🗄️ DATABASE SCHEMA ARCHITECTURE

### User Collection
```
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  name: String,
  phone: String,
  role: String (passenger|driver|admin),
  profilePicture: String,
  rating: Number (0-5),
  totalRides: Number,
  isVerified: Boolean,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Ride Collection
```
{
  _id: ObjectId,
  passengerId: ObjectId (ref: User),
  driverId: ObjectId (ref: User),
  pickupLocation: {
    lat: Number,
    lng: Number,
    address: String
  },
  dropoffLocation: {
    lat: Number,
    lng: Number,
    address: String
  },
  distance: Number (km),
  duration: String,
  fare: Number (ETB),
  status: String (requested|accepted|started|completed|cancelled),
  rideOptions: [String],
  rating: Number (0-5),
  review: String,
  createdAt: Date,
  acceptedAt: Date,
  startedAt: Date,
  completedAt: Date,
  cancelledAt: Date,
  cancelledBy: ObjectId (ref: User)
}
```

### Driver Collection
```
{
  _id: ObjectId,
  userId: ObjectId (ref: User, unique),
  vehicleType: String (Sedan|SUV|Van|Minibus|Truck|Luxury),
  vehicleCategory: String (Economy|Comfort|Premium|XL),
  licensePlate: String (unique),
  engineNumber: String,
  chassisNumber: String,
  faceRecognition: Boolean,
  documentsVerified: Boolean,
  status: String (pending|verified|active|suspended),
  currentLocation: {
    lat: Number,
    lng: Number
  },
  isOnline: Boolean,
  earnings: Number,
  earningsToday: Number,
  earningsWeek: Number,
  earningsMonth: Number,
  totalRides: Number,
  rating: Number (0-5),
  documents: {
    nationalId: String,
    drivingLicense: String,
    vehicleRegistration: String,
    frontPlate: String,
    rearPlate: String,
    facePhoto: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Payment Collection
```
{
  _id: ObjectId,
  rideId: ObjectId (ref: Ride),
  userId: ObjectId (ref: User),
  amount: Number,
  currency: String (ETB),
  method: String (cash|card|telebirr|bank),
  status: String (pending|completed|failed|refunded),
  transactionId: String (unique),
  stripePaymentId: String,
  telebirrPaymentId: String,
  receipt: String,
  createdAt: Date,
  completedAt: Date,
  refundedAt: Date
}
```

### Settings Collection
```
{
  _id: ObjectId,
  baseFare: Number (default: 50),
  perKmRate: Number (default: 15),
  perMinuteRate: Number (default: 1),
  surgePricingEnabled: Boolean,
  surgePricingMultiplier: Number,
  minRideAmount: Number,
  maxRideAmount: Number,
  cancellationFee: Number,
  platformCommission: Number,
  maintenanceMode: Boolean,
  maintenanceMessage: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔄 API ENDPOINT ARCHITECTURE

### Authentication Endpoints
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/verify
POST   /api/auth/logout
```

### Ride Endpoints
```
POST   /api/rides/request
GET    /api/rides/:rideId
GET    /api/rides/user/history
POST   /api/rides/:rideId/accept
POST   /api/rides/:rideId/start
POST   /api/rides/:rideId/complete
POST   /api/rides/:rideId/cancel
```

### Driver Endpoints
```
GET    /api/drivers/profile
POST   /api/drivers/status
POST   /api/drivers/location
GET    /api/drivers/earnings
GET    /api/drivers/available
```

### Payment Endpoints
```
POST   /api/payments/charge
GET    /api/payments/history
GET    /api/payments/:paymentId
POST   /api/payments/:paymentId/refund
```

### Admin Endpoints
```
GET    /api/admin/stats
GET    /api/admin/users
GET    /api/admin/drivers
GET    /api/admin/rides
POST   /api/admin/drivers/:driverId/verify
POST   /api/admin/drivers/:driverId/suspend
GET    /api/admin/analytics/revenue
```

### Health Check
```
GET    /api/health
```

---

## 🚀 DEPLOYMENT ARCHITECTURE

### Frontend Deployment
```
addis-taxi-advanced-v2.html
    ↓
Vercel / Netlify / GitHub Pages
    ↓
CDN (Global Distribution)
    ↓
Users (Worldwide)
```

### Backend Deployment
```
backend/
    ↓
Heroku / Railway / AWS EC2
    ↓
Node.js Server
    ↓
MongoDB Atlas
    ↓
API Endpoints
```

### Database Deployment
```
MongoDB
    ↓
MongoDB Atlas (Cloud)
    ↓
Automatic Backups
    ↓
Replication & Failover
```

### Real-Time Deployment
```
Socket.io
    ↓
Heroku / Railway
    ↓
WebSocket Connections
    ↓
Real-Time Updates
```

---

## 📊 SCALABILITY ARCHITECTURE

### Horizontal Scaling
```
Load Balancer
    ↓
┌─────────────────────────────────────┐
│  Server 1  │  Server 2  │  Server 3 │
│  (Node.js) │  (Node.js) │  (Node.js)│
└─────────────────────────────────────┘
    ↓
MongoDB Replica Set
    ↓
┌─────────────────────────────────────┐
│  Primary  │  Secondary  │ Secondary │
└─────────────────────────────────────┘
```

### Caching Layer
```
Redis Cache
    ↓
├─ Driver Locations
├─ Active Rides
├─ User Sessions
└─ API Responses
```

### Message Queue
```
RabbitMQ / Kafka
    ↓
├─ Ride Requests
├─ Payment Processing
├─ Notifications
└─ Analytics Events
```

---

## 🎯 PERFORMANCE ARCHITECTURE

### Frontend Optimization
```
✅ Lazy Loading
✅ Code Splitting
✅ Image Optimization
✅ CSS Minification
✅ JavaScript Minification
✅ Caching Strategy
```

### Backend Optimization
```
✅ Database Indexing
✅ Query Optimization
✅ Connection Pooling
✅ Response Compression
✅ Rate Limiting
✅ Caching
```

### Network Optimization
```
✅ CDN for Static Assets
✅ Gzip Compression
✅ HTTP/2
✅ WebSocket for Real-Time
✅ API Rate Limiting
```

---

## 📈 MONITORING ARCHITECTURE

### Application Monitoring
```
├─ Error Tracking (Sentry)
├─ Performance Monitoring (New Relic)
├─ Log Aggregation (ELK Stack)
└─ Uptime Monitoring (Pingdom)
```

### Database Monitoring
```
├─ Query Performance
├─ Connection Pool
├─ Disk Usage
└─ Replication Lag
```

### Infrastructure Monitoring
```
├─ CPU Usage
├─ Memory Usage
├─ Disk I/O
└─ Network Bandwidth
```

---

## 🔄 INTEGRATION ARCHITECTURE

### Third-Party Services (Ready for Integration)
```
Google Maps API
    ↓
├─ Maps JavaScript API
├─ Directions API
├─ Geocoding API
└─ Places API

Stripe
    ↓
├─ Payment Processing
├─ Webhook Handling
└─ Receipt Generation

Telebirr
    ↓
├─ Local Payment Processing
├─ Transaction Verification
└─ Settlement

Twilio
    ↓
├─ SMS Notifications
├─ Phone Verification
└─ Call Handling

SendGrid
    ↓
├─ Email Notifications
├─ Email Templates
└─ Delivery Tracking
```

---

## ✅ ARCHITECTURE SUMMARY

### Strengths
- ✅ Modular design
- ✅ Scalable architecture
- ✅ Real-time capabilities
- ✅ Secure authentication
- ✅ Database normalization
- ✅ API-first approach
- ✅ Separation of concerns
- ✅ Error handling

### Ready for
- ✅ Horizontal scaling
- ✅ Load balancing
- ✅ Caching layers
- ✅ Message queues
- ✅ Microservices
- ✅ Containerization
- ✅ Kubernetes deployment

---

**System Architecture Complete!**

The Addis Taxi Advanced v2 platform is built on a solid, scalable, and secure architecture ready for production deployment and future growth.

