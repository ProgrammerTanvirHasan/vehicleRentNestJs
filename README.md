# Vehicle Rental System - NestJS Version

A comprehensive backend API for managing vehicle rentals, bookings, customers, and administrative operations built with NestJS framework.

## 🚀 Project Name & Live URL

**Project Name:** Vehicle Rental Server (NestJS)  
**Live URL:** _[Add your deployment URL here]_

---

## ✨ Features & Technology Stack

### Features

- **🔐 Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin & Customer)
  - Secure password hashing with bcrypt

- **🚗 Vehicle Management**
  - Create, read, update, and delete vehicles
  - Vehicle availability tracking
  - Daily rent price management
  - Support for multiple vehicle types (car, bike, van, SUV)

- **👥 User Management**
  - User profile management
  - Admin can manage all users
  - Customers can manage their own profiles
  - Role assignment and updates

- **📅 Booking Management**
  - Vehicles bookings with date validation
  - Automatic price calculation (daily rate × duration)
  - Overlapping booking prevention
  - Booking cancellation (customers only, before start date)
  - Auto-update expired bookings to "returned" status
  - Vehicle availability auto-update

### Technology Stack

- **Framework:** NestJS v10
- **Runtime:** Node.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** TypeORM
- **Authentication:**
  - @nestjs/jwt (JWT tokens)
  - @nestjs/passport (Passport integration)
  - bcryptjs (Password hashing)
- **Validation:** class-validator, class-transformer
- **Configuration:** @nestjs/config

---

## 🛠️ Setup & Installation

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- npm package manager

### Installation Steps

1. **Navigate to the project directory**
   ```bash
   cd vehicle-rental-nestjs
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory with the following variables:
   
   ```env
   CONNECTION_STR=postgresql://username:password@localhost:5432/vehicle_rental_db
   PORT=5000
   SECRET_KEY=your-secret-jwt-key-here-minimum-32-characters
   ```
   
   **Environment Variables Explanation:**
   
   - `CONNECTION_STR` - PostgreSQL database connection string
     - Format: `postgresql://username:password@host:port/database_name`
     - Example: `postgresql://postgres:mypassword@localhost:5432/vehicle_rental_db`
   
   - `PORT` - Server port number (default: 5000)
     - Example: `5000`
   
   - `SECRET_KEY` - Secret key for JWT token signing and verification
     - Should be a strong, random string (minimum 32 characters recommended)
     - Example: `my-super-secret-jwt-key-2024-vehicle-rental-system`
   
   **Important Notes:**
   - Never commit the `.env` file to version control
   - Keep your `SECRET_KEY` secure and never share it publicly
   - Replace all placeholder values with your actual credentials
   
   **For Neon DB (Serverless PostgreSQL):**
   
   - Get your connection string from Neon dashboard
   - Format: `postgresql://username:password@ep-xxx-xxx.region.aws.neon.tech/dbname?sslmode=require`
   - The connection pool is automatically configured for Neon DB
   - SSL is enabled by default for Neon connections
   - Connection pooling settings: min 5, max 20 connections

4. **Database Setup**
   
   The application will automatically create the required tables (`users`, `vehicles`, `bookings`) when you start the server for the first time using TypeORM's synchronize feature.

5. **Start the development server**
   ```bash
   npm run start:dev
   ```
   
   The server will start on `http://localhost:5000` (or the port specified in your `.env` file).

### Available Scripts

- `npm run start` - Start the application
- `npm run start:dev` - Start the application in development mode with hot reload
- `npm run start:debug` - Start the application in debug mode
- `npm run start:prod` - Start the application in production mode
- `npm run build` - Build the application
- `npm run format` - Format code using Prettier
- `npm run lint` - Lint code using ESLint

---

## 📡 API Endpoints

All endpoints are prefixed with `/api/v1`

### Authentication
- `POST /api/v1/auth/signup` - Register a new user
- `POST /api/v1/auth/signin` - Login and get JWT token

