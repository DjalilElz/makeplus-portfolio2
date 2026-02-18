# Database Configuration - MySQL Setup ✅

## Overview

Your project has been **successfully converted from MongoDB to MySQL** based on the backend documentation.

---

## What Changed

### 1. **Dependencies Updated**
- ❌ Removed: `mongoose` (MongoDB ORM)
- ✅ Added: `sequelize` (SQL ORM)
- ✅ Added: `mysql2` (MySQL driver)

### 2. **Database Configuration**
- ✅ Created `/config/database.js` - MySQL connection with Sequelize
- ✅ Updated `.env` with MySQL credentials
- ✅ Updated `server.js` to use Sequelize instead of Mongoose

### 3. **Models Converted**
All 5 models converted from Mongoose to Sequelize:
- ✅ `/models/Admin.js` - Admin user authentication
- ✅ `/models/Contact.js` - Contact form submissions
- ✅ `/models/Video.js` - Portfolio YouTube videos
- ✅ `/models/Partner.js` - Partner/client logos
- ✅ `/models/Stats.js` - Portfolio statistics

---

## Your MySQL Database Configuration

Based on the backend documentation, here are your database credentials:

### cPanel MySQL Database
```env
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=wemaszvr_portfolio
DB_USER=wemaszvr_portfoliouser
DB_PASSWORD=djalildjalil23
DB_SYNC=true
DB_ALTER=false
```

### Database Tables (Auto-Created by Sequelize)

When you start the server with `DB_SYNC=true`, Sequelize will automatically create these tables:

| Table | Rows | Purpose |
|-------|------|---------|
| `admins` | Admin users | Authentication & user management |
| `contacts` | Contact submissions | Website contact form data |
| `videos` | Portfolio videos | YouTube video showcase |
| `partners` | Partner logos | Client/partner display |
| `stats` | Statistics | Portfolio metrics (1 row) |

---

## Database Schema

### Table: `admins`
```sql
CREATE TABLE admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'superadmin') DEFAULT 'admin',
  is_active BOOLEAN DEFAULT true,
  last_login DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Table: `contacts`
```sql
CREATE TABLE contacts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  company VARCHAR(100),
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  language ENUM('fr', 'en') DEFAULT 'fr',
  status ENUM('new', 'read', 'replied', 'archived') DEFAULT 'new',
  ip_address VARCHAR(45),
  user_agent TEXT,
  email_sent BOOLEAN DEFAULT false,
  email_sent_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_language (language)
);
```

### Table: `videos`
```sql
CREATE TABLE videos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title_fr VARCHAR(200) NOT NULL,
  title_en VARCHAR(200) NOT NULL,
  description_fr TEXT,
  description_en TEXT,
  youtube_url VARCHAR(255) NOT NULL,
  youtube_video_id VARCHAR(50),
  category VARCHAR(50),
  tags JSON DEFAULT '[]',
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_display_order (display_order),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE SET NULL
);
```

### Table: `partners`
```sql
CREATE TABLE partners (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  logo LONGTEXT NOT NULL,
  logo_mime_type VARCHAR(50) DEFAULT 'image/png',
  website VARCHAR(255),
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_display_order (display_order),
  INDEX idx_is_active (is_active)
);
```

### Table: `stats`
```sql
CREATE TABLE stats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  international_congress_value INT DEFAULT 11,
  international_congress_label_fr VARCHAR(100) DEFAULT 'Congrés Internationale',
  international_congress_label_en VARCHAR(100) DEFAULT 'International Congress',
  symposium_value INT DEFAULT 24,
  symposium_label_fr VARCHAR(100) DEFAULT 'Symposium',
  symposium_label_en VARCHAR(100) DEFAULT 'Symposium',
  satisfied_companies_value INT DEFAULT 28,
  satisfied_companies_label_fr VARCHAR(100) DEFAULT 'Societé satisfait',
  satisfied_companies_label_en VARCHAR(100) DEFAULT 'Satisfied Companies',
  updated_by INT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (updated_by) REFERENCES admins(id) ON DELETE SET NULL
);
```

---

## How to Setup (Local Testing)

### Step 1: Install MySQL (if not already installed)

**Windows:**
- Download: https://dev.mysql.com/downloads/installer/
- Or use XAMPP: https://www.apachefriends.org/

**Start MySQL Service:**
```bash
# Check if MySQL is running  
mysql --version

