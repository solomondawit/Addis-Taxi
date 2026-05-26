# 🔒 Security Fix Action Plan

**Priority**: 🔴 **CRITICAL**  
**Timeline**: Must complete before production  
**Status**: Ready for implementation

---

## 📋 Quick Reference

| Issue | Severity | Effort | Time | Status |
|-------|----------|--------|------|--------|
| JWT Secret | 🔴 CRITICAL | 15 min | 15 min | ⏳ |
| httpOnly Cookies | 🔴 CRITICAL | 2 hours | 2 hrs | ⏳ |
| Rate Limiting | 🔴 CRITICAL | 1 hour | 1 hr | ⏳ |
| CORS Restriction | 🔴 CRITICAL | 30 min | 30 min | ⏳ |
| HTTPS Enforcement | 🔴 CRITICAL | 1 hour | 1 hr | ⏳ |
| Token Blacklist | 🔴 CRITICAL | 2 hours | 2 hrs | ⏳ |
| Strong Passwords | 🔴 CRITICAL | 1 hour | 1 hr | ⏳ |
| Input Sanitization | 🔴 CRITICAL | 1.5 hours | 1.5 hrs | ⏳ |
| **TOTAL** | | | **11 hours** | |

---

## 🚀 Implementation Steps

### STEP 1: Fix JWT Secret (15 minutes)

**File**: `backend/.env`

**Current**:
```
JWT_SECRET=addis_taxi_super_secret_jwt_2024
```

**Action**:
```bash
# Generate new secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Output Example**:
```
a7f3c9e2b1d4f6a8c5e9b2d7f1a4c8e3b6d9f2a5c8e1b4d7f0a3c6e9b2d5f8
```

**Update .env**:
```
JWT_SECRET=a7f3c9e2b1d4f6a8c5e9b2d7f1a4c8e3b6d9f2a5c8e1b4d7f0a3c6e9b2d5f8
```

**Verify**: Restart backend and test login

---

### STEP 2: Implement httpOnly Cookies (2 hours)

**Files to Update**:
- `backend/src/routes/auth.js`
- `backend/src/middleware/auth.js`
- `admin-panel/src/lib/api.js`
- `driver-app/src/lib/api.js`
- `passenger-app/src/lib/api.js`

**Backend Changes**:

**File**: `backend/src/routes/auth.js`
```javascript
// After successful login, replace token response with:
res.cookie('token', jwtToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000  // 7 days
});

res.json({
  success: true,
  user: { id: user._id, name: user.name, role: user.role }
  // Don't send token in response
});
```

**File**: `backend/src/middleware/auth.js`
```javascript
function verifyToken(req, res, next) {
  try {
    // Get token from cookie instead of header
    const token = req.cookies.token;
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}
```

**Frontend Changes**:

**File**: `admin-panel/src/lib/api.js`
```javascript
// Update API client to use cookies
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true  // Include cookies in requests
});

// Remove manual token handling
// Delete: localStorage.getItem('token')
// Delete: headers['Authorization'] = `Bearer ${token}`
```

**Installation**:
```bash
cd backend
npm install cookie-parser
```

**Backend Update**:
```javascript
const cookieParser = require('cookie-parser');
app.use(cookieParser());
```

---

### STEP 3: Implement Rate Limiting (1 hour)

**File**: `backend/src/server.js`

**Installation**:
```bash
npm install express-rate-limit
```

**Implementation**:
```javascript
const rateLimit = require('express-rate-limit');

// General API limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,  // 100 requests per window
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false
});

// Strict limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,  // 5 attempts per 15 minutes
  skipSuccessfulRequests: true,
  message: 'Too many login attempts, please try again later'
});

// Apply limiters
app.use('/api/', limiter);
app.post('/api/auth/login', authLimiter, loginHandler);
app.post('/api/auth/register', authLimiter, registerHandler);
```

**Test**:
```bash
# Try making 6 requests to /api/auth/login
# Should get rate limit error on 6th request
```

---

### STEP 4: Restrict CORS (30 minutes)

**File**: `backend/src/server.js`

**Current**:
```javascript
app.use(cors());  // ❌ Allows all origins
```

**Update**:
```javascript
const allowedOrigins = [
  'http://localhost:5173',  // Passenger
  'http://localhost:5174',  // Driver
  'http://localhost:5175',  // Admin
  process.env.PASSENGER_URL,
  process.env.DRIVER_URL,
  process.env.ADMIN_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**Update .env**:
```
PASSENGER_URL=https://passenger.addistax.com
DRIVER_URL=https://driver.addistax.com
ADMIN_URL=https://admin.addistax.com
```

---

### STEP 5: Enforce HTTPS (1 hour)

**File**: `backend/src/server.js`

**Installation**:
```bash
npm install helmet
```

**Implementation**:
```javascript
const helmet = require('helmet');

// Add security headers
app.use(helmet());

// Redirect HTTP to HTTPS in production
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

**Update .env**:
```
NODE_ENV=production
```

---

### STEP 6: Implement Token Blacklist (2 hours)

**Installation**:
```bash
npm install redis
```

**File**: `backend/src/utils/tokenBlacklist.js` (new file)
```javascript
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379
});

client.on('error', (err) => console.error('Redis error:', err));

async function blacklistToken(token, expiresIn) {
  return new Promise((resolve, reject) => {
    client.setex(`blacklist_${token}`, expiresIn, 'true', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

async function isTokenBlacklisted(token) {
  return new Promise((resolve, reject) => {
    client.get(`blacklist_${token}`, (err, result) => {
      if (err) reject(err);
      else resolve(!!result);
    });
  });
}

module.exports = { blacklistToken, isTokenBlacklisted };
```

**File**: `backend/src/routes/auth.js`
```javascript
const { blacklistToken } = require('../utils/tokenBlacklist');

// Add logout endpoint
router.post('/logout', verifyToken, async (req, res) => {
  try {
    const token = req.cookies.token;
    const decoded = jwt.decode(token);
    const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);
    
    await blacklistToken(token, expiresIn);
    
    res.clearCookie('token');
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
});
```

**File**: `backend/src/middleware/auth.js`
```javascript
const { isTokenBlacklisted } = require('../utils/tokenBlacklist');

async function verifyToken(req, res, next) {
  try {
    const token = req.cookies.token;
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Check if token is blacklisted
    if (await isTokenBlacklisted(token)) {
      return res.status(401).json({ error: 'Token has been revoked' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}
```

---

### STEP 7: Enforce Strong Passwords (1 hour)

**Installation**:
```bash
npm install password-validator
```

**File**: `backend/src/routes/auth.js`
```javascript
const PasswordValidator = require('password-validator');

const schema = new PasswordValidator();
schema
  .isLength({ min: 12, max: 128 })
  .has().uppercase()
  .has().lowercase()
  .has().digits()
  .has().symbols()
  .not().spaces();

// Update register validation
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').custom(value => {
    if (!schema.validate(value)) {
      throw new Error(
        'Password must be 12+ characters with uppercase, lowercase, numbers, and symbols'
      );
    }
    return true;
  }),
  body('name').trim().notEmpty(),
  body('phone').trim().notEmpty()
], async (req, res) => {
  // ... rest of handler
});
```

---

### STEP 8: Add Input Sanitization (1.5 hours)

**Installation**:
```bash
npm install express-mongo-sanitize xss-clean
```

**File**: `backend/src/server.js`
```javascript
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

// Add after other middleware
app.use(mongoSanitize());  // Prevent NoSQL injection
app.use(xss());  // Prevent XSS attacks
```

**File**: `backend/src/routes/auth.js`
```javascript
const { body } = require('express-validator');

router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 12 }),
  body('name').trim().escape().notEmpty(),
  body('phone').trim().escape().notEmpty(),
  body('role').isIn(['passenger', 'driver', 'admin'])
], async (req, res) => {
  // ... handler
});
```

---

## ✅ Verification Checklist

After implementing all fixes:

- [ ] JWT secret is strong and random
- [ ] Tokens stored in httpOnly cookies
- [ ] Rate limiting active on auth endpoints
- [ ] CORS restricted to allowed origins
- [ ] HTTPS enforced in production
- [ ] Token blacklist working on logout
- [ ] Password validation enforced
- [ ] Input sanitization active
- [ ] All tests passing
- [ ] No security warnings in console
- [ ] Manual security testing completed
- [ ] Third-party security audit passed

---

## 🧪 Testing Commands

```bash
# Test JWT secret
echo $JWT_SECRET

# Test rate limiting
for i in {1..10}; do curl -X POST http://localhost:5000/api/auth/login; done

# Test CORS
curl -H "Origin: http://evil.com" http://localhost:5000/api/rides

# Test HTTPS redirect
curl -I http://localhost:5000/api/rides

# Test token blacklist
# 1. Login and get token
# 2. Logout
# 3. Try using old token (should fail)

# Test password validation
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"weak","name":"Test","phone":"123"}'
```

---

## 📊 Implementation Timeline

```
Week 1:
├─ Day 1: JWT Secret + Rate Limiting
├─ Day 2: CORS + HTTPS
├─ Day 3: httpOnly Cookies
└─ Day 4: Token Blacklist

Week 2:
├─ Day 1: Strong Passwords
├─ Day 2: Input Sanitization
├─ Day 3: Testing & Verification
└─ Day 4: Security Audit

Week 3:
├─ Day 1: Fix audit findings
├─ Day 2: Performance testing
├─ Day 3: Load testing
└─ Day 4: Production deployment
```

---

## 📞 Support

**Questions?** Check the CODE_REVIEW_REPORT.md for detailed explanations.

**Need help?** Contact the development team or security consultant.

**Ready to deploy?** Run the verification checklist above.

---

**All critical security issues must be fixed before production deployment! 🔒**
