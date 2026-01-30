# MongoDB Setup Guide

## Problem
The backend requires MongoDB to store user data, skills, exchanges, etc. Currently, MongoDB is not running on your system.

## Solution 1: Use MongoDB Atlas (Cloud) - **RECOMMENDED** ✅

This is the fastest and easiest way to get started:

### Step 1: Create MongoDB Atlas Account
1. Visit: https://www.mongodb.com/cloud/atlas/register
2. Sign up for a free account (no credit card required)
3. Choose "Build a Database"
4. Select **M0 FREE** tier
5. Choose a cloud provider (AWS recommended) and region closest to you
6. Click "Create Cluster" (takes 3-5 minutes)

### Step 2: Create Database User
1. In Atlas, go to "Database Access" (left sidebar)
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `hyperlocal_user`
5. Password: Create a strong password (save it!)
6. Database User Privileges: "Atlas admin"
7. Click "Add User"

### Step 3: Configure Network Access
1. Go to "Network Access" (left sidebar)
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for development)
4. Click "Confirm"

### Step 4: Get Connection String
1. Go to "Database" (left sidebar)
2. Click "Connect" button on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. It looks like: `mongodb+srv://hyperlocal_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

### Step 5: Update Backend Configuration
1. Open `backend\.env` file
2. Replace `MONGODB_URL` with your connection string
3. Replace `<password>` with your actual password
4. Example:
   ```
   MONGODB_URL=mongodb+srv://hyperlocal_user:YourPassword123@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   DATABASE_NAME=hyperlocal_exchange
   ```
5. Save the file

### Step 6: Restart Backend
1. Stop the current backend server (Ctrl+C in the terminal)
2. Run: `python main.py`
3. You should see "✅ MongoDB connected successfully"

---

## Solution 2: Install MongoDB Locally (Windows)

If you prefer to run MongoDB on your computer:

### Step 1: Download MongoDB
1. Visit: https://www.mongodb.com/try/download/community
2. Select:
   - Version: Latest
   - Platform: Windows x64
   - Package: MSI
3. Click "Download"

### Step 2: Install MongoDB
1. Run the downloaded `.msi` file
2. Choose "Complete" setup
3. **IMPORTANT**: Check "Install MongoDB as a Service"
4. Keep "Run service as Network Service user" selected
5. **IMPORTANT**: Check "Install MongoDB Compass" (optional but helpful)
6. Click "Next" → "Install"
7. Wait for installation to complete

### Step 3: Verify MongoDB is Running
1. Open Command Prompt as Administrator
2. Run:
   ```cmd
   net start MongoDB
   ```
3. If it says "The requested service has already been started", it's running!

### Step 4: Test Connection
1. Open Command Prompt
2. Run:
   ```cmd
   mongosh
   ```
3. You should see MongoDB shell
4. Type `exit` to quit

### Step 5: Update Backend Configuration
1. Open `backend\.env` file
2. Ensure it has:
   ```
   MONGODB_URL=mongodb://localhost:27017
   DATABASE_NAME=hyperlocal_exchange
   ```
3. Save the file

### Step 6: Restart Backend
1. Stop the current backend server (Ctrl+C)
2. Run: `python main.py`
3. You should see "✅ MongoDB connected successfully"

---

## Troubleshooting

### MongoDB Atlas Issues

**Error: "Authentication failed"**
- Double-check your password in the connection string
- Ensure you've created a database user in Atlas
- URL-encode special characters in password

**Error: "Network timeout"**
- Check "Network Access" in Atlas
- Ensure "0.0.0.0/0" (Allow from anywhere) is added
- Wait a few minutes for changes to propagate

### Local MongoDB Issues

**Error: "MongoDB service not found"**
- MongoDB may not be installed as a service
- Try reinstalling and check "Install as Service" option

**Error: "mongod: command not found"**
- Add MongoDB to your system PATH
- Default location: `C:\Program Files\MongoDB\Server\7.0\bin`

**Error: "connection refused on port 27017"**
- MongoDB service is not running
- Run: `net start MongoDB` in Command Prompt (as Administrator)

---

## Quick Test

After setting up MongoDB, test the connection:

```python
# Run in Python
from pymongo import MongoClient

# For Atlas:
# client = MongoClient("mongodb+srv://...")

# For Local:
client = MongoClient("mongodb://localhost:27017")

# Test
client.admin.command('ping')
print("MongoDB connected!")
```

---

## Recommended: Use MongoDB Atlas

For this project, **MongoDB Atlas** is recommended because:
- ✅ No installation required
- ✅ Free tier available
- ✅ Works from anywhere
- ✅ Automatic backups
- ✅ Better for development and production
- ✅ No Windows service configuration needed

---

## Next Steps

After MongoDB is set up:
1. Restart the backend server
2. Refresh the frontend at http://localhost:5173
3. Try registering again
4. You should successfully create an account!

---

## Quick MongoDB Atlas Setup (5 Minutes)

```
1. Go to mongodb.com/cloud/atlas/register
2. Sign up (free)
3. Create free cluster (M0)
4. Add database user
5. Allow network access (0.0.0.0/0)
6. Get connection string
7. Update backend\.env
8. Restart backend
9. ✅ Done!
```
