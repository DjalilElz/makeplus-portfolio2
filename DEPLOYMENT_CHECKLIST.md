# 🚀 Deployment Checklist - MakePlus Portfolio

Complete these steps in order to deploy your portfolio to cPanel.

## Phase 1: Local Testing ✓ (Complete Before Deployment)

### 1. Start Backend Server
```bash
cd "e:\makeplusportfolio2\makeplus portfolio"
node server.js
```

**Expected output:**
```
✅ MongoDB Connected: cluster0.olhhoyt.mongodb.net
🚀 Server running on port 3000
```

### 2. Serve Frontend Locally
```bash
# Option A: Use VS Code Live Server
Right-click public/index.html → "Open with Live Server"

# Option B: Use Python HTTP Server
cd "e:\makeplusportfolio2\makeplus portfolio\public"
python -m http.server 5173
```

### 3. Run API Tests
Open browser console (F12) and run:
```javascript
runAPITests()
```

**All 5 tests should pass:**
- ✅ Health Check
- ✅ Get Videos
- ✅ Get Partners
- ✅ Get Stats
- ✅ Contact Form Validation

### 4. Manual Testing
- [ ] Videos section loads and displays correctly
- [ ] Partner logos scroll infinitely
- [ ] Statistics show correct numbers
- [ ] Contact form validates input
- [ ] Contact form shows success message on submit
- [ ] Contact form shows error messages for invalid data
- [ ] Language switch works (EN/FR)

---

## Phase 2: Build Admin Dashboard

```bash
cd "e:\makeplusportfolio2\makeplus portfolio\admin-dashboard"
npm install
npm run build
```

**Verify:**
- [ ] `admin-dashboard/dist/` folder created
- [ ] `dist/index.html` exists
- [ ] `dist/assets/` folder contains JS and CSS files

---

## Phase 3: Push to GitHub

```bash
cd "e:\makeplusportfolio2\makeplus portfolio"
git push origin master
```

**Verify on GitHub:**
- [ ] All files uploaded
- [ ] INTEGRATION_COMPLETE.md visible
- [ ] Latest commit message shows integration enhancements

---

## Phase 4: Prepare Files for cPanel Upload

### Create Upload Packages

#### Backend Package
Files to upload to cPanel Node.js app directory:
```
✓ server.js
✓ package.json
✓ .env (update URLs after upload!)
✓ models/ (all 5 model files)
✓ middleware/ (auth.js)
✓ uploads/ (create empty folder)
```

**DO NOT UPLOAD:**
- node_modules/ (will be installed via cPanel Terminal)
- .git/
- public/ (goes to public_html)
- admin-dashboard/ (built version goes to public_html/admin)

#### Frontend Package
Upload to `/public_html/`:
```
✓ index.html
✓ css/
✓ js/ (including new api-service.js and api-tests.js)
✓ assets/
```

#### Admin Package
Upload `/admin-dashboard/dist/` contents to `/public_html/admin/`:
```
✓ index.html
✓ assets/
```

---

## Phase 5: cPanel Setup

### Step 1: Upload Files via File Manager

1. **Backend Files**
   - Navigate to `/home/username/` or create `/home/username/makeplus-api/`
   - Upload: server.js, package.json, .env, models/, middleware/
   - Create empty `uploads/` folder

2. **Frontend Files**
   - Navigate to `/public_html/`
   - Upload all contents from `/public/` folder
   - Verify index.html is in root of public_html

3. **Admin Dashboard Files**
   - Navigate to `/public_html/admin/` (create if needed)
   - Upload all contents from `/admin-dashboard/dist/`
   - Verify index.html is in `/public_html/admin/`

### Step 2: Setup Node.js App

1. Go to cPanel → **Setup Node.js App**
2. Click **Create Application**
3. Configure:
   ```
   Node.js version: 20.x or latest
   Application mode: Production
   Application root: makeplus-api (or your chosen folder)
   Application URL: wemakeplus.com
   Application startup file: server.js
   ```
4. Click **Create**

### Step 3: Install Dependencies

1. Click **Open Terminal** button next to your Node.js app
2. Run:
   ```bash
   npm install
   ```
