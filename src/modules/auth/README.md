# Authentication Module

This module provides a production-ready authentication system using NestJS + TypeORM + PostgreSQL.

## Features

- Phone-based authentication with OTP verification
- User management with individual and company types
- Refresh token management with automatic cleanup
- Production-ready constraints and indexes

## Entities

### User Entity

- UUID primary key
- Unique phone number with index
- Support for individual and company users
- Verification status tracking
- Timestamps for audit trail

### OTP Entity

- UUID primary key
- Phone number indexing for fast lookups
- 2-minute expiration constraint
- Single-use enforcement
- Automatic expiration handling

### RefreshToken Entity

- UUID primary key
- Cascade deletion with user
- Unique token constraint
- Expiration management

## Database Constraints

- Phone numbers must be unique across users
- OTP codes expire after 2 minutes
- OTP codes can only be used once
- Refresh tokens are automatically cleaned up when users are deleted

## Usage

### Running Migrations

```bash
# Run migrations
pnpm run migration:run

# Revert last migration
pnpm run migration:revert

# Generate new migration
pnpm run migration:generate src/migrations/MigrationName
```

### Repository Usage

```typescript
// User operations
const user = await userRepository.findByPhone('+1234567890');
await userRepository.markAsVerified(user.id);

// OTP operations
const otp = await otpRepository.create('+1234567890', '123456');
const validOtp = await otpRepository.findValidOtp('+1234567890', '123456');

// Refresh token operations
const token = await refreshTokenRepository.create(
  userId,
  tokenString,
  expiresAt,
);
await refreshTokenRepository.deleteExpiredTokens();
```

## Security Features

- Phone number uniqueness enforcement
- OTP expiration and single-use constraints
- Automatic cleanup of expired tokens
- Cascade deletion for data consistency
- Proper indexing for performance
