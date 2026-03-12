# Installation Guide

This guide will help you set up the Hotel Online Booking System on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Python 3.8 or higher**
   - Download from: https://www.python.org/downloads/
   - Verify installation: `python --version` or `python3 --version`

2. **Node.js 14 or higher**
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

3. **npm (comes with Node.js)**
   - Verify installation: `npm --version`

4. **Git (optional, for cloning)**
   - Download from: https://git-scm.com/

## Step-by-Step Installation

### Step 1: Extract Project Files

Extract the `hotel-booking-system.zip` file to your desired location.

```bash
unzip hotel-booking-system.zip
cd hotel-booking-system
```

### Step 2: Backend Setup

#### 2.1 Navigate to Backend Directory

```bash
cd backend
```

#### 2.2 Create Virtual Environment (Recommended)

**On Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**On macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` in your terminal prompt, indicating the virtual environment is active.

#### 2.3 Install Python Dependencies

```bash
pip install -r requirements.txt
```

This will install all required Python packages:
- Flask
- Flask-CORS
- Flask-JWT-Extended
- Flask-SQLAlchemy
- Werkzeug
- python-dotenv
- PyJWT
- bcrypt

#### 2.4 Configure Environment Variables (Optional)

The `.env` file contains default configuration. You can modify it if needed:

```
SECRET_KEY=your-secret-key-change-in-production
JWT_SECRET_KEY=your-jwt-secret-key-change-in-production
DATABASE_URL=sqlite:///hotel_booking.db
ADMIN_EMAIL=admin@hotel.com
ADMIN_PASSWORD=admin123
FLASK_ENV=development
```

**Important:** Change the `SECRET_KEY` and `JWT_SECRET_KEY` in production!

#### 2.5 Run the Backend Server

```bash
python app.py
```

You should see output similar to:
```
Default admin created: admin@hotel.com
 * Running on http://0.0.0.0:5000
```

**Note:** The first time you run the server, it will automatically:
- Create the database file (`hotel_booking.db`)
- Create all necessary tables
- Create the default admin account

Keep this terminal window open and running.

### Step 3: Frontend Setup

Open a **new terminal window/tab** (keep backend running).

#### 3.1 Navigate to Frontend Directory

```bash
cd hotel-booking-system/frontend
```

#### 3.2 Install Node Dependencies

```bash
npm install
```

This will install all required Node packages:
- React and React-DOM
- React Router DOM
- Axios
- React Scripts

This may take a few minutes.

#### 3.3 Start the Frontend Development Server

```bash
npm start
```

The frontend will automatically open in your default browser at `http://localhost:3000`

If it doesn't open automatically, manually navigate to: http://localhost:3000

### Step 4: Verify Installation

#### 4.1 Check Backend

Open a browser and go to: http://localhost:5000/api/health

You should see:
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

#### 4.2 Check Frontend

The login page should load at: http://localhost:3000/login

#### 4.3 Test Login

Use the default admin credentials:
- **Email:** admin@hotel.com
- **Password:** admin123

You should be redirected to the admin dashboard.

## Running the Application

### Starting the Application

You need to run both backend and frontend:

**Terminal 1 (Backend):**
```bash
cd backend
# Activate virtual environment if not already active
# On Windows: venv\Scripts\activate
# On macOS/Linux: source venv/bin/activate
python app.py
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```

### Stopping the Application

- Press `Ctrl + C` in each terminal window to stop the servers
- Deactivate the virtual environment: `deactivate`

## Common Installation Issues

### Issue 1: Port Already in Use

**Backend (Port 5000):**
```
Error: Address already in use
```
**Solution:** 
- Find and stop the process using port 5000
- Or change the port in `backend/app.py`: `app.run(debug=True, host='0.0.0.0', port=5001)`

**Frontend (Port 3000):**
```
Something is already running on port 3000
```
**Solution:**
- Stop the process using port 3000
- Or press `Y` when asked if you want to run on another port

### Issue 2: Module Not Found Error (Python)

```
ModuleNotFoundError: No module named 'flask'
```
**Solution:**
- Make sure virtual environment is activated
- Reinstall dependencies: `pip install -r requirements.txt`

### Issue 3: npm Install Fails

```
npm ERR! code ELIFECYCLE
```
**Solution:**
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` folder and `package-lock.json`
- Run `npm install` again

### Issue 4: Database Error

```
sqlite3.OperationalError: unable to open database file
```
**Solution:**
- Ensure you have write permissions in the backend directory
- Delete `hotel_booking.db` file and restart the server

### Issue 5: CORS Error

```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution:**
- Ensure backend is running on port 5000
- Check that Flask-CORS is installed: `pip install Flask-CORS`

### Issue 6: JWT Error

```
RuntimeError: The JWT is not yet valid (iat)
```
**Solution:**
- Check that your system time is correct
- Restart both backend and frontend servers

## Testing the Application

### 1. Test Admin Flow
- Login with admin credentials
- View dashboard statistics
- Create a new room
- Create a staff account

### 2. Test Customer Flow
- Logout from admin
- Register a new customer account
- Login as customer
- Search for rooms
- Make a booking

### 3. Test Staff Flow
- Login with staff credentials created by admin
- View today's check-ins/check-outs
- Process check-in for a booking

## Database Management

### Reset Database

If you want to start fresh:

1. Stop the backend server
2. Delete the `backend/hotel_booking.db` file
3. Restart the backend server

The database will be recreated with the default admin account.

### Backup Database

To backup your data:
```bash
cp backend/hotel_booking.db backend/hotel_booking_backup.db
```

### View Database

You can use SQLite browser tools to view the database:
- DB Browser for SQLite: https://sqlitebrowser.org/

## Production Deployment

For production deployment:

1. **Change Secret Keys** in `.env` file
2. **Disable Debug Mode** in `app.py`: `app.run(debug=False)`
3. **Use Production Server** like Gunicorn for Flask
4. **Build Frontend** for production: `npm run build`
5. **Use Environment Variables** for sensitive data
6. **Set up HTTPS** for secure communication
7. **Use Production Database** like PostgreSQL or MySQL

## Additional Resources

- Flask Documentation: https://flask.palletsprojects.com/
- React Documentation: https://react.dev/
- Flask-SQLAlchemy: https://flask-sqlalchemy.palletsprojects.com/
- React Router: https://reactrouter.com/

## Getting Help

If you encounter any issues:

1. Check the console output in both terminal windows
2. Check browser console for frontend errors (F12 in most browsers)
3. Review the installation steps carefully
4. Ensure all prerequisites are installed correctly
5. Check the README.md file for additional information

## Next Steps

After successful installation:

1. Explore the admin dashboard
2. Create some sample rooms
3. Register as a customer and make test bookings
4. Create staff accounts and test check-in/check-out
5. Customize the application to your needs

Enjoy using the Hotel Online Booking System!