3. Wait for all packages to install

### Step 4: Update Environment Variables

**IMPORTANT:** Update `.env` file with production URLs

```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://elaziziabdeldjalil_db_user:Qugb4h9wfzmb18ZF@cluster0.olhhoyt.mongodb.net/makeplus
JWT_SECRET=makeplus-super-secret-jwt-key-change-in-production-2024
PORT=3000
FRONTEND_URL=https://wemakeplus.com
ADMIN_URL=https://wemakeplus.com/admin
```

### Step 5: Configure Reverse Proxy

Create/edit `.htaccess` in `/public_html/`:

```apache
RewriteEngine On

# Proxy API requests to Node.js app
RewriteCond %{REQUEST_URI} ^/api/
RewriteRule ^api/(.*)$ http://127.0.0.1:3000/api/$1 [P,L]

# Admin dashboard routing
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_URI} ^/admin
RewriteRule ^admin/(.*)$ /admin/index.html [L]

# Frontend routing
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ /index.html [L]
```

### Step 6: Start Node.js App

1. Return to **Setup Node.js App** in cPanel
2. Find your application
3. Click **Start** or **Restart**
4. Verify status shows "Running"

### Step 7: SSL Setup

1. Go to cPanel → **SSL/TLS Status**
2. Check `wemakeplus.com` and `www.wemakeplus.com`
3. Click **Run AutoSSL**
4. Wait for SSL certificates to be issued
5. Verify HTTPS works: https://wemakeplus.com

---

## Phase 6: Production Testing

### Frontend Tests
Visit: https://wemakeplus.com

- [ ] Page loads without errors
- [ ] Open browser console (F12)
- [ ] Should see: `✅ API Service initialized with base URL: https://wemakeplus.com/api`
- [ ] Run: `runAPITests()` in console
- [ ] All 5 tests should pass
- [ ] Videos load and display
- [ ] Partners scroll smoothly
- [ ] Statistics show correct values
- [ ] No CORS errors in console

### Contact Form Test
- [ ] Fill form with valid data
- [ ] Submit
- [ ] Should see green success message
- [ ] Form should reset after 3 seconds
- [ ] Check MongoDB Atlas or admin dashboard for submission

### Admin Dashboard Test
Visit: https://wemakeplus.com/admin

- [ ] Login page loads
- [ ] Enter admin credentials
- [ ] Should redirect to dashboard
- [ ] Can view videos, partners, stats, contacts
- [ ] Can add/edit/delete content
- [ ] No CORS errors in console

---

## Phase 7: Create Admin User

If you haven't created an admin user yet:

### Option 1: Via Script (Recommended)
```bash
# In cPanel Terminal (in Node.js app directory)
node scripts/createAdmin.js
```

Follow prompts to create admin account.

### Option 2: Via MongoDB Atlas
1. Go to MongoDB Atlas: https://cloud.mongodb.com/
2. Navigate to: cluster0 → Collections → makeplus → admins
3. Click **Insert Document**
4. Use this structure:
```json
{
  "email": "admin@wemakeplus.com",
  "password": "$2a$12$[hashed_password]",
  "firstName": "Admin",
  "lastName": "User",
  "role": "super_admin",
  "active": true,
  "createdAt": { "$date": "2025-01-15T00:00:00.000Z" },
  "updatedAt": { "$date": "2025-01-15T00:00:00.000Z" }
}
```

**Note:** Password must be bcrypt hashed. Use the script method instead.

---

## Troubleshooting

### Backend Won't Start
**Check:**
- [ ] Node.js version is 18+ (run `node -v` in Terminal)
- [ ] All dependencies installed (`npm install` completed)
- [ ] `.env` file has correct MongoDB URI
- [ ] Port 3000 is not in use
- [ ] Check app logs in cPanel Node.js App interface

**Fix:**
```bash
# In cPanel Terminal
npm install
# Check logs
tail -f logs/app.log
```

### CORS Errors
**Symptoms:**
```
Access to fetch at 'https://wemakeplus.com/api/...' from origin 
'https://wemakeplus.com' has been blocked by CORS policy
```

