# Laravel + React Authentication System with Refresh Token Implementation

This project demonstrates a complete authentication system with both regular (email/password) and OAuth (Google) flows using Laravel backend and React frontend, featuring advanced refresh token implementation with automatic rotation.

## 🎯 System Overview

### Authentication Flows Supported
1. **Regular Authentication**: Email/password registration and login
2. **OAuth Authentication**: Google OAuth integration
3. **Unified Login**: OAuth users can set passwords for dual authentication
4. **Refresh Token Security**: Automatic token rotation with multi-device support

### Key Security Features
- **Short-lived Access Tokens**: 15-minute expiration for security
- **Long-lived Refresh Tokens**: 30-day expiration for convenience
- **Automatic Token Rotation**: Each refresh generates new tokens and invalidates old ones
- **Multi-device Support**: Each device gets unique refresh tokens
- **Session Management**: Individual device logout and logout from all devices

## 🏗️ Architecture

### Backend (Laravel 12)
```
backend/
├── app/
│   ├── Http/Controllers/
│   │   ├── AuthController.php          # Main authentication logic
│   │   └── SocialAuthController.php    # OAuth handling
│   └── Models/
│       ├── User.php                    # User model with refresh token methods
│       └── RefreshToken.php            # Refresh token model with rotation
├── database/
│   └── migrations/
│       ├── create_users_table.php      # Users with nullable password
│       ├── create_refresh_tokens_table.php # Refresh token schema
│       └── create_personal_access_tokens_table.php # Sanctum tokens
└── routes/
    ├── api.php                         # API routes with auth endpoints
    └── web.php                         # OAuth callback routes
```

### Frontend (React 19 + TypeScript)
```
frontend/
├── src/
│   ├── components/
│   │   ├── Login.tsx                   # Login form with OAuth
│   │   ├── Register.tsx                # Registration form
│   │   ├── Dashboard.tsx               # Protected dashboard
│   │   └── AuthCallback.tsx            # OAuth callback handler
│   ├── contexts/
│   │   └── AuthContext.tsx             # Authentication state management
│   └── config/
│       └── api.ts                      # API configuration
└── .env.local                          # Environment variables
```

## 🔐 Refresh Token Implementation Details

### Token Flow

1. **Initial Authentication**
   ```
   User Login/Register → Server generates:
   ├── Access Token (15 min expiry)
   └── Refresh Token (30 day expiry)
   ```

2. **Token Refresh Process**
   ```
   Client sends refresh token → Server:
   ├── Validates refresh token
   ├── Generates new access token
   ├── Generates new refresh token
   ├── Invalidates old refresh token
   └── Returns new token pair
   ```

3. **Automatic Frontend Handling**
   ```
   API Request → 401 Response → Auto-refresh → Retry Request
   ```

### Database Schema

#### refresh_tokens table
```sql
CREATE TABLE refresh_tokens (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    token VARCHAR(128) UNIQUE NOT NULL,
    device_name VARCHAR(255),
    expires_at TIMESTAMP NOT NULL,
    last_used_at TIMESTAMP,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    INDEX(user_id, expires_at),
    INDEX(token, expires_at),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Key Implementation Files

#### 1. RefreshToken Model (`app/Models/RefreshToken.php`)
```php
class RefreshToken extends Model
{
    protected $fillable = ['user_id', 'token', 'device_name', 'expires_at'];
    
    public static function createForUser(User $user, string $deviceName): self
    {
        // Creates secure token with 30-day expiration
    }
    
    public function rotate(): self
    {
        // Invalidates current token and creates new one
    }
    
    public function isExpired(): bool
    {
        // Checks if token is expired
    }
}
```

#### 2. AuthController (`app/Http/Controllers/AuthController.php`)
```php
class AuthController extends Controller
{
    public function refreshToken(Request $request): JsonResponse
    {
        // Validates refresh token
        // Rotates tokens
        // Returns new token pair
    }
    
    public function logout(): JsonResponse
    {
        // Invalidates current device tokens
    }
    