### Vehicles
- `GET /api/v1/vehicles` - Get all vehicles (Public)
- `GET /api/v1/vehicles/:id` - Get vehicle by ID (Public)
- `POST /api/v1/vehicles` - Create vehicle (Admin only)
- `PUT /api/v1/vehicles/:id` - Update vehicle (Admin only)
- `DELETE /api/v1/vehicles/:id` - Delete vehicle (Admin only)

### Users
- `GET /api/v1/users` - Get all users (Admin only)
- `GET /api/v1/users/:id` - Get user by ID (Admin or Own)
- `PUT /api/v1/users/:id` - Update user (Admin or Own)
- `DELETE /api/v1/users/:id` - Delete user (Admin only)

### Bookings
- `POST /api/v1/bookings` - Create booking (Customer or Admin)
- `GET /api/v1/bookings` - Get all bookings (Role-based)
- `GET /api/v1/bookings/:id` - Get booking by ID (Role-based)
- `PUT /api/v1/bookings/:id` - Update booking (Customer: cancel, Admin: mark as returned)

---

## 📝 Example API Requests

### Register a User
```bash
POST /api/v1/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "customer"
}
```

### Login
```bash
POST /api/v1/auth/signin
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create a Vehicle (Admin)
```bash
POST /api/v1/vehicles
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "vehicle_name": "Toyota Camry",
  "type": "car",
  "registration_number": "ABC-1234",
  "daily_rent_price": 50.00,
  "availability_status": "available"
}
```

### Create a Booking
```bash
POST /api/v1/bookings
Authorization: Bearer <customer_token>
Content-Type: application/json

{
  "vehicle_id": 1,
  "rent_start_date": "2024-01-15",
  "rent_end_date": "2024-01-20"
}
```

### Update Booking (Cancel)
```bash
PUT /api/v1/bookings/1
Authorization: Bearer <customer_token>
Content-Type: application/json

{
  "action": "cancel"
}
```

### Update Booking (Mark as Returned - Admin)
```bash
PUT /api/v1/bookings/1
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "action": "return"
}
```

---

## 🏗️ Project Structure

```
vehicle-rental-nestjs/
├── src/
│   ├── common/              # Shared utilities
│   │   ├── decorators/      # Custom decorators
│   │   └── guards/          # Authentication & authorization guards
│   ├── config/              # Configuration files
│   ├── entities/            # TypeORM entities
│   │   ├── user.entity.ts
│   │   ├── vehicle.entity.ts
│   │   └── booking.entity.ts
│   ├── modules/             # Feature modules
│   │   ├── auth/            # Authentication module
│   │   ├── bookings/        # Bookings module
│   │   ├── users/           # User management module
│   │   └── vehicles/       # Vehicle management module
│   ├── app.module.ts        # Root module
│   └── main.ts              # Application entry point
├── .env                     # Environment variables (create this)
├── package.json
├── tsconfig.json
├── nest-cli.json
└── README.md
```

---

## 🔑 Key Differences from Express Version

1. **Framework:** Uses NestJS instead of Express.js
2. **ORM:** Uses TypeORM instead of raw PostgreSQL queries
3. **Validation:** Uses class-validator DTOs for request validation
4. **Guards:** Uses NestJS guards instead of middleware
5. **Decorators:** Uses custom decorators for user extraction and role checking
6. **Module System:** Organized into NestJS modules with dependency injection
7. **Type Safety:** Enhanced TypeScript support with decorators and metadata

---

## ⚠️ Important Notes

- All dates should be in `YYYY-MM-DD` format
- JWT tokens expire after 7 days
- Passwords must be at least 6 characters long
- Vehicle types: `car`, `bike`, `van`, `SUV`
- Booking statuses: `active`, `cancelled`, `returned`
- Vehicle availability: `available`, `booked`
- Always include the JWT token in the `Authorization` header for protected endpoints: `Authorization: Bearer <token>`
- TypeORM synchronize is enabled for development. Disable it in production and use migrations instead.

---

## 📝 License

ISC