# Or via XAMPP Control Panel
# Start MySQL service
```

### Step 2: Create Database

```bash
# Connect to MySQL
mysql -u root -p

# Create database
CREATE DATABASE wemaszvr_portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Create user (if needed for local testing)
CREATE USER 'portfoliouser'@'localhost' IDENTIFIED BY 'yourpassword';
GRANT ALL PRIVILEGES ON wemaszvr_portfolio.* TO 'portfoliouser'@'localhost';
FLUSH PRIVILEGES;

EXIT;
```

### Step 3: Update Local .env

For local testing, update your `.env`:

```env
# Local MySQL Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=wemaszvr_portfolio
DB_USER=root  # or your MySQL username
DB_PASSWORD=your_mysql_password
DB_SYNC=true  # Creates tables automatically
```

### Step 4: Start Server

```bash
cd "e:\makeplusportfolio2\makeplus portfolio"
npm start
```

**Expected output:**
```
🚀 Server starting...
PORT: 5000
NODE_ENV: production
Database: wemaszvr_portfolio
DB Host: localhost
✅ MySQL Database connected successfully
📊 Database: wemaszvr_portfolio
🏠 Host: localhost
📊 Syncing database models...
✅ Database models synchronized
✅ Makeplus Portfolio Server running on http://localhost:5000
```

### Step 5: Create Admin User

```bash
# Run the script
npm run init-admin

# Or manually via MySQL
mysql -u root -p wemaszvr_portfolio

INSERT INTO admins (email, name, password, role, is_active)
VALUES (
  'info@wemakeplus.com',
  'Makeplus Admin',
  '$2a$12$xxxxxxxYOUR_BCRYPT_HASH_HERExxxxxxx',
  'superadmin',
  true
);
```

---

## cPanel Deployment

### Step 1: Create MySQL Database in cPanel

1. **Login to cPanel** → **MySQL® Databases**
2. **Create Database:**
   - Name: `portfolio` (cPanel adds prefix: `wemaszvr_portfolio`)
3. **Create User:**
   - Username: `portfoliouser`
   - Password: `djalildjalil23`
4. **Add User to Database:**
   - Grant ALL PRIVILEGES

### Step 2: Update Production .env

Your production `.env` is already configured:

```env
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=wemaszvr_portfolio
DB_USER=wemaszvr_portfoliouser
DB_PASSWORD=djalildjalil23
DB_SYNC=true  # Set to false after first deployment
DB_ALTER=false  # Never set to true in production!
```

### Step 3: Upload Files to cPanel

Upload these files to your Node.js app directory:
- ✅ `server.js`
- ✅ `package.json`
- ✅ `.env`
- ✅ `config/` (database.js)
- ✅ `models/` (all 5 models)
- ✅ `middleware/` (auth.js)

### Step 4: Install Dependencies

```bash
# In cPanel Terminal or via Node.js App interface
cd /home/username/portfolio-api
npm install
```

### Step 5: Start Application

1. cPanel → Setup Node.js App
2. Click "Restart" or "Start App"
3. Check logs for successful database connection

### Step 6: Verify Database Tables

```bash
# cPanel Terminal or phpMyAdmin
mysql -u wemaszvr_portfoliouser -p wemaszvr_portfolio

SHOW TABLES;

# Should show:
# +-------------------------------+
# | Tables_in_wemaszvr_portfolio |
# +-------------------------------+
# | admins                        |
# | contacts                      |
# | partners                      |
# | stats                         |
# | videos                        |
# +-------------------------------+
```

---

## Key Differences: MongoDB vs MySQL

| Feature | MongoDB (Before) | MySQL (Now) |
|---------|------------------|-------------|
| **Database Type** | NoSQL (Document) | SQL (Relational) |
| **ORM/ODM** | Mongoose | Sequelize |
| **Connection** | Cloud (Atlas) | Local/cPanel |
| **Schema** | Flexible | Strict (enforced) |
| **Query Language** | MongoDB Query | SQL |
| **Hosting** | External service | cPanel included |
| **Cost** | Paid (Atlas) | Free (cPanel) |
| **Tables/Collections** | Collections | Tables |
| **Relationships** | Manual refs | Foreign keys |

---

## API Compatibility

✅ **Good News:** The frontend doesn't need any changes!

Your API endpoints remain the same:
- `GET /api/content/videos`
- `GET /api/content/partners`
- `GET /api/content/stats`
- `POST /api/contact`
- `POST /api/admin/login`

The response format is identical. Only the backend storage changed.

---

## Database Management

### View Data via cPanel phpMyAdmin

1. cPanel → phpMyAdmin
2. Select `wemaszvr_portfolio` database
3. Click table name to view/edit data

### Query Examples

```sql
-- View all contacts
SELECT * FROM contacts ORDER BY created_at DESC LIMIT 10;

