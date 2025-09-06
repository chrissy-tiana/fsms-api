# FSMS API - Fuel Station Management System Backend

A comprehensive backend API for managing fuel station operations, built with Express.js and MongoDB.

## Features

- **Employee Management**: CRUD operations, attendance tracking, performance metrics
- **Fuel Sales Management**: Transaction recording, sales analytics, pump management
- **Inventory Management**: Stock tracking, low stock alerts, stock receipts
- **Financial Management**: Income/expense tracking, financial reports
- **Shift Management**: Employee shift tracking, break management
- **Reports & Analytics**: Various business reports and dashboard statistics
- **Authentication & Authorization**: JWT-based secure access control

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Environment**: dotenv for configuration management
- **Development**: Nodemon for hot reloading

## Project Structure

```
fsms-api/
├── src/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   └── auth.js               # Authentication controller
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication middleware
│   │   └── error.js              # Error handling middleware
│   ├── models/
│   │   ├── user.js               # User model
│   │   ├── employee.js           # Employee model
│   │   ├── fuel-sale.js          # Fuel sales model
│   │   ├── fuel-inventory.js     # Inventory model
│   │   ├── stock-receipt.js      # Stock receipt model
│   │   ├── shift.js              # Employee shifts model
│   │   └── financial-trasaction.js # Financial transactions model
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── employees.js          # Employee management routes
│   │   ├── fuel-sales.js         # Fuel sales routes
│   │   ├── inventory.js          # Inventory management routes
│   │   ├── financial.js          # Financial management routes
│   │   ├── shifts.js             # Shift management routes
│   │   └── reports.js            # Reports and analytics routes
│   ├── scripts/
│   │   └── init-db.js            # Database initialization script
│   ├── utils/
│   │   └── consts.js             # Application constants
│   └── server.js                 # Main server file
├── .env                          # Environment variables
├── .env.example                  # Environment variables example
├── package.json                  # Dependencies and scripts
└── README.md                     # This file
```

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fsms-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   PORT=3002
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/fsms
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d
   CLIENT_ORIGIN=http://localhost:3000
   ```

4. **Setup MongoDB**
   - Install and run MongoDB locally, or use a cloud service like MongoDB Atlas
   - Update `MONGO_URI` in your `.env` file

5. **Initialize database**
   ```bash
   npm run init-db
   ```

6. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

The server will start on `http://localhost:3002`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

### Employee Management
- `GET /api/employees` - Get all employees
- `GET /api/employees/:id` - Get employee by ID
- `POST /api/employees` - Create new employee
- `PUT /api/employees/:id` - Update employee
- `PATCH /api/employees/:id/status` - Update employee status
- `DELETE /api/employees/:id` - Delete employee (soft delete)
- `GET /api/employees/stats/dashboard` - Get employee statistics

### Fuel Sales
- `GET /api/fuel-sales` - Get all fuel sales
- `GET /api/fuel-sales/:id` - Get sale by ID
- `POST /api/fuel-sales` - Create new sale
- `PUT /api/fuel-sales/:id` - Update sale
- `DELETE /api/fuel-sales/:id` - Delete sale
- `GET /api/fuel-sales/stats/dashboard` - Get sales statistics
- `GET /api/fuel-sales/stats/range` - Get sales by date range

### Inventory Management
- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/:fuelType` - Get inventory by fuel type
- `POST /api/inventory` - Create/update inventory
- `POST /api/inventory/stock-in` - Add stock
- `GET /api/inventory/stock-receipts/all` - Get stock receipts
- `GET /api/inventory/stats/dashboard` - Get inventory statistics
- `PATCH /api/inventory/:fuelType/thresholds` - Update thresholds

### Financial Management
- `GET /api/financial` - Get all transactions
- `GET /api/financial/:id` - Get transaction by ID
- `POST /api/financial` - Create transaction
- `PUT /api/financial/:id` - Update transaction
- `DELETE /api/financial/:id` - Delete transaction
- `GET /api/financial/stats/dashboard` - Get financial statistics
- `GET /api/financial/reports/income-expenses` - Get income/expense report

### Shift Management
- `GET /api/shifts` - Get all shifts
- `GET /api/shifts/:id` - Get shift by ID
- `POST /api/shifts/start` - Start new shift
- `PATCH /api/shifts/:id/end` - End shift
- `PATCH /api/shifts/:id/break` - Add break to shift
- `GET /api/shifts/active/all` - Get active shifts
- `GET /api/shifts/stats/dashboard` - Get shift statistics
- `PATCH /api/shifts/:id/cancel` - Cancel shift

### Reports & Analytics
- `GET /api/reports/daily-sales` - Daily sales report
- `GET /api/reports/monthly-sales` - Monthly sales report
- `GET /api/reports/inventory` - Inventory report
- `GET /api/reports/employee-performance` - Employee performance report
- `GET /api/reports/financial-summary` - Financial summary report
- `GET /api/reports/dashboard-overview` - Dashboard overview

## Data Models

### Employee
- Employee ID (auto-generated)
- Personal information (name, email, phone, address)
- Role and department
- Employment details (date joined, status)
- Performance metrics (total hours, attendance rate)

### Fuel Sale
- Sale ID (auto-generated)
- Transaction details (date, pump, fuel type)
- Readings (opening, closing)
- Calculations (volume, amount)
- Attendant information
- Payment method and status

### Inventory
- Fuel type (Petrol, Diesel, Premium)
- Stock levels (current, minimum threshold, maximum capacity)
- Status indicators (good, medium, low)
- Last updated timestamp

### Shift
- Shift ID (auto-generated)
- Employee assignment
- Time tracking (start, end, breaks)
- Fuel readings (opening, closing)
- Status and notes

### Financial Transaction
- Transaction ID (auto-generated)
- Type (income, expense)
- Amount and payment method
- Category and description
- Date and reference information

## Development

### Running in Development Mode
```bash
npm run dev
```

### Environment Variables
- `PORT`: Server port (default: 3002)
- `NODE_ENV`: Environment (development/production)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `JWT_EXPIRE`: JWT token expiration time
- `CLIENT_ORIGIN`: Allowed CORS origin

### Database Initialization
The `init-db` script creates:
- Default fuel inventory (Petrol, Diesel, Premium)
- Sample employee records
- Required indexes

### Error Handling
The API includes comprehensive error handling:
- Input validation
- Database connection errors
- Authentication failures
- Authorization checks
- Not found resources

### Security Features
- JWT-based authentication
- Password hashing (bcrypt)
- CORS protection
- Input sanitization
- Role-based access control

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.