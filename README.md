# JodeTx Backend API - Service Management Dashboard

Complete Express.js backend with JWT authentication, MongoDB integration, and third-party API services for service management dashboard.

## Features

### 🔐 Authentication System
- **JWT Authentication**: Secure login/registration with token-based auth
- **User Management**: Role-based access control (user/admin)
- **Session Management**: Secure token validation and expiration

### 🔧 Service Management
- **Manual Service Checks**: Form-based service verification
- **Third-party API Integration**: IFSC, Pincode, GSTIN, Air Quality, Holidays
- **Service History**: Track all service checks per user
- **API Logging**: Comprehensive request/response logging

### 📊 Dashboard Features
- **Logs Management**: View all API logs with filtering
- **Date Filtering**: Filter logs by date range, endpoint, method
- **Export Functionality**: Download logs in Excel/CSV format
- **Pagination**: Efficient data loading with pagination

### 🛡️ Security & Performance
- **Rate Limiting**: Built-in protection against abuse
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Structured error responses
- **Security Headers**: Helmet.js security middleware

## Installation

```bash
npm install
```

## Environment Setup

Create a `.env` file:

```env
PORT=3030
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
NODE_ENV=development

# Third-party API Keys
GSTIN_API_KEY=your_gstin_api_key_here
OPENAQ_API_KEY=your_openaq_api_key_here

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure_2024
JWT_EXPIRE=7d

# Rate limiting
RATE_LIMIT_WINDOW_MS=3600000
RATE_LIMIT_MAX_REQUESTS=100
```

## Running the Application

```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### 🔐 Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}
```

#### Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer <token>
```

### 🔧 Service Management Endpoints

#### Manual Service Check
```
POST /api/services/check
Authorization: Bearer <token>
Content-Type: application/json

{
  "serviceType": "pincode",
  "value": "110001"
}

// For air-quality
{
  "serviceType": "air-quality",
  "value": "Delhi",
  "additionalData": {
    "city": "Delhi",
    "country": "IN",
    "limit": 5
  }
}

// For holidays
{
  "serviceType": "holidays",
  "value": "2025",
  "additionalData": {
    "year": "2025",
    "country": "IN"
  }
}
```

#### Get Service History
```
GET /api/services/history?page=1&limit=10&serviceType=pincode
Authorization: Bearer <token>
```

### 📊 Logs Management Endpoints

#### Get All Logs (Admin/User)
```
GET /api/logs?startDate=2024-01-01&endDate=2024-12-31&page=1&limit=10
Authorization: Bearer <token>
```

#### Export Logs to Excel
```
GET /api/logs/export/excel?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>
```

#### Export Logs to CSV
```
GET /api/logs/export/csv?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>
```

### 🌐 Third-party API Endpoints (Public)

#### Pincode Lookup
```
GET /api/pincode/110001
```

#### IFSC Code Lookup
```
GET /api/ifsc/SBIN0000001
```

#### GSTIN Verification
```
GET /api/gstin/29AABCU9603R1ZX
```

#### Air Quality Data
```
GET /api/air-quality?city=Delhi&country=IN&limit=5
```

#### Public Holidays
```
GET /api/holidays/2025/IN
```

#### Health Check
```
GET /api/health
```

## Response Formats

### Success Response
```json
{
  "success": true,
  "data": {},
  "responseTime": "123ms"
}
```

### Authentication Response
```json
{
  "success": true,
  "token": "jwt_token_here",
  "data": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

### Paginated Response
```json
{
  "success": true,
  "count": 10,
  "total": 100,
  "pagination": {
    "page": 1,
    "limit": 10,
    "pages": 10
  },
  "data": []
}
```

## Frontend Integration

### Authentication Flow
1. Register/Login to get JWT token
2. Store token in localStorage/sessionStorage
3. Include token in Authorization header: `Bearer <token>`
4. Handle token expiration and refresh

### Dashboard Features
- **Login/Registration Forms**: User authentication
- **Service Check Form**: Manual service verification
- **Logs Table**: Display API logs with filtering
- **Export Buttons**: Download logs in Excel/CSV
- **Date Pickers**: Filter logs by date range

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (user/admin),
  isActive: Boolean,
  createdAt: Date
}
```

### ApiLog Model
```javascript
{
  endpoint: String,
  method: String,
  requestData: Mixed,
  responseData: Mixed,
  statusCode: Number,
  responseTime: Number,
  ipAddress: String,
  userAgent: String,
  timestamp: Date
}
```

## Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Tokens**: Secure token generation and validation
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: express-validator for request validation
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers middleware

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **jsonwebtoken**: JWT token handling
- **bcryptjs**: Password hashing
- **express-validator**: Input validation
- **axios**: HTTP client for third-party APIs
- **xlsx**: Excel file generation
- **@json2csv/plainjs**: CSV file generation
- **cors**: Cross-origin resource sharing
- **helmet**: Security middleware
- **morgan**: HTTP request logging
- **express-rate-limit**: Rate limiting

## Task Compliance ✅

This backend fully implements the **Multi Service Management Dashboard** requirements:

- ✅ **Authentication**: JWT-based login/registration
- ✅ **Employee Management**: Manual service check forms
- ✅ **MongoDB Logging**: All service checks saved to database
- ✅ **Frontend Interface Ready**: APIs for tabular data display
- ✅ **Date Filtering**: Filter logs by creation date
- ✅ **Export Functionality**: Excel/CSV download of filtered data
- ✅ **Recommended Stack**: Node.js + MongoDB + JWT
