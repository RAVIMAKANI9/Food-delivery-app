# Authentication and Model Fixes

This document outlines the comprehensive security and validation improvements made to the food delivery platform backend.

## Issues Fixed

### 1. User Model Reference Issues
- **Problem**: `models/User.js` registered the model as `'User '` (with trailing space)
- **Solution**: Changed to `mongoose.model('User', userSchema)`
- **Impact**: Fixed references in `Order.js` and `Review.js` models

### 2. Enhanced User Model Validation
- Added email format validation with regex
- Added password minimum length validation (6 characters)
- Added `isAdmin` field for role-based access
- Added pre-save hook for automatic password hashing
- Added `comparePassword` method for secure password verification
- Added proper indexes for performance

### 3. Authentication Middleware
- Created `middleware/auth.js` with:
  - `authenticateToken`: Validates JWT tokens and attaches `req.user`
  - `requireAdmin`: Ensures user has admin privileges
  - `optionalAuth`: Non-failing authentication for public endpoints
  - Proper error handling for expired/invalid tokens

### 4. Input Validation
- Implemented `express-validator` across all routes
- Added comprehensive validation rules for:
  - User registration/login (email format, password length)
  - Product creation (name, description, price, URL validation)
  - Category management (name length, description limits)
  - Order creation (items array, total validation, MongoDB IDs)
  - Review submission (rating range, comment length)
  - Payment processing (amount validation, method validation)

### 5. Route Security
- **Protected endpoints** (require authentication):
  - User profile management
  - Order creation and management
  - Review creation and management
  - Payment processing
  - Product/Category CRUD (admin only)

- **Public endpoints**:
  - Product browsing (with search, pagination, filtering)
  - Category listing
  - Health check

### 6. Enhanced Error Handling
- Consistent error response format
- Detailed validation error messages
- Proper HTTP status codes
- Global error handler in `server.js`
- 404 handler for undefined routes

### 7. Security Improvements
- Passwords no longer logged in console
- Automatic password hashing with bcrypt
- JWT token validation with proper error messages
- User association based on authenticated user ID (not client-provided)
- Admin role verification for sensitive operations

### 8. Testing Infrastructure
- Added Jest and Supertest for integration testing
- Created comprehensive test suite covering:
  - Input validation
  - Authentication protection
  - Route structure validation
  - Error handling
- Test scripts for CI/CD integration

## API Endpoints

### Authentication
- `POST /api/users/register` - User registration with validation
- `POST /api/users/login` - User login with validation
- `GET /api/users/profile` - Get current user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)
- `GET /api/users` - Get all users (admin only)

### Products
- `GET /api/products` - Public product listing with search/filter
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Categories
- `GET /api/categories` - Public category listing
- `GET /api/categories/:id` - Get category details
- `GET /api/categories/slug/:slug` - Get category by slug
- `POST /api/categories` - Create category (admin only)
- `PUT /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

### Orders
- `POST /api/orders` - Create order (protected)
- `GET /api/orders/my-orders` - Get user's orders (protected)
- `GET /api/orders/:id` - Get specific order (protected)
- `PUT /api/orders/:id/status` - Update order status (admin only)
- `PUT /api/orders/:id/cancel` - Cancel order (protected/admin)

### Reviews
- `POST /api/reviews` - Create review (protected)
- `GET /api/reviews/product/:productId` - Get product reviews (public)
- `GET /api/reviews/my-reviews` - Get user's reviews (protected)
- `PUT /api/reviews/:id` - Update review (protected, author only)
- `DELETE /api/reviews/:id` - Delete review (protected, author only)

### Payments
- `POST /api/payments` - Create payment (protected)
- `GET /api/payments/order/:orderId` - Get payment by order (protected)
- `GET /api/payments/:id` - Get payment details (protected)
- `PUT /api/payments/:id/status` - Update payment status (admin only)
- `GET /api/payments` - Get all payments (admin only)

### System
- `GET /api/health` - Health check endpoint

## Environment Variables

```bash
MONGO_URI=mongodb://localhost:27017/food-delivery
PORT=5001
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=1h
NODE_ENV=development
```

## Running the Application

### Development
```bash
npm install
npm run dev  # Uses nodemon for auto-restart
```

### Production
```bash
npm start
```

### Testing
```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

## Security Features

1. **Input Validation**: All inputs are validated before processing
2. **Authentication**: JWT-based authentication with proper token validation
3. **Authorization**: Role-based access control (user/admin)
4. **Password Security**: Automatic hashing, no plaintext logging
5. **Error Handling**: Consistent, non-revealing error messages
6. **Data Integrity**: User association based on authenticated identity

## Validation Rules

### User Registration/Login
- Email: Valid email format required
- Password: Minimum 6 characters
- Full Name: Required, trimmed

### Product Management
- Name: Required, max 200 characters
- Description: Required
- Price: Positive number
- Image URL: Valid URL (optional)

### Order Processing
- Items: Non-empty array required
- Product IDs: Valid MongoDB IDs
- Quantities: Positive integers
- Total: Positive number

### Reviews
- Rating: Integer between 1-5
- Comment: Max 1000 characters (optional)
- Product ID: Valid MongoDB ID required

## Acceptance Criteria Met

✅ **Register/login no longer log plaintext passwords**
✅ **Respond with 400s for invalid payloads**
✅ **Protected endpoints return 401/403 when no/invalid JWT provided**
✅ **Protected endpoints succeed when valid token supplied**
✅ **Orders, reviews, and cart data reference corrected User model**
✅ **Automated tests covering auth + validation run via `npm test`**

## Next Steps

1. Set up MongoDB database
2. Configure proper JWT secret in production
3. Set up CI/CD pipeline with test execution
4. Consider adding rate limiting
5. Implement request logging for monitoring