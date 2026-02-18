# Makeplus Portfolio - Frontend Developer API Documentation

## 📌 Backend Status: ✅ PRODUCTION READY

**Last Updated:** February 6, 2026  
**Backend Version:** 1.0.0  
**Status:** Fully deployed and operational

---

## 🌐 API Base URL

```
Production: https://wemakeplus.com
Local Dev:  http://localhost:3000
```

**All API endpoints should be prefixed with:** `/api`

---

## 🔐 Authentication

The backend uses **JWT (JSON Web Tokens)** for admin authentication.

### How Authentication Works:
1. Admin logs in via `POST /api/admin/login`
2. Server returns a JWT token in the response
3. Include this token in subsequent requests: `Authorization: Bearer <token>`
4. Token expires after 30 days

### CORS Configuration:
The backend is configured to accept requests from:
- `https://wemakeplus.com` (Production)
- `https://www.wemakeplus.com` (Production with www)
- `http://localhost:3000` (Local Development)
- `http://localhost:5173` (Local Development - Vite)

---

## 📡 API Endpoints

### 🟢 Public Endpoints (No Authentication Required)

#### 1. Health Check
Check if the API is operational.

```http
GET /api/health
```

**Response:**
```json
{
  "success": true,
  "message": "API is running...",
  "timestamp": "2026-02-06T10:30:00.000Z",
  "environment": "production"
}
```

---

#### 2. Submit Contact Form
Submit a contact form from the website.

```http
POST /api/contact
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Ahmed Benali",
  "email": "ahmed@example.com",
  "phone": "+213 555 123 456",
  "company": "Tech Company",
  "subject": "Event Organization Request",
  "message": "Hello, I would like to organize an event with Makeplus.",
  "language": "fr"
}
```

**Validation Rules:**
- `name`: Required, 2-100 characters
- `email`: Required, valid email format
- `phone`: Optional, 10-20 characters
- `company`: Optional, max 100 characters
- `subject`: Required, 5-200 characters
- `message`: Required, 10-2000 characters
- `language`: Optional, either "fr" or "en" (default: "en")

**Response (Success):**
```json
{
  "success": true,
  "message": "Contact form submitted successfully. We'll get back to you soon!"
}
```

**Note:** 
- An email notification is sent to the admin
- An auto-reply is sent to the user in their selected language
- Rate limited to 5 requests per 15 minutes per IP

---

#### 3. Get Website Statistics
Retrieve statistics displayed on the website (events, satisfied clients, etc.).

```http
GET /api/content/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "internationalCongress": {
      "value": 15,
      "labelFr": "Congrés Internationale",
      "labelEn": "International Congress"
    },
    "symposium": {
      "value": 30,
      "labelFr": "Symposium",
      "labelEn": "Symposium"
    },
    "satisfiedCompanies": {
      "value": 35,
      "labelFr": "Societé satisfait",
      "labelEn": "Satisfied Companies"
    }
  }
}
```

---

#### 4. Get Portfolio Videos
Retrieve all published portfolio videos (YouTube URLs).