-- Count contacts by status
SELECT status, COUNT(*) as count FROM contacts GROUP BY status;

-- View all active videos
SELECT title_en, youtube_video_id, display_order 
FROM videos 
WHERE is_active = true 
ORDER BY display_order;

-- View all partners
SELECT name, website, display_order 
FROM partners 
WHERE is_active = true 
ORDER BY display_order;

-- View stats
SELECT * FROM stats;

-- View admins (passwords hidden)
SELECT id, email, name, role, is_active, last_login 
FROM admins;
```

### Backup Database

```bash
# Export all data
mysqldump -u wemaszvr_portfoliouser -p wemaszvr_portfolio > backup.sql

# Restore from backup
mysql -u wemaszvr_portfoliouser -p wemaszvr_portfolio < backup.sql
```

---

## Troubleshooting

### Error: "Unable to connect to database"

**Check:**
1. MySQL service is running
2. Database name is correct (with cPanel prefix)
3. User has privileges: `GRANT ALL PRIVILEGES ON wemaszvr_portfolio.* TO 'wemaszvr_portfoliouser'@'localhost';`
4. Password is correct in `.env`

### Error: "Table doesn't exist"

**Solution:**
Set `DB_SYNC=true` in `.env` and restart server. Sequelize will create tables.

### Error: "Syntax error in SQL"

**Check:**
- MySQL version compatibility (5.7+ or 8.0+)
- JSON field support (MySQL 8.0+ recommended)

### Data not appearing in frontend

**Check:**
1. Tables have data: `SELECT COUNT(*) FROM videos;`
2. Records are active: `SELECT * FROM videos WHERE is_active = true;`
3. API endpoint works: `curl http://localhost:5000/api/content/videos`

---

## Next Steps

1. ✅ **Test Locally** - Start server and verify database connection
2. ✅ **Create Admin User** - Run init script or insert manually
3. ✅ **Add Sample Data** - Insert videos, partners, stats via admin dashboard
4. ✅ **Deploy to cPanel** - Follow deployment guide
5. ✅ **Production Test** - Verify all endpoints work

---

## Complete Environment Variables

```env
# Server Configuration
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://wemakeplus.com
ADMIN_URL=https://wemakeplus.com/admin

# MySQL Database Configuration
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=wemaszvr_portfolio
DB_USER=wemaszvr_portfoliouser
DB_PASSWORD=djalildjalil23
DB_SYNC=true
DB_ALTER=false

# JWT Configuration
JWT_SECRET=mk7pL9vR2nX4qW8tY3jH6bN1mK5sP0oU9iE4wQ7aZ2cF3gD8hT6vB1nM
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRES_IN=7

# Email Configuration (SMTP)
SMTP_HOST=mail.wemakeplus.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=contact@wemakeplus.com
SMTP_PASSWORD=oPQ2Z2b-MHjL
EMAIL_FROM="Makeplus Website" <contact@wemakeplus.com>
EMAIL_TO=info@wemakeplus.com

# File Upload
MAX_VIDEO_SIZE=100000000
MAX_IMAGE_SIZE=5000000
UPLOAD_PATH=./uploads

# Security
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
ADMIN_RATE_LIMIT_MAX=200

# Default Admin
DEFAULT_ADMIN_EMAIL=info@wemakeplus.com
DEFAULT_ADMIN_PASSWORD=oPQ2Z2b-MHjL
DEFAULT_ADMIN_NAME=Makeplus Admin
```

---

**✅ Database Migration Complete!** Your project now uses MySQL with Sequelize instead of MongoDB with Mongoose.
