# Tripe - Travel Experience Marketplace

A full-stack MERN application for discovering and booking travel experiences worldwide. Built with React, Node.js, Express, and MongoDB.

![Tripe](https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200)

## Features

### User Features
- **Home Page** - Hero search, featured tours, popular destinations
- **Tour Discovery** - Browse, search, and filter tours by category, price, duration, rating
- **Tour Details** - Image gallery, itinerary, reviews, booking form
- **User Authentication** - Register, login, JWT-based auth
- **User Dashboard** - View bookings, manage profile
- **Reviews** - Leave ratings and reviews for tours

### Admin/Vendor Features
- **Admin Dashboard** - Overview with stats and recent bookings
- **Tour Management** - Create, edit, delete tours
- **Booking Management** - View and manage all bookings
- **Role-based Access** - Admin, Vendor, and User roles

## Tech Stack

### Frontend
- React 18 with Vite
- React Router v6
- Tailwind CSS
- Headless UI
- React Hook Form
- Axios
- React Hot Toast
- date-fns

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Bcrypt.js
- Morgan (logging)

## Project Structure

```
tripe/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── booking.controller.js
│   │   ├── tour.controller.js
│   │   └── user.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── role.middleware.js
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Tour.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── booking.routes.js
│   │   ├── tour.routes.js
│   │   └── user.routes.js
│   ├── utils/
│   │   └── asyncHandler.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd "tourism app"
```

2. **Backend Setup**
```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB URI and JWT secret
# MONGODB_URI=mongodb://localhost:27017/tripe
# JWT_SECRET=your_secret_key
# PORT=5000

# Seed the database with sample data
npm run seed

# Start the server
npm run dev
```

3. **Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Create .env file (optional, defaults to /api proxy)
cp .env.example .env

# Start the development server
npm run dev
```

4. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Demo Accounts

After running the seed script, you can use these accounts:

| Role   | Email                    | Password   |
|--------|--------------------------|------------|
| Admin  | admin@tripe.com     | admin123   |
| Vendor | vendor@tripe.com    | vendor123  |
| User   | john@example.com         | user123    |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Update password

### Tours
- `GET /api/tours` - Get all tours (with filters)
- `GET /api/tours/:id` - Get single tour
- `GET /api/tours/featured` - Get featured tours
- `GET /api/tours/destinations` - Get popular destinations
- `POST /api/tours` - Create tour (admin/vendor)
- `PUT /api/tours/:id` - Update tour (admin/vendor)
- `DELETE /api/tours/:id` - Delete tour (admin/vendor)
- `POST /api/tours/:id/reviews` - Add review

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/user` - Get user's bookings
- `GET /api/bookings/:id` - Get single booking
- `PUT /api/bookings/:id` - Update booking
- `PUT /api/bookings/:id/cancel` - Cancel booking
- `GET /api/bookings` - Get all bookings (admin)
- `GET /api/bookings/stats` - Get booking stats (admin)

### Users (Admin)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/stats` - Get user stats

## Environment Variables

### Backend (.env) - Development
```
PORT=5000
NODE_ENV=development

# Option 1: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/tripe

# Option 2: MongoDB Atlas (Development)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tripe_dev

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
```

### Backend (.env.production) - Production
```
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tripe_prod
JWT_SECRET=your_production_secret_key
JWT_EXPIRE=7d
FRONTEND_URL=https://your-frontend-domain.com
BACKEND_URL=https://your-backend-domain.com
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

### Fix Admin User
If admin cannot create tours, run:
```bash
cd backend
node scripts/fix-admin.js
```

## Features Roadmap

- [ ] Payment integration (Stripe)
- [ ] Email notifications
- [ ] Wishlist functionality
- [ ] Advanced search with autocomplete
- [ ] Tour availability calendar
- [ ] Multi-language support
- [ ] Image upload to cloud storage
- [ ] Social login (Google, Facebook)

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
