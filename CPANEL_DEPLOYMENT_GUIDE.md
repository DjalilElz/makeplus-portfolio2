# cPanel Deployment Guide - MakePlus Portfolio

Complete guide to deploy your portfolio website, admin dashboard, and backend API on cPanel using GitHub.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [GitHub Repository Setup](#github-repository-setup)
3. [cPanel Setup & Configuration](#cpanel-setup--configuration)
4. [Deploy Backend (Node.js API)](#deploy-backend-nodejs-api)
5. [Build & Deploy Admin Dashboard](#build--deploy-admin-dashboard)
6. [Deploy Portfolio Frontend](#deploy-portfolio-frontend)
7. [Configure Domain & SSL](#configure-domain--ssl)
8. [Testing & Verification](#testing--verification)
9. [Troubleshooting](#troubleshooting)

---

## 🔧 Prerequisites

### What You Need:
- ✅ cPanel hosting account with:
  - Node.js support (v18+ recommended)
  - SSH access (optional but recommended)
  - Domain: `wemakeplus.com` pointed to your cPanel
- ✅ GitHub account
- ✅ Git installed on your local machine
- ✅ Node.js installed locally (for building)
- ✅ MongoDB Atlas account (already configured)

---

## 📦 GitHub Repository Setup

### Step 1: Initialize Git Repository

```bash
# Navigate to your project
cd "e:\makeplusportfolio2\makeplus portfolio"

# Initialize git if not already done
git init

# Create .gitignore file
```

### Step 2: Create `.gitignore`

Create a `.gitignore` file in the root:

```gitignore
# Dependencies
node_modules/
admin-dashboard/node_modules/

# Build outputs
admin-dashboard/dist/
.next/
out/
build/

# Environment variables
.env
.env.local
.env.production
.env.*.local

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# OS files
.DS_Store
Thumbs.db
desktop.ini

# Editor directories
.vscode/
.idea/

# Vercel & Cloudflare
.vercel/
.wrangler/

# Temporary files
tmp/
temp/
*.tmp
```

### Step 3: Push to GitHub

```bash
# Add all files
git add .

# Commit
git commit -m "Initial commit - MakePlus Portfolio"

# Create repository on GitHub (via web interface)
# Repository name: makeplus-portfolio

# Add remote origin
git remote add origin https://github.com/YOUR_USERNAME/makeplus-portfolio.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## 🌐 cPanel Setup & Configuration

### Step 1: Access cPanel

1. Login to your cPanel at: `https://wemakeplus.com:2083`
2. Or use your hosting provider's cPanel URL

### Step 2: File Structure Planning

Your cPanel file structure will be:
```
public_html/                    # Root web directory
├── .htaccess                   # URL rewriting
├── index.html                  # Portfolio frontend
├── assets/                     # Portfolio assets
│   ├── images/
│   ├── css/
│   ├── js/
│   └── fonts/
├── admin/                      # Admin dashboard (built)
│   ├── index.html
│   └── assets/
└── api/                        # Backend API (Node.js app)
    ├── server.js
    ├── package.json
    ├── models/
    ├── middleware/
    └── node_modules/
```

### Step 3: Setup Node.js Application

1. **In cPanel, go to "Setup Node.js App"**
2. **Create New Application:**
   - **Node.js Version**: 18.x or higher
   - **Application Mode**: Production
   - **Application Root**: `api` (relative to home directory)
   - **Application URL**: `api` or leave empty
   - **Application Startup File**: `server.js`
   - **Environment Variables**: Add later

3. **Note the Application URL** (usually `yourwebsite.com:port` or via proxy)

---

## 🚀 Deploy Backend (Node.js API)

### Method 1: Using cPanel File Manager + GitHub

#### Step 1: Clone Repository

**Option A: Using SSH (Recommended)**

```bash
# SSH into your cPanel
ssh username@wemakeplus.com

# Navigate to home directory
cd ~

# Clone your repository
git clone https://github.com/YOUR_USERNAME/makeplus-portfolio.git temp-repo

# Copy backend files to api directory
mkdir -p ~/api
cp -r temp-repo/server.js ~/api/
cp -r temp-repo/package.json ~/api/
cp -r temp-repo/models ~/api/
cp -r temp-repo/middleware ~/api/
cp -r temp-repo/scripts ~/api/

# Clean up
rm -rf temp-repo
```

**Option B: Using cPanel File Manager**

1. Go to **File Manager** in cPanel
2. Create folder: `api`
3. Upload these files from your local project:
   - `server.js`
   - `package.json`
   - `models/` folder
   - `middleware/` folder
   - `scripts/` folder

#### Step 2: Create Environment File

In cPanel File Manager or via SSH, create `~/api/.env`:

```env
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb+srv://elaziziabdeldjalil_db_user:Qugb4h9wfzmb18ZF@cluster0.olhhoyt.mongodb.net/makeplus?retryWrites=true&w=majority
JWT_SECRET=makeplus-super-secret-jwt-key-change-in-production-2024
ADMIN_EMAIL=admin@makeplus.ma
FRONTEND_URL=https://wemakeplus.com
ADMIN_URL=https://wemakeplus.com/admin
```

#### Step 3: Install Dependencies

**Using cPanel Node.js App Manager:**
1. Go to **Setup Node.js App**
2. Click on your application
3. Click "Run NPM Install"

**OR via SSH:**
```bash
cd ~/api
npm install --production
```

#### Step 4: Configure Node.js App in cPanel

1. Go to **Setup Node.js App**
2. Edit your application:
   - **Environment Variables**: Click "Add Variable"
     - Add all variables from `.env` file
   - **Application Startup File**: `server.js`
   - **Application Root**: `api`

3. **Click "Restart"**

#### Step 5: Setup Reverse Proxy

Create or edit `~/public_html/.htaccess`:

```apache
# Enable Rewrite Engine
RewriteEngine On

# Proxy API requests to Node.js app
RewriteCond %{REQUEST_URI} ^/api/
RewriteRule ^api/(.*)$ http://127.0.0.1:PORT_NUMBER/api/$1 [P,L]

# Handle admin dashboard routing (SPA)
RewriteCond %{REQUEST_URI} ^/admin
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^admin/(.*)$ /admin/index.html [L]

# Handle portfolio frontend
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_URI} !^/api/
RewriteCond %{REQUEST_URI} !^/admin/
RewriteRule ^(.*)$ /index.html [L]

# Security Headers
<IfModule mod_headers.c>
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "SAMEORIGIN"
    Header set X-XSS-Protection "1; mode=block"
</IfModule>
```

**Replace `PORT_NUMBER`** with the port shown in your Node.js App (usually in the format like `127.0.0.1:xxxxx`)

---

## 🎨 Build & Deploy Admin Dashboard

### Step 1: Build Admin Dashboard Locally

```bash
# Navigate to admin dashboard
cd "e:\makeplusportfolio2\makeplus portfolio\admin-dashboard"

# Install dependencies
npm install

# Build for production
npm run build
```

This creates a `dist/` folder with optimized files.

### Step 2: Deploy to cPanel

**Option A: Using FTP/SFTP (Recommended)**

1. Use FileZilla or WinSCP
2. Connect to your cPanel
3. Upload contents of `admin-dashboard/dist/` to `~/public_html/admin/`

**Option B: Using cPanel File Manager**

1. Compress `admin-dashboard/dist/` folder locally (as ZIP)
2. Go to cPanel **File Manager**
3. Navigate to `public_html/`
4. Create folder named `admin`
5. Upload ZIP file
6. Extract to `admin/` folder
7. Delete ZIP file

**Option C: Using SSH**

```bash
# On your local machine, compress dist folder
cd "e:\makeplusportfolio2\makeplus portfolio\admin-dashboard"
tar -czf admin-dist.tar.gz -C dist .

# Upload to server (use SCP or upload via File Manager)
scp admin-dist.tar.gz username@wemakeplus.com:~/

# SSH into server
ssh username@wemakeplus.com

# Extract to public_html/admin
mkdir -p ~/public_html/admin
tar -xzf admin-dist.tar.gz -C ~/public_html/admin/
rm admin-dist.tar.gz
```

### Step 3: Verify Admin Dashboard

Create `~/public_html/admin/.htaccess`:

```apache
# SPA routing - always serve index.html
RewriteEngine On
RewriteBase /admin/

# If the file or directory exists, serve it
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d

# Otherwise, serve index.html
RewriteRule ^ index.html [L]
```

---

## 🏠 Deploy Portfolio Frontend

### Step 1: Upload Frontend Files

**Upload these folders/files to `~/public_html/`:**

```
public/index.html        → public_html/index.html
public/assets/           → public_html/assets/
public/css/              → public_html/css/
public/js/               → public_html/js/
```

**Using File Manager:**
1. Go to `public_html/`
2. Upload all files from your `public/` folder (except `README.md`)
3. Ensure `index.html` is in root of `public_html/`

**Using SSH/Git:**
```bash
# SSH into server
ssh username@wemakeplus.com

# Clone repo temporarily
git clone https://github.com/YOUR_USERNAME/makeplus-portfolio.git temp

# Copy public files
cp temp/public/index.html ~/public_html/
cp -r temp/public/assets ~/public_html/
cp -r temp/public/css ~/public_html/
cp -r temp/public/js ~/public_html/

# Cleanup
rm -rf temp
```

### Step 2: Set Permissions

```bash
# Set correct permissions
chmod 755 ~/public_html/
chmod 644 ~/public_html/index.html
chmod -R 755 ~/public_html/assets
chmod -R 755 ~/public_html/css
chmod -R 755 ~/public_html/js
```

---

## 🔐 Configure Domain & SSL

### Step 1: Domain Configuration

1. In cPanel, go to **Domains** or **Addon Domains**
2. Ensure `wemakeplus.com` points to `public_html/`
3. Set document root: `/home/username/public_html`

### Step 2: Install SSL Certificate (Free - Let's Encrypt)

1. Go to **SSL/TLS Status** in cPanel
2. Select your domain: `wemakeplus.com` and `www.wemakeplus.com`
3. Click "Run AutoSSL"
4. Wait for certificate installation

**OR use Let's Encrypt directly:**
1. Go to **Let's Encrypt SSL** (if available)
2. Select domain
3. Click "Issue"

### Step 3: Force HTTPS

Add to the **TOP** of `~/public_html/.htaccess`:

```apache
# Force HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Force www or non-www (choose one)
# Force www:
RewriteCond %{HTTP_HOST} !^www\. [NC]
RewriteRule ^(.*)$ https://www.%{HTTP_HOST}/$1 [R=301,L]

# OR Force non-www:
# RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]
# RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
```

---

## ✅ Testing & Verification

### Test 1: Backend API

```bash
# Health check
curl https://wemakeplus.com/api/health

# Should return:
# {"success":true,"message":"API is running...","timestamp":"..."}
```

### Test 2: Portfolio Frontend

Visit: `https://wemakeplus.com`

**Check:**
- ✅ Page loads correctly
- ✅ Images and assets load
- ✅ Language switcher works
- ✅ Contact form submits (check console)
- ✅ Videos load from API
- ✅ Partners load from API

### Test 3: Admin Dashboard

Visit: `https://wemakeplus.com/admin`

**Check:**
- ✅ Login page loads
- ✅ API status shows "✅ Connected"
- ✅ Can login with credentials
- ✅ Dashboard pages work
- ✅ Can manage videos, partners, contacts

### Test 4: API Endpoints

```bash
# Get stats
curl https://wemakeplus.com/api/content/stats

# Get videos
curl https://wemakeplus.com/api/content/videos

# Get partners
curl https://wemakeplus.com/api/content/partners

# Submit contact (test)
curl -X POST https://wemakeplus.com/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "subject": "Test Message",
    "message": "This is a test message"
  }'
```

---

## 🔄 Updating Your Deployment

### Quick Update Process (Recommended Workflow)

**1. Update Code on GitHub:**
```bash
# Make changes locally
git add .
git commit -m "Update description"
git push origin main
```

**2. Update on cPanel:**

**For Backend Changes:**
```bash
# SSH into server
ssh username@wemakeplus.com
cd ~/api

# Pull latest changes (if using git)
git pull origin main

# Or manually upload changed files via File Manager

# Restart Node.js app
# Go to cPanel → Setup Node.js App → Click "Restart"
```

**For Frontend Changes:**
```bash
# Upload new files to ~/public_html/
# Use File Manager or FTP
```

**For Admin Dashboard Changes:**
```bash
# Build locally
cd admin-dashboard
npm run build

# Upload dist/ contents to ~/public_html/admin/
```

---

## 🐛 Troubleshooting

### Issue 1: API Not Responding

**Solution:**
```bash
# Check Node.js app status in cPanel
# Go to: Setup Node.js App → Check status

# View logs:
ssh username@wemakeplus.com
cat ~/api/logs/app.log  # or wherever logs are stored

# Check if port is listening:
netstat -tulpn | grep node
```

### Issue 2: 404 Errors

**Solution:**
- Check `.htaccess` file exists and is configured correctly
- Verify file permissions: `chmod 644 .htaccess`
- Check Apache error logs in cPanel

### Issue 3: CORS Errors

**Solution:**
Check `server.js` CORS configuration includes your domain:
```javascript
const allowedOrigins = [
  'https://wemakeplus.com',
  'https://www.wemakeplus.com',
  // ...
];
```

### Issue 4: Database Connection Failed

**Solution:**
- Verify MongoDB URI in `.env` file
- Check MongoDB Atlas allows connections from your server IP
- In MongoDB Atlas → Network Access → Add your server IP

### Issue 5: Admin Dashboard Blank Page

**Solution:**
```bash
# Check if files are in correct location
ls -la ~/public_html/admin/

# Check browser console for errors
# Usually a path issue - verify API_BASE_URL in build
```

### Issue 6: Node.js App Keeps Stopping

**Solution:**
```bash
# Add process manager (PM2) if supported
npm install -g pm2
pm2 start server.js --name makeplus-api
pm2 save
pm2 startup

# Or use cPanel's built-in restart on failure option
```

---

## 📊 Performance Optimization

### 1. Enable Compression

Add to `.htaccess`:
```apache
# Enable GZIP Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>
```

### 2. Browser Caching

Add to `.htaccess`:
```apache
# Browser Caching
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
</IfModule>
```

### 3. Optimize Images

```bash
# Use image optimization tools before upload
# Recommended: TinyPNG, ImageOptim, or CLI tools
```

---

## 🔐 Security Best Practices

### 1. Protect .env File

Add to `~/api/.htaccess`:
```apache
# Deny access to .env file
<Files .env>
    Order allow,deny
    Deny from all
</Files>
```

### 2. Secure Admin Area

Add to `~/public_html/admin/.htaccess`:
```apache
# Optional: IP whitelist
# <Limit GET POST>
#     Order deny,allow
#     Deny from all
#     Allow from YOUR_IP_ADDRESS
# </Limit>
```

### 3. Regular Updates

```bash
# Keep Node.js packages updated
cd ~/api
npm update
npm audit fix
```

---

## 📝 Quick Reference Commands

```bash
# SSH Login
ssh username@wemakeplus.com

# Navigate to folders
cd ~/public_html        # Frontend
cd ~/public_html/admin  # Dashboard
cd ~/api                # Backend

# Check Node.js app
cd ~/api
pm2 status              # If using PM2
node --version          # Check Node version

# View logs
tail -f ~/api/logs/*.log

# Update from Git
git pull origin main

# Restart Node app
# Do this via cPanel: Setup Node.js App → Restart
```

---

## ✅ Deployment Checklist

- [ ] GitHub repository created and pushed
- [ ] cPanel Node.js app created and configured
- [ ] Backend deployed to `~/api/`
- [ ] Environment variables configured
- [ ] Node.js app running and restarted
- [ ] `.htaccess` configured with reverse proxy
- [ ] Admin dashboard built locally
- [ ] Admin dashboard uploaded to `~/public_html/admin/`
- [ ] Portfolio frontend uploaded to `~/public_html/`
- [ ] SSL certificate installed
- [ ] HTTPS forced via .htaccess
- [ ] Domain DNS configured correctly
- [ ] All API endpoints tested
- [ ] Portfolio frontend tested
- [ ] Admin dashboard login tested
- [ ] Contact form tested
- [ ] MongoDB connection verified
- [ ] File permissions set correctly

---

## 🆘 Support Resources

- **cPanel Documentation**: https://docs.cpanel.net/
- **Node.js on cPanel**: Check with your hosting provider
- **MongoDB Atlas**: https://docs.atlas.mongodb.com/
- **GitHub Help**: https://docs.github.com/

---

**Deployment Date**: February 18, 2026  
**Last Updated**: February 18, 2026  
**Domain**: https://wemakeplus.com
