# Hotel Online Booking System

A full-stack web application for hotel room booking and management built with React, Python Flask, and SQLite.

## Features

### Admin Features
- Default login credentials (email: admin@hotel.com, password: admin123)
- Dashboard with statistics and analytics
- Room management (Add, Edit, Delete rooms)
- Staff management (Create staff accounts)
- View all bookings, customers, and feedback
- Revenue tracking

### Customer Features
- Self-registration and login
- Search and filter available rooms
- View room details and pricing
- Book rooms with date selection
- Online payment processing
- View booking history
- Cancel bookings
- Submit feedback

### Staff Features
- Login with admin-created credentials
- View today's check-ins and check-outs
- Process check-in and check-out
- Manage room availability
- View all bookings

## Tech Stack

**Frontend:**
- React 18
- React Router DOM for navigation
- Axios for API calls
- CSS3 for styling

**Backend:**
- Python Flask
- Flask-SQLAlchemy (ORM)
- Flask-JWT-Extended (Authentication)
- Flask-CORS
- Werkzeug (Password hashing)

**Database:**
- SQLite

## Project Structure

```
hotel-booking-system/
├── backend/
│   ├── app/
│   │   ├── models.py          # Database models
│   │   ├── auth.py            # Authentication routes
│   │   ├── admin.py           # Admin routes
│   │   ├── customer.py        # Customer routes
│   │   └── staff.py           # Staff routes
│   ├── app.py                 # Main application file
│   ├── config.py              # Configuration
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment variables
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Auth/          # Login & Register
    │   │   ├── Admin/         # Admin components
    │   │   ├── Customer/      # Customer components
    │   │   ├── Staff/         # Staff components
    │   │   └── Common/        # Shared components
    │   ├── context/
    │   │   └── AuthContext.js # Authentication context
    │   ├── services/
    │   │   └── api.js         # API service
    │   ├── App.js             # Main app component
    │   ├── App.css            # Global styles
    │   └── index.js           # Entry point
    └── package.json           # Node dependencies
```

## Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment variables:
- Edit `.env` file with your configurations
- Default admin credentials are set in `.env`

5. Run the backend server:
```bash
python app.py
```

The backend server will start on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will start on `http://localhost:3000`

## Default Credentials

**Admin Account:**
- Email: admin@hotel.com
- Password: admin123

**Note:** Change these credentials in production by editing the `.env` file in the backend directory.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Customer registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Admin
- `POST /api/admin/staff` - Create staff account
- `GET /api/admin/staff` - Get all staff
- `PUT /api/admin/staff/:id` - Update staff
- `DELETE /api/admin/staff/:id` - Delete staff
- `POST /api/admin/rooms` - Create room
- `PUT /api/admin/rooms/:id` - Update room
- `DELETE /api/admin/rooms/:id` - Delete room
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/customers` - Get all customers
- `GET /api/admin/bookings` - Get all bookings
- `GET /api/admin/feedback` - Get all feedback

### Customer
- `GET /api/customer/rooms/search` - Search available rooms
- `GET /api/customer/rooms/:id` - Get room details
- `POST /api/customer/bookings` - Create booking
- `GET /api/customer/bookings` - Get user's bookings
- `PUT /api/customer/bookings/:id/cancel` - Cancel booking
- `POST /api/customer/bookings/:id/payment` - Process payment
- `POST /api/customer/feedback` - Submit feedback

### Staff
- `GET /api/staff/bookings` - Get all bookings
- `PUT /api/staff/bookings/:id/checkin` - Check-in booking
- `PUT /api/staff/bookings/:id/checkout` - Check-out booking
- `GET /api/staff/rooms` - Get all rooms
- `PUT /api/staff/rooms/:id/availability` - Update room availability
- `GET /api/staff/today-checkins` - Get today's check-ins
- `GET /api/staff/today-checkouts` - Get today's check-outs

## Database Schema

### Users Table
- id, email, password_hash, full_name, phone, role, is_active, created_at, created_by

### Rooms Table
- id, room_number, room_type, price, description, image_url, capacity, is_available, amenities, created_at

### Bookings Table
- id, booking_id, customer_id, room_id, check_in_date, check_out_date, num_guests, total_amount, status, payment_status, payment_method, special_requests, created_at, updated_at

### Payments Table
- id, booking_id, transaction_id, amount, payment_method, payment_status, payment_date, created_at

### Feedback Table
- id, customer_id, booking_id, rating, comment, created_at

## User Roles & Authentication Flow

### Admin
- Pre-configured in database with default credentials
- Can create staff accounts
- Full system access

### Customer
- Self-registration through the register page
- Must register before logging in
- Can book rooms and manage their bookings

### Staff
- Created by admin through admin panel
- Cannot self-register
- Login with admin-provided credentials
- Handle check-ins and check-outs

## Features in Detail

### Room Management
- Add new rooms with details (type, price, capacity, amenities)
- Update room information
- Delete rooms
- Set room availability status
- Upload room images

### Booking System
- Search rooms by date, type, and price
- Real-time availability checking
- Automatic booking ID generation
- Multiple booking statuses (pending, confirmed, checked_in, checked_out, cancelled)

### Payment Processing
- Simulated online payment
- Transaction ID generation
- Payment confirmation
- Invoice generation (ready to implement)

### Dashboard Analytics
- Total rooms and availability
- Booking statistics
- Customer count
- Revenue tracking
- Active bookings

## Security Features

- Password hashing with Werkzeug
- JWT token-based authentication
- Protected routes with role-based access control
- Secure session management
- CORS configuration for cross-origin requests

## Future Enhancements

- Email notifications
- PDF invoice generation
- Advanced reporting and analytics
- Room image upload functionality
- Multi-currency support
- Discount and promotion codes
- Customer reviews and ratings
- Real payment gateway integration
- Export data to Excel/PDF
- Mobile responsive improvements

## Troubleshooting

### Backend Issues
- Ensure Python virtual environment is activated
- Check if all dependencies are installed
- Verify database file permissions
- Check if port 5000 is not in use

### Frontend Issues
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`
- Check if port 3000 is available
- Verify backend is running before starting frontend

### Database Issues
- Delete `hotel_booking.db` file to reset database
- Restart backend server to recreate database with default admin

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is created for educational purposes.

## Contact

For any queries or support, please contact the development team.