    public function logoutAll(): JsonResponse
    {
        // Invalidates all user tokens across devices
    }
}
```

#### 3. Frontend AuthContext (`src/contexts/AuthContext.tsx`)
```typescript
export const AuthProvider = ({ children }) => {
    // Automatic token refresh on 401 responses
    // Token storage management
    // Session persistence
    // Multi-device logout support
};
```

## 🚀 API Endpoints

### Authentication Routes
```
POST /api/auth/register        # User registration
POST /api/auth/login           # User login
POST /api/auth/refresh         # Token refresh
POST /api/auth/logout          # Single device logout
POST /api/auth/logout-all      # Multi-device logout
GET  /api/auth/me              # Get current user
POST /api/auth/set-password    # Set password for OAuth users
```

### OAuth Routes
```
GET  /auth/google              # Initiate Google OAuth
GET  /auth/google/callback     # Handle OAuth callback
```

## 🛡️ Security Features

### Token Security
- **Cryptographically Secure**: Using random_bytes() for token generation
- **Unique Constraints**: Database ensures token uniqueness
- **Expiration Handling**: Automatic cleanup of expired tokens
- **Device Tracking**: Each device gets unique tokens for granular control

### Session Management
- **Individual Sessions**: Each device/browser gets separate tokens
- **Selective Logout**: Users can logout specific devices
- **Session Monitoring**: Track last used timestamps for each token

### Frontend Security
- **Automatic Refresh**: Seamless token renewal without user intervention
- **Error Handling**: Graceful fallback on refresh failures
- **Secure Storage**: Tokens stored in localStorage with proper cleanup

## 🧪 Testing

### Automated Test Script
```bash
node test_refresh_tokens.js
```

This script tests:
- User registration with token generation
- Token rotation functionality
- Old token invalidation
- Multi-device logout
- Error handling

### Manual Testing Flow
1. Register/login via web interface
2. Monitor token refresh in browser network tab
3. Test logout from current device
4. Test logout from all devices
5. Verify OAuth flow with Google

## 🔧 Configuration

### Backend Configuration (`config/sanctum.php`)
```php
'access_token_expiration' => 15, // minutes
'refresh_token_expiration' => 30 * 24 * 60, // 30 days in minutes
```

### Frontend Configuration (`.env.local`)
```bash
VITE_API_BASE_URL=http://localhost:8000
VITE_GOOGLE_OAUTH_URL=http://localhost:8000/auth/google
```

### Environment Variables
```bash
# Backend (.env)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT=http://localhost:8000/auth/google/callback
FRONTEND_URL=http://localhost:5173

# Frontend (.env.local)
VITE_API_BASE_URL=http://localhost:8000
```

## 📱 Multi-Device Support

The system supports multiple concurrent sessions:

1. **Device Identification**: Each login creates a device-specific refresh token
2. **Independent Sessions**: Tokens for different devices are managed separately
3. **Selective Logout**: Users can logout specific devices or all devices
4. **Session Monitoring**: Track active sessions per user

## 🎨 User Experience Features

### Seamless Authentication
- Automatic token refresh prevents session interruptions
- No manual re-login required for short-term token expiration
- Graceful handling of network errors during refresh

### Flexible Login Options
- OAuth users can set passwords for dual authentication methods
- Regular users can link Google accounts
- Unified authentication flow regardless of registration method

### Enhanced Security Controls
- Users can logout from all devices for security
- Real-time session management
- Clear authentication status throughout the application

## 🚀 Production Considerations

### Security Recommendations
1. Use HTTPS in production
2. Implement rate limiting on auth endpoints
3. Set up proper CORS policies
4. Monitor authentication metrics
5. Implement session timeout warnings

### Scalability Features
- Database indexes for efficient token lookups
- Cleanup job for expired tokens
- Stateless token validation
- Horizontal scaling support

### Monitoring & Analytics
- Track token refresh rates
- Monitor authentication failures
- Session duration analytics
- Device/platform usage statistics

## 📚 Understanding the Authentication Flow

This implementation provides a complete understanding of:

1. **Traditional Authentication**: How email/password flows work
2. **OAuth Integration**: Third-party authentication handling
3. **Token Management**: Access and refresh token lifecycle
4. **Security Best Practices**: Token rotation and session management
5. **Frontend Integration**: Seamless user experience with automatic token handling

The system demonstrates production-ready authentication with security, usability, and scalability in mind.
