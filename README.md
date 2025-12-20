# TableMate Backend API

Node.js MVC Backend with Role-Based JWT Authentication

## Features

- **Role-Based Authentication**: Admin, Vendor, and User roles
- **JWT Authentication**: Secure token-based authentication using Passport.js
- **Two Collections**: 
  - `AdminVendor`: Shared collection for admins and vendors
  - `User`: Separate collection for regular users
- **Flexible Schema**: Models accept additional fields dynamically
- **RESTful API**: Standard REST endpoints for all operations

## Tech Stack

- Node.js & Express.js
- MongoDB & Mongoose
- Passport.js with JWT Strategy
- bcryptjs for password hashing

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/admin-vendor/register` | Register admin/vendor |
| POST | `/api/auth/admin-vendor/login` | Login admin/vendor |
| POST | `/api/auth/user/register` | Register user |
| POST | `/api/auth/user/login` | Login user |

### Admin/Vendor Routes (Protected)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/admin-vendor/profile` | Get profile | Admin/Vendor |
| PUT | `/api/admin-vendor/profile` | Update profile | Admin/Vendor |
| GET | `/api/admin-vendor/all` | List all | Admin only |
| GET | `/api/admin-vendor/:id` | Get by ID | Admin only |
| PUT | `/api/admin-vendor/:id` | Update by ID | Admin only |
| DELETE | `/api/admin-vendor/:id` | Delete by ID | Admin only |

### User Routes (Protected)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/users/profile` | Get profile | User |
| PUT | `/api/users/profile` | Update profile | User |
| GET | `/api/users/all` | List all | Admin only |
| GET | `/api/users/:id` | Get by ID | Admin only |
| PUT | `/api/users/:id` | Update by ID | Admin only |
| DELETE | `/api/users/:id` | Delete by ID | Admin only |

## Environment Variables

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

## Project Structure

```
src/
├── config/         # Database and passport configuration
├── controllers/    # Request handlers
├── middleware/     # Auth and validation middleware
├── models/         # Mongoose models
├── routes/         # API routes
├── utils/          # Helper functions
├── app.js          # Express app setup
└── server.js       # Server entry point
```

## Deployment

This project includes automated CI/CD deployment using GitHub Actions.

### Quick Deployment Setup

1. **Set up your server** (run once):
   ```bash
   # Copy setup script to server
   scp scripts/setup-server.sh user@server:~/
   
   # SSH and run setup
   ssh user@server
   ./setup-server.sh
   ```

2. **Configure GitHub Secrets**:
   - `SERVER_HOST` - Your server IP/hostname
   - `SERVER_USERNAME` - SSH username
   - `SERVER_SSH_KEY` - Private SSH key
   - `DEPLOY_PATH` - App directory path

3. **Deploy**: Push to `develop` branch - deployment happens automatically!

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).