**Fix:**
1. Open `.env` file
2. Update FRONTEND_URL and ADMIN_URL to match exact domains
3. Restart Node.js app in cPanel
4. Clear browser cache

### API Returns 404
**Check:**
- [ ] Node.js app is running (check status in cPanel)
- [ ] `.htaccess` reverse proxy is configured correctly
- [ ] Port 3000 is accessible from Apache
- [ ] Firewall allows connection between Apache and Node.js

**Fix:**
```bash
# Test API directly in Terminal
curl http://127.0.0.1:3000/api/health

# Should return:
{"success":true,"message":"API is running"}
```

### Videos/Partners Not Loading
**Check:**
- [ ] MongoDB Atlas connection is working
- [ ] Data exists in collections (check via Atlas dashboard)
- [ ] API endpoints return data: Test in browser console
  ```javascript
  await ApiService.getVideos()
  await ApiService.getPartners()
  ```

**Fix:**
1. Login to admin dashboard
2. Add sample videos and partners
3. Make sure `active` is set to `true`
4. Clear browser cache and reload

### Contact Form Not Submitting
**Check:**
- [ ] Form validation passes (check console for errors)
- [ ] API endpoint `/api/contact` is accessible
- [ ] MongoDB `contacts` collection allows writes
- [ ] No rate limiting (max 5 per 15 minutes)

**Test:**
```javascript
// In browser console
await ApiService.submitContact({
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  message: "This is a test message for debugging purposes"
})
```

### Admin Dashboard Won't Login
**Check:**
- [ ] Admin user exists in database
- [ ] Email and password are correct
- [ ] JWT_SECRET in `.env` matches what was used to create admin
- [ ] No CORS errors preventing login request

**Fix:**
```bash
# Reset admin password
node scripts/resetAdminPassword.js
```

---

## Success Criteria ✅

Your deployment is successful when:

- ✅ Frontend loads at https://wemakeplus.com
- ✅ Backend API responds at https://wemakeplus.com/api/health
- ✅ Admin dashboard loads at https://wemakeplus.com/admin
- ✅ All API tests pass (`runAPITests()`)
- ✅ Videos display correctly
- ✅ Partners scroll infinitely
- ✅ Statistics show correct values
- ✅ Contact form submits successfully
- ✅ Admin can login and manage content
- ✅ SSL certificate is active (padlock in browser)
- ✅ No console errors on any page
- ✅ Mobile responsive design works

---

## Post-Deployment

### Security Checklist
- [ ] Change JWT_SECRET to a new random string
- [ ] Update default admin password
- [ ] Enable MongoDB Atlas IP allowlist (if not already)
- [ ] Set strong admin password (min 8 chars, mixed case, numbers, symbols)
- [ ] Keep Node.js and npm dependencies updated

### Monitoring
- [ ] Check MongoDB Atlas metrics regularly
- [ ] Monitor cPanel resource usage
- [ ] Review contact form submissions weekly
- [ ] Test API endpoints monthly

### Backups
- [ ] MongoDB Atlas automatic backups enabled
- [ ] cPanel file backups scheduled
- [ ] Keep local copy of `.env` file (securely!)

---

## Quick Reference

### Important URLs
- Frontend: https://wemakeplus.com
- Admin: https://wemakeplus.com/admin
- API: https://wemakeplus.com/api
- Health: https://wemakeplus.com/api/health

### Important Files
- Backend: /home/username/makeplus-api/server.js
- Frontend: /public_html/index.html
- Admin: /public_html/admin/index.html
- Config: /home/username/makeplus-api/.env

### Important Commands
```bash
# Restart Node.js app
pm2 restart all

# Check Node.js logs
tail -f ~/logs/app.log

# Test API health
curl http://127.0.0.1:3000/api/health

# Run API tests in browser
runAPITests()
```

---

## Need Help?

1. **Check browser console** for detailed error messages
2. **Run test suite**: `runAPITests()` in console
3. **Review**: [INTEGRATION_COMPLETE.md](./INTEGRATION_COMPLETE.md)
4. **Check backend logs** in cPanel Node.js App interface
5. **Verify MongoDB** connection in Atlas dashboard

---

**Last Updated**: January 2025
**Status**: Ready for deployment 🚀
