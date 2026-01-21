# LocalEventFinder - Admin Credentials Documentation

## Overview

This document provides comprehensive information about the admin credentials system for the LocalEventFinder application, including setup, authentication, and security considerations.

## Default Admin Credentials

### Primary Admin Account
- **Email**: `admin@localeventfinder.com`
- **Password**: `admin123456`
- **Username**: `admin`
- **Role**: `admin`

> ⚠️ **Security Warning**: These are default credentials and should be changed immediately in production environments.

## Admin Account Setup

### Creating Admin Account

The admin account is created using the dedicated script:

```bash
cd backend
node createAdmin.js
```

### What the Script Does

1. **Connects to MongoDB** using the `MONGO_URI` environment variable
2. **Checks for existing admin** with email `admin@localeventfinder.com`
3. **Updates existing user** to admin role if found
4. **Creates new admin user** if not found
5. **Automatically hashes password** using bcrypt with cost factor of 12

### Script Output

```
Connected to MongoDB
Admin user created successfully
Admin credentials:
Email: admin@localeventfinder.com
Password: admin123456
Role: admin
Database connection closed
```

## User Model Structure

### Admin User Properties

```javascript
{
  username: "admin",           // String, 3-30 characters
  email: "admin@localeventfinder.com", // Unique, validated email
  password: "hashed_password", // Bcrypt hashed, min 6 characters
  role: "admin",              // Enum: ['user', 'admin']
  createdAt: Date,            // Auto-generated
  updatedAt: Date             // Auto-generated
}
```

### Role Types

- **`user`**: Default role for regular users
- **`admin`**: Administrative privileges with full system access

## Authentication System

### JWT Token Generation

- **Secret**: Uses `JWT_SECRET` environment variable
- **Expiration**: 1 day (24 hours)
- **Algorithm**: Default (HS256)

### Admin Authentication Middleware

The `adminAuth` middleware provides:

1. **User Authentication Check**: Verifies JWT token
2. **User Existence Validation**: Checks user exists in database
3. **Role Authorization**: Ensures user has `admin` role
4. **Request Enhancement**: Attaches full user object to request

### Authentication Flow

```
1. Client Login → JWT Token Generated
2. Protected Admin Route → auth middleware → adminAuth middleware
3. Token Validation → User Lookup → Role Check → Access Granted/Denied
```

## Security Features

### Password Security
- **Hashing Algorithm**: Bcrypt with salt rounds of 12
- **Pre-save Hook**: Automatic password hashing on user creation/update
- **Password Comparison**: Secure `matchPassword` method

### Access Control
- **Role-based Authorization**: Admin role required for admin endpoints
- **Middleware Protection**: All admin routes protected by `adminAuth` middleware
- **JWT Validation**: Token-based authentication

### Error Handling
- **401 Unauthorized**: Missing or invalid token
- **403 Forbidden**: Valid user but insufficient permissions
- **500 Server Error**: Database or system errors

## Environment Variables Required

```env
# Database Configuration
MONGO_URI=mongodb://localhost:27017/localeventfinder

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here

# Add other environment variables as needed
```

## Admin Endpoints

### Authentication Required
All admin endpoints require:
1. Valid JWT token in Authorization header
2. User with `admin` role

### Typical Admin Routes
- `POST /api/admin/events` - Create events
- `GET /api/admin/events` - Manage events
- `PUT /api/admin/events/:id` - Update events
- `DELETE /api/admin/events/:id` - Delete events

## Security Best Practices

### Production Recommendations

1. **Change Default Credentials**
   ```javascript
   // Create custom admin with strong password
   const adminUser = new User({
     username: 'your_admin_username',
     email: 'your_admin@yourcompany.com',
     password: 'StrongPassword123!@#',
     role: 'admin'
   });
   ```

2. **Secure JWT Secret**
   - Use cryptographically strong secret (256+ bits)
   - Store in environment variables
   - Rotate periodically

3. **Password Policy**
   - Minimum 8 characters
   - Include uppercase, lowercase, numbers, symbols
   - Regular password rotation

4. **Additional Security Measures**
   - Enable rate limiting
   - Implement account lockout
   - Add two-factor authentication
   - Use HTTPS in production
   - Regular security audits

### Database Security
- Use strong MongoDB credentials
- Enable MongoDB authentication
- Restrict database access by IP
- Regular database backups

## Development vs Production

### Development
- Default credentials acceptable
- Local MongoDB instance
- Simple JWT secret

### Production
- **MUST** change default credentials
- Secure database hosting
- Strong environment variables
- SSL/TLS encryption
- Regular security updates

## Troubleshooting

### Common Issues

1. **Admin Login Failed**
   - Verify credentials match exactly
   - Check database connection
   - Ensure admin account exists

2. **Access Denied**
   - Confirm user has `admin` role
   - Verify JWT token validity
   - Check middleware chain

3. **Database Connection**
   - Verify `MONGO_URI` in environment
   - Check MongoDB service status
   - Ensure network connectivity

### Debug Commands

```bash
# Check if admin user exists
node -e "
import User from './models/User.js';
import mongoose from 'mongoose';
await mongoose.connect(process.env.MONGO_URI);
const admin = await User.findOne({email: 'admin@localeventfinder.com'});
console.log('Admin user:', admin);
process.exit();
"
```

## Contact & Support

For issues related to admin credentials:
1. Check this documentation
2. Verify environment configuration
3. Test with development credentials
4. Review application logs

---

**Last Updated**: January 21, 2026  
**Version**: 1.0.0  
**Author**: LocalEventFinder Development Team