```http
GET /api/content/videos
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65abc123...",
      "title": "Event Showreel 2024",
      "youtubeUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "thumbnail": "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
      "description": "Our best events compilation",
      "category": "showreel",
      "duration": "3:24",
      "order": 1,
      "isActive": true,
      "createdAt": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

**Video Object Fields:**
- `_id`: Unique identifier
- `title`: Video title
- `youtubeUrl`: Full YouTube video URL
- `thumbnail`: Auto-generated YouTube thumbnail URL
- `description`: Video description (optional)
- `category`: Video category (e.g., "showreel", "event", "corporate")
- `duration`: Video duration (e.g., "3:24")
- `order`: Display order (lower numbers appear first)
- `isActive`: Whether video is published
- `createdAt`: Upload timestamp

**Note:** Only active videos are returned via public endpoint.

---

#### 5. Get Partner Logos
Retrieve all partner company logos (base64 encoded).

```http
GET /api/content/partners
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65def456...",
      "name": "Company Name",
      "logo": "data:image/png;base64,iVBORw0KGgoAAAANS...",
      "website": "https://example.com",
      "order": 1,
      "isActive": true,
      "createdAt": "2024-02-01T14:30:00.000Z"
    }
  ]
}
```

**Partner Object Fields:**
- `_id`: Unique identifier
- `name`: Partner company name
- `logo`: Base64 encoded image (ready to use with `<img>` tag)
- `website`: Partner website URL (optional)
- `order`: Display order
- `isActive`: Whether partner is published
- `createdAt`: Upload timestamp

**Usage Example (React):**
```jsx
<img src={partner.logo} alt={partner.name} />
```

---

### 🔒 Admin Endpoints (Authentication Required)

All admin endpoints require a valid JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

#### 🔑 Authentication Endpoints

##### Login
```http
POST /api/admin/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "admin@makeplus.com",
  "password": "YourSecurePassword"
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "admin": {
      "_id": "65abc789...",
      "name": "Admin Name",
      "email": "admin@makeplus.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Note:** 
- Rate limited to 5 login attempts per 15 minutes per IP
- Store the token securely (localStorage, httpOnly cookie, etc.)

---

##### Get Current Admin Profile
```http
GET /api/admin/me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "65abc789...",
    "name": "Admin Name",
    "email": "admin@makeplus.com",
    "role": "admin",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

##### Logout
```http
POST /api/admin/logout
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

#### 📊 Statistics Management

##### Get Statistics (Admin View)
```http
GET /api/admin/stats
Authorization: Bearer <token>
```

**Response:** Same format as public stats endpoint.

---

##### Update Statistics
```http
PUT /api/admin/stats
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "internationalCongress": {
    "value": 20,
    "labelFr": "Congrés Internationale",
    "labelEn": "International Congress"
  },
  "symposium": {
    "value": 35,
    "labelFr": "Symposium",
    "labelEn": "Symposium"
  },
  "satisfiedCompanies": {
    "value": 40,
    "labelFr": "Societé satisfait",
    "labelEn": "Satisfied Companies"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": { /* updated stats object */ }
}
```

---

#### 🎥 Video Management

##### Get All Videos (Admin)
```http
GET /api/admin/videos
Authorization: Bearer <token>
```

**Response:** Returns all videos (including inactive ones).

---

##### Get Single Video
```http
GET /api/admin/videos/:id
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": { /* video object */ }
}
```

---

##### Create Video
```http
POST /api/admin/videos
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Event Showreel 2024",
  "youtubeUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "description": "Our best events compilation",
  "category": "showreel",
  "isActive": true
}
```

**Validation Rules:**
- `title`: Required, 3-200 characters
- `youtubeUrl`: Required, valid YouTube URL
- `description`: Optional, max 1000 characters
- `category`: Optional, max 50 characters
- `isActive`: Optional, boolean (default: true)

**Response:**
```json
{
  "success": true,
  "data": { /* created video object */ }
}
```

**Note:** 
- YouTube video duration and thumbnail are auto-extracted
- Video order is auto-assigned (last position)

---

##### Update Video
```http
PUT /api/admin/videos/:id
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:** Same as create video.

---

##### Delete Video
```http
DELETE /api/admin/videos/:id
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Video deleted successfully"
}
```

---

##### Reorder Videos
```http
PUT /api/admin/videos/reorder
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "videoIds": ["video_id_1", "video_id_2", "video_id_3"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Videos reordered successfully"
}
```

**Note:** Array order determines display order (index 0 = order 1).

---

#### 🤝 Partner Management

##### Get All Partners (Admin)
```http
GET /api/admin/partners
Authorization: Bearer <token>
```

**Response:** Returns all partners (including inactive ones).

---

##### Get Single Partner
```http
GET /api/admin/partners/:id
Authorization: Bearer <token>
```

---

##### Create Partner
```http
POST /api/admin/partners
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `name`: Partner company name (required)
- `website`: Partner website URL (optional)
- `logo`: Image file (required, max 5MB, PNG/JPG/JPEG)
- `isActive`: "true" or "false" (optional, default: true)

**Response:**
```json
{
  "success": true,
  "data": { /* created partner object with base64 logo */ }
}
```

**Image Processing:**
- Images are automatically resized to max 800x800px
- Converted to PNG format
- Stored as base64 in database

---

