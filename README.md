# Laravel + React Authentication System

This project demonstrates a complete authentication system with both regular (email/password) and OAuth (Google) flows using Laravel backend and React frontend.

## Features

- **Regular Authentication**: Email/password registration and login
- **OAuth Authentication**: Sign in with Google
- **Session Management**: Token-based authentication using Laravel Sanctum
- **Protected Routes**: Route protection in React
- **Modern UI**: Clean, responsive design with Tailwind CSS

## Project Structure

```
├── backend/           # Laravel API backend
│   ├── app/Http/Controllers/
│   │   ├── AuthController.php      # Regular auth endpoints
│   │   └── SocialAuthController.php # OAuth endpoints
│   ├── routes/
│   │   ├── api.php                 # API routes
│   │   └── web.php                 # OAuth routes
│   └── database/migrations/        # Database schema
├── frontend/          # React frontend
│   ├── src/
│   │   ├── components/             # React components
│   │   ├── contexts/AuthContext.tsx # Authentication state management
│   │   └── App.tsx                 # Main application
```

## Setup Instructions

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- npm/yarn

### Backend Setup

1. **Install dependencies**:
   ```bash
   cd backend
   composer install
   ```

2. **Configure environment**:
   - Copy `.env.example` to `.env` if needed
   - The `.env` file is already configured for local development

3. **Set up Google OAuth** (required for Google login):
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `http://localhost:8000/auth/google/callback`
   - Update `.env` file with your credentials:
     ```
     GOOGLE_CLIENT_ID=your_actual_google_client_id
     GOOGLE_CLIENT_SECRET=your_actual_google_client_secret
     ```

4. **Run migrations**:
   ```bash
   php artisan migrate
   ```

5. **Start the server**:
   ```bash
   php artisan serve
   ```

### Frontend Setup

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

## How the Authentication Works

### Regular Authentication Flow

1. **Registration**:
   - User fills registration form
   - Frontend sends POST to `/api/register`
   - Laravel validates data and creates user
   - Laravel returns user data and Sanctum token
   - Frontend stores token and redirects to dashboard

2. **Login**:
   - User enters credentials
   - Frontend sends POST to `/api/login`
   - Laravel validates credentials
   - Laravel returns user data and Sanctum token
   - Frontend stores token and redirects to dashboard

3. **Session Management**:
   - Token stored in localStorage
   - Added to Authorization header for API requests
   - Protected routes check for valid token

### OAuth (Google) Flow

1. **Initiation**:
   - User clicks "Sign in with Google"
   - Redirected to `http://localhost:8000/auth/google`
   - Laravel redirects to Google OAuth

2. **Authorization**:
   - User authorizes the application
   - Google redirects to `/auth/google/callback`
   - Laravel processes the callback

3. **User Creation/Login**:
   - Laravel gets user info from Google
   - Creates new user or finds existing one
   - Generates Sanctum token
   - Redirects to frontend with token

4. **Frontend Processing**:
   - AuthCallback component processes the token
   - Stores token and redirects to dashboard

### Session Persistence

- **Token Storage**: Tokens stored in localStorage
- **Automatic Authentication**: App checks for valid token on load
- **API Requests**: All authenticated requests include Bearer token
- **Logout**: Removes token from storage and revokes on server

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout (requires auth)
- `GET /api/me` - Get current user (requires auth)

### OAuth
- `GET /auth/google` - Redirect to Google OAuth
- `GET /auth/google/callback` - Handle Google callback

## Frontend Routes

- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - Protected dashboard (requires auth)
- `/auth/callback` - OAuth callback handler
- `/` - Redirects to dashboard

## Security Features

1. **CSRF Protection**: Handled by Laravel Sanctum
2. **CORS Configuration**: Properly configured for frontend domain
3. **Token Expiration**: Sanctum tokens have configurable expiration
4. **Route Protection**: Both backend and frontend route protection
5. **Input Validation**: Server-side validation for all inputs

## Testing the System

### Automated Test Suite

The project includes comprehensive automated tests in the `tests/` directory:

```bash
# Install test dependencies
cd tests
npm install

# Run all tests
npm run test:all

# Run individual test suites
npm run test          # Refresh token tests
npm run test:auth     # Authentication flow tests
npm run test:oauth    # OAuth flow tests
```

### Test Coverage
- ✅ User registration and login
- ✅ Refresh token rotation and security
- ✅ OAuth integration
- ✅ Session management
- ✅ Error handling and security
- ✅ Multi-device support

See `tests/README.md` for detailed testing documentation.

### Manual Testing

1. **Regular Registration**:
   - Go to `http://localhost:5173/register`
   - Fill the form and submit
   - Should redirect to dashboard

2. **Regular Login**:
   - Go to `http://localhost:5173/login`
   - Enter credentials and submit
   - Should redirect to dashboard

3. **Google OAuth**:
   - Click "Sign in with Google" on login/register page
   - Authorize the application
   - Should redirect to dashboard

4. **Session Persistence**:
   - Refresh the page while logged in
   - Should stay logged in

5. **Logout**:
   - Click logout button
   - Should redirect to login page
   - Token should be removed

## Troubleshooting

### Common Issues

1. **CORS Errors**: Check that `cors.php` includes frontend URL
2. **OAuth Redirect Mismatch**: Ensure Google Console redirect URI matches exactly
3. **Token Issues**: Clear localStorage if authentication seems stuck
4. **Database Errors**: Run `php artisan migrate:fresh` if needed

### Debug Steps

1. Check browser console for errors
2. Check Laravel logs in `storage/logs/`
3. Verify .env configuration
4. Test API endpoints with curl/Postman

## Key Concepts Learned

1. **API Authentication**: Token-based auth with Laravel Sanctum
2. **OAuth Flow**: Complete OAuth 2.0 implementation
3. **Session Management**: Persistent sessions across page refreshes
4. **Route Protection**: Both server and client-side protection
5. **State Management**: React Context for auth state
6. **Security**: CORS, CSRF, input validation

This project provides a solid foundation for understanding modern web authentication patterns!
