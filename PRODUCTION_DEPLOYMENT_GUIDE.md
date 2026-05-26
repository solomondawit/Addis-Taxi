# 🚀 Addis Taxi - Production Deployment Guide

Complete guide for deploying Addis Taxi to production with all security features, payment integration, and operational systems.

---

## 📋 Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Database Configuration](#database-configuration)
4. [Firebase Setup (Push Notifications)](#firebase-setup)
5. [Payment Integration (Chapa)](#payment-integration)
6. [Security Configuration](#security-configuration)
7. [Frontend Deployment](#frontend-deployment)
8. [Backend Deployment](#backend-deployment)
9. [Domain & SSL Setup](#domain--ssl-setup)
10. [Monitoring & Logging](#monitoring--logging)
11. [Post-Deployment Testing](#post-deployment-testing)
12. [Maintenance & Updates](#maintenance--updates)

---

## ✅ Pre-Deployment Checklist

### Critical Items (Must Complete Before Launch)

- [ ] MongoDB Atlas production cluster configured
- [ ] Strong JWT secret generated (64+ characters)
- [ ] Firebase project created with FCM enabled
- [ ] Chapa merchant account approved
- [ ] Domain name purchased and DNS configured
- [ ] SSL certificates obtained (Let's Encrypt or commercial)
- [ ] Production environment variables set
- [ ] CORS whitelist configured for production domains
- [ ] Rate limiting tested and tuned
- [ ] Database indexes created
- [ ] Backup strategy implemented
- [ ] Error monitoring service configured (Sentry)
- [ ] Admin user created
- [ ] Emergency contacts configured

### Recommended Items

- [ ] CDN configured for static assets
- [ ] Load balancer configured (if using multiple servers)
- [ ] Redis cache configured for sessions
- [ ] Email service configured (SendGrid/AWS SES)
- [ ] SMS service configured (Twilio/Africa's Talking)
- [ ] Analytics configured (Google Analytics/Mixpanel)
- [ ] Performance monitoring (New Relic/DataDog)

---

## 🔧 Environment Setup

### 1. Generate Strong JWT Secret

```bash
# Generate a secure 64-character random string
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. Backend Environment Variables

Create `backend/.env` file:

```env
# ─── Server ───────────────────────────────────────────────────────────────────
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://addis-taxi.com
DRIVER_APP_URL=https://driver.addis-taxi.com
ADMIN_PANEL_URL=https://admin.addis-taxi.com

# ─── Database ─────────────────────────────────────────────────────────────────
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/addis-taxi?retryWrites=true&w=majority

# ─── Security ─────────────────────────────────────────────────────────────────
JWT_SECRET=your_64_character_random_string_here
JWT_EXPIRES_IN=7d
COOKIE_SECRET=your_cookie_secret_here

# ─── CORS Whitelist ───────────────────────────────────────────────────────────
CORS_ORIGINS=https://addis-taxi.com,https://driver.addis-taxi.com,https://admin.addis-taxi.com

# ─── Firebase (Push Notifications) ────────────────────────────────────────────
FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json

# ─── Chapa Payment ────────────────────────────────────────────────────────────
CHAPA_SECRET_KEY=your_chapa_secret_key
CHAPA_WEBHOOK_SECRET=your_webhook_secret
CHAPA_CALLBACK_URL=https://api.addis-taxi.com/payment/callback

# ─── Rate Limiting ────────────────────────────────────────────────────────────
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_MAX=5

# ─── Emergency & Support ──────────────────────────────────────────────────────
EMERGENCY_PHONE=911
SUPPORT_EMAIL=support@addis-taxi.com
SUPPORT_PHONE=+251911234567

# ─── Optional Services ────────────────────────────────────────────────────────
SENTRY_DSN=your_sentry_dsn
REDIS_URL=redis://localhost:6379
SENDGRID_API_KEY=your_sendgrid_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
```

### 3. Frontend Environment Variables

**Passenger App** (`passenger-app/.env`):
```env
VITE_API_URL=https://api.addis-taxi.com
VITE_SOCKET_URL=https://api.addis-taxi.com
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

**Driver App** (`driver-app/.env`):
```env
VITE_API_URL=https://api.addis-taxi.com
VITE_SOCKET_URL=https://api.addis-taxi.com
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

**Admin Panel** (`admin-panel/.env`):
```env
VITE_API_URL=https://api.addis-taxi.com
```

---

## 🗄️ Database Configuration

### 1. MongoDB Atlas Setup

1. Create production cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Choose region closest to Ethiopia (e.g., Frankfurt, Mumbai)
3. Configure IP whitelist (add your server IPs)
4. Create database user with strong password
5. Enable automatic backups (daily recommended)

### 2. Create Database Indexes

Run this script after deployment:

```bash
cd backend
node -e "
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log('Creating indexes...');
  
  // User indexes
  await mongoose.connection.collection('users').createIndex({ email: 1 }, { unique: true });
  await mongoose.connection.collection('users').createIndex({ phone: 1 });
  await mongoose.connection.collection('users').createIndex({ role: 1, isActive: 1 });
  await mongoose.connection.collection('users').createIndex({ location: '2dsphere' });
  
  // Ride indexes
  await mongoose.connection.collection('rides').createIndex({ passengerId: 1, status: 1 });
  await mongoose.connection.collection('rides').createIndex({ driverId: 1, status: 1 });
  await mongoose.connection.collection('rides').createIndex({ status: 1, createdAt: -1 });
  await mongoose.connection.collection('rides').createIndex({ pickupLocation: '2dsphere' });
  
  // Payment indexes
  await mongoose.connection.collection('payments').createIndex({ rideId: 1 });
  await mongoose.connection.collection('payments').createIndex({ userId: 1, createdAt: -1 });
  await mongoose.connection.collection('payments').createIndex({ status: 1 });
  
  console.log('✅ Indexes created successfully');
  process.exit(0);
}).catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
"
```

---

## 🔔 Firebase Setup (Push Notifications)

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create new project: "Addis Taxi"
3. Enable Cloud Messaging (FCM)

### 2. Generate Service Account Key

1. Project Settings → Service Accounts
2. Click "Generate New Private Key"
3. Save as `backend/firebase-service-account.json`
4. **NEVER commit this file to git!**

### 3. Get Web Push Certificates

1. Project Settings → Cloud Messaging → Web Push Certificates
2. Generate new key pair
3. Copy VAPID key
4. Update in all frontend apps:
   - `passenger-app/src/lib/fcm.js`
   - `driver-app/src/lib/fcm.js`
   - `admin-panel/src/lib/fcm.js`

### 4. Update Firebase Config

Update Firebase config in:
- `passenger-app/src/lib/fcm.js`
- `passenger-app/public/firebase-messaging-sw.js`
- `driver-app/src/lib/fcm.js`
- `driver-app/public/firebase-messaging-sw.js`
- `admin-panel/src/lib/fcm.js`
- `admin-panel/public/firebase-messaging-sw.js`

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "addis-taxi.firebaseapp.com",
  projectId: "addis-taxi",
  storageBucket: "addis-taxi.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-actual-app-id"
};
```

---

## 💳 Payment Integration (Chapa)

### 1. Create Chapa Account

1. Sign up at [chapa.co](https://chapa.co/)
2. Complete business verification
3. Get approved for production access

### 2. Get API Credentials

1. Dashboard → Settings → API Keys
2. Copy **Secret Key** (starts with `CHASECK_`)
3. Generate **Webhook Secret**
4. Add to backend `.env`

### 3. Configure Webhook

1. Chapa Dashboard → Webhooks
2. Add webhook URL: `https://api.addis-taxi.com/payment/webhook`
3. Select events: `charge.success`, `charge.failed`
4. Save webhook secret to `.env`

### 4. Test Payment Flow

```bash
# Test payment creation
curl -X POST https://api.addis-taxi.com/payment/initialize \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rideId": "ride_id_here",
    "amount": 150,
    "method": "telebirr"
  }'
```

---

## 🔒 Security Configuration

### 1. SSL/TLS Certificates

**Option A: Let's Encrypt (Free)**
```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificates
sudo certbot --nginx -d api.addis-taxi.com
sudo certbot --nginx -d addis-taxi.com
sudo certbot --nginx -d driver.addis-taxi.com
sudo certbot --nginx -d admin.addis-taxi.com

# Auto-renewal
sudo certbot renew --dry-run
```

**Option B: Commercial Certificate**
- Purchase from DigiCert, Comodo, etc.
- Install according to provider instructions

### 2. Firewall Configuration

```bash
# Allow only necessary ports
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

### 3. Nginx Configuration

Create `/etc/nginx/sites-available/addis-taxi`:

```nginx
# API Server
server {
    listen 443 ssl http2;
    server_name api.addis-taxi.com;

    ssl_certificate /etc/letsencrypt/live/api.addis-taxi.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.addis-taxi.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name api.addis-taxi.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 🌐 Frontend Deployment

### Option 1: Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy passenger app
cd passenger-app
vercel --prod

# Deploy driver app
cd ../driver-app
vercel --prod

# Deploy admin panel
cd ../admin-panel
vercel --prod
```

### Option 2: Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build and deploy
cd passenger-app
npm run build
netlify deploy --prod --dir=dist
```

### Option 3: Self-Hosted (Nginx)

```bash
# Build all apps
cd passenger-app && npm run build
cd ../driver-app && npm run build
cd ../admin-panel && npm run build

# Copy to web server
sudo cp -r passenger-app/dist/* /var/www/addis-taxi.com/
sudo cp -r driver-app/dist/* /var/www/driver.addis-taxi.com/
sudo cp -r admin-panel/dist/* /var/www/admin.addis-taxi.com/
```

Nginx config for frontend:
```nginx
server {
    listen 443 ssl http2;
    server_name addis-taxi.com;

    ssl_certificate /etc/letsencrypt/live/addis-taxi.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/addis-taxi.com/privkey.pem;

    root /var/www/addis-taxi.com;
    index index.html;

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 🖥️ Backend Deployment

### Option 1: PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Start backend
cd backend
pm2 start src/server.js --name addis-taxi-api

# Enable startup script
pm2 startup
pm2 save

# Monitor
pm2 monit
pm2 logs addis-taxi-api
```

### Option 2: Docker

Create `backend/Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["node", "src/server.js"]
```

Deploy:
```bash
docker build -t addis-taxi-api .
docker run -d -p 5000:5000 --env-file .env --name addis-taxi addis-taxi-api
```

### Option 3: Cloud Platform (Heroku/Railway/Render)

```bash
# Heroku example
heroku create addis-taxi-api
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secret
# ... set all env vars
git push heroku main
```

---

## 📊 Monitoring & Logging

### 1. Error Tracking (Sentry)

```bash
# Install Sentry
cd backend
npm install @sentry/node

# Add to server.js
const Sentry = require('@sentry/node');
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

### 2. Application Logs

```bash
# View PM2 logs
pm2 logs addis-taxi-api

# View system logs
sudo journalctl -u addis-taxi -f

# Log rotation
sudo nano /etc/logrotate.d/addis-taxi
```

### 3. Uptime Monitoring

- Use [UptimeRobot](https://uptimerobot.com/) (free)
- Monitor: API health endpoint, frontend URLs
- Alert via email/SMS on downtime

### 4. Performance Monitoring

- New Relic or DataDog for APM
- Google Analytics for user behavior
- Custom dashboard for business metrics

---

## ✅ Post-Deployment Testing

### 1. Smoke Tests

```bash
# Health check
curl https://api.addis-taxi.com/health

# Auth test
curl -X POST https://api.addis-taxi.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# WebSocket test
wscat -c wss://api.addis-taxi.com/socket.io/
```

### 2. End-to-End Test

1. Register passenger account
2. Register driver account
3. Request ride as passenger
4. Accept ride as driver
5. Complete ride flow
6. Test payment
7. Test rating system
8. Test SOS button
9. Test push notifications
10. Test in-app chat

### 3. Load Testing

```bash
# Install artillery
npm install -g artillery

# Run load test
artillery quick --count 100 --num 10 https://api.addis-taxi.com/health
```

---

## 🔄 Maintenance & Updates

### Daily Tasks
- Monitor error logs
- Check system resources (CPU, memory, disk)
- Review failed payments
- Check SOS alerts

### Weekly Tasks
- Review driver applications
- Analyze ride metrics
- Check database performance
- Update content/announcements

### Monthly Tasks
- Security updates (npm audit fix)
- Database backup verification
- Performance optimization
- Feature releases

### Backup Strategy

```bash
# Automated MongoDB backup
mongodump --uri="$MONGODB_URI" --out=/backups/$(date +%Y%m%d)

# Backup rotation (keep 30 days)
find /backups -type d -mtime +30 -exec rm -rf {} \;
```

---

## 🚨 Emergency Procedures

### System Down
1. Check server status: `systemctl status addis-taxi`
2. Check logs: `pm2 logs`
3. Restart: `pm2 restart addis-taxi-api`
4. If persistent, check database connection

### Database Issues
1. Check MongoDB Atlas status
2. Verify connection string
3. Check IP whitelist
4. Restore from backup if corrupted

### Payment Failures
1. Check Chapa dashboard
2. Verify webhook endpoint
3. Review payment logs
4. Contact Chapa support if needed

### Security Incident
1. Immediately rotate JWT secret
2. Force logout all users
3. Review access logs
4. Patch vulnerability
5. Notify affected users

---

## 📞 Support Contacts

- **Technical Support**: tech@addis-taxi.com
- **Payment Issues**: Chapa Support - support@chapa.co
- **Firebase Issues**: Firebase Support Console
- **Emergency Hotline**: +251911234567

---

## ✅ Launch Checklist

Final checks before going live:

- [ ] All environment variables set correctly
- [ ] SSL certificates installed and working
- [ ] Database indexes created
- [ ] Firebase push notifications tested
- [ ] Chapa payments tested (test mode → production)
- [ ] All frontend apps deployed
- [ ] Backend deployed and running
- [ ] DNS records configured
- [ ] Monitoring and alerts configured
- [ ] Backup system tested
- [ ] Admin account created
- [ ] Test rides completed successfully
- [ ] Emergency procedures documented
- [ ] Team trained on admin panel
- [ ] Support channels ready
- [ ] Marketing materials prepared

---

**🎉 Congratulations! Your Addis Taxi platform is ready for production!**

For ongoing support and updates, refer to the [ARCHITECTURE.md](./ARCHITECTURE.md) and [CODE_REVIEW_REPORT.md](./CODE_REVIEW_REPORT.md) documents.