##### Update Partner
```http
PUT /api/admin/partners/:id
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:** Same as create (logo is optional on update).

---

##### Delete Partner
```http
DELETE /api/admin/partners/:id
Authorization: Bearer <token>
```

---

##### Reorder Partners
```http
PUT /api/admin/partners/reorder
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "partnerIds": ["partner_id_1", "partner_id_2", "partner_id_3"]
}
```

---

#### 📧 Contact Submissions Management

##### Get All Contact Submissions
```http
GET /api/admin/contacts?page=1&limit=20&status=unread
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)
- `status`: Filter by status: "unread", "read", "responded" (optional)
- `search`: Search in name, email, company, subject, message (optional)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65ghi123...",
      "name": "Ahmed Benali",
      "email": "ahmed@example.com",
      "phone": "+213 555 123 456",
      "company": "Tech Company",
      "subject": "Event Organization Request",
      "message": "Hello, I would like to organize an event...",
      "language": "fr",
      "status": "unread",
      "submittedAt": "2024-02-05T15:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 98,
    "itemsPerPage": 20
  }
}
```

---

##### Get Contact Statistics
```http
GET /api/admin/contacts/stats/summary
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "unread": 12,
    "read": 88,
    "responded": 50,
    "today": 5,
    "thisWeek": 23,
    "thisMonth": 67
  }
}
```

---

##### Get Single Contact Submission
```http
GET /api/admin/contacts/:id
Authorization: Bearer <token>
```

**Note:** Automatically marks submission as "read" when retrieved.

---

##### Update Contact Status
```http
PUT /api/admin/contacts/:id/status
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "responded"
}
```

**Valid Status Values:** "unread", "read", "responded"

---

##### Delete Contact Submission
```http
DELETE /api/admin/contacts/:id
Authorization: Bearer <token>
```

---

## ⚠️ Error Handling

The API uses consistent error responses:

### Error Response Format:
```json
{
  "success": false,
  "error": "Error message here"
}
```

### Common HTTP Status Codes:

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Request completed successfully |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Validation error, missing fields |
| 401 | Unauthorized | Invalid or missing JWT token |
| 403 | Forbidden | Valid token but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |

### Validation Errors:
```json
{
  "success": false,
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    },
    {
      "field": "name",
      "message": "Name is required"
    }
  ]
}
```

---

## 🚦 Rate Limiting

To prevent abuse, certain endpoints have rate limits:

| Endpoint | Limit |
|----------|-------|
| `POST /api/contact` | 5 requests per 15 minutes per IP |
| `POST /api/admin/login` | 5 requests per 15 minutes per IP |

**Rate Limit Response:**
```json
{
  "success": false,
  "error": "Too many requests, please try again later"
}
```

**Rate Limit Headers:**
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Timestamp when limit resets

---

## 🔧 Environment & Configuration

### Backend Tech Stack:
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Authentication:** JWT (jsonwebtoken)
- **File Processing:** Sharp (image optimization)
- **Email Service:** Nodemailer
- **Hosting:** Vercel (serverless functions)

### Security Features:
- ✅ Helmet.js (security headers)
- ✅ CORS protection
- ✅ Rate limiting
- ✅ JWT authentication
- ✅ Input validation & sanitization
- ✅ XSS protection
- ✅ SQL injection protection (via Mongoose)
- ✅ Password hashing (bcrypt)

---

## 📝 Best Practices for Frontend Integration

### 1. Error Handling
Always handle errors gracefully:

```javascript
try {
  const response = await fetch(`${API_BASE_URL}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    // Handle API errors
    throw new Error(data.error || 'Something went wrong');
  }
  
  // Success!
  console.log(data);
} catch (error) {
  console.error('Error:', error.message);
  // Show user-friendly error message
}
```

### 2. Authentication Token Management
Store and use JWT tokens securely:

```javascript
// After login
localStorage.setItem('authToken', data.token);

// For authenticated requests
const token = localStorage.getItem('authToken');
fetch(`${API_BASE_URL}/api/admin/videos`, {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});

// On logout
localStorage.removeItem('authToken');
```

### 3. Image Display (Partners)
Partners logos are base64 encoded and ready to use:

```jsx
{partners.map(partner => (
  <img 
    key={partner._id}
    src={partner.logo} 
    alt={partner.name}
    loading="lazy"
  />
))}
```

### 4. YouTube Video Embedding
Convert YouTube URLs to embed format:

```javascript
function getYouTubeEmbedUrl(url) {
  const videoId = url.split('v=')[1]?.split('&')[0];
  return `https://www.youtube.com/embed/${videoId}`;
}

// Usage
<iframe 
  src={getYouTubeEmbedUrl(video.youtubeUrl)}
  title={video.title}
  allowFullScreen
/>
```

### 5. Loading States & Caching
Implement loading states and cache data when appropriate:

```javascript
const [videos, setVideos] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  async function fetchVideos() {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/content/videos`);
      const data = await response.json();
      setVideos(data.data);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  }
  
  fetchVideos();
}, []);
```

---

## 🧪 Testing

A Postman collection is available in the repository: `postman_collection.json`

**To use:**
1. Import the collection into Postman
2. Set the `base_url` variable to the API URL
3. Login via the "Admin Login" request (stores token automatically)
4. Test all endpoints

---

## 📞 Support & Contact

For backend issues or questions:
- Check the main `README.md` for setup instructions
- Review this documentation carefully
- Test endpoints using the Postman collection
- Contact the backend team if issues persist

---

## 🎯 Quick Start Checklist for Frontend Developers

- [ ] Save API base URL: `https://wemakeplus.com/api`
- [ ] Test health check: `GET /api/health`
- [ ] Test contact form submission: `POST /api/contact`
- [ ] Fetch statistics: `GET /api/content/stats`
- [ ] Fetch videos: `GET /api/content/videos`
- [ ] Fetch partners: `GET /api/content/partners`
- [ ] Implement admin login flow
- [ ] Handle JWT token storage
- [ ] Implement error handling
- [ ] Test rate limiting behavior
- [ ] Import Postman collection for testing

---

**Documentation Version:** 1.0.0  
**Last Updated:** February 6, 2026  
**Backend Status:** ✅ Production Ready
