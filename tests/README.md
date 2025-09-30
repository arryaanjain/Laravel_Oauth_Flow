# Laravel + React Authentication Test Suite

This directory contains comprehensive test scripts for the Laravel + React authentication system.

## 📁 Test Structure

```
tests/
├── package.json                    # Test dependencies and scripts
├── .env.example                   # Environment configuration template
├── refresh-token-test.js          # Refresh token rotation tests
├── auth-flow-test.js             # Basic authentication flow tests
├── oauth-flow-test.js            # OAuth integration tests
└── README.md                     # This file
```

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   cd tests
   cp .env.example .env
   npm install
   ```

2. **Configure Environment**
   Edit `.env` file with your API settings:
   ```bash
   API_BASE_URL=http://localhost:8000
   FRONTEND_URL=http://localhost:5173
   ```

3. **Run Tests**
   ```bash
   # Run all tests
   npm run test:all
   
   # Run individual test suites
   npm run test          # Refresh token tests
   npm run test:auth     # Authentication flow tests
   npm run test:oauth    # OAuth flow tests
   ```

## 🧪 Test Suites

### 1. Refresh Token Tests (`refresh-token-test.js`)
Tests the complete refresh token rotation implementation:
- ✅ User registration with token generation
- ✅ Authenticated API requests
- ✅ Token refresh with rotation
- ✅ Old token invalidation
- ✅ New token functionality
- ✅ Multi-device logout
- ✅ Token cleanup after logout

**Command:** `npm run test`

### 2. Authentication Flow Tests (`auth-flow-test.js`)
Tests basic authentication workflows:
- ✅ User registration
- ✅ User login
- ✅ Invalid login rejection
- ✅ Protected endpoint access
- ✅ Unauthorized access rejection
- ✅ User logout
- ✅ Post-logout access rejection

**Command:** `npm run test:auth`

### 3. OAuth Flow Tests (`oauth-flow-test.js`)
Tests OAuth integration (partial automation):
- ✅ Google OAuth redirect generation
- ✅ Callback error handling
- ✅ Token encoding/decoding
- ✅ Configuration validation

**Command:** `npm run test:oauth`

## 🔧 Configuration Options

### Environment Variables (`.env`)

```bash
# API Configuration
API_BASE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173

# Test User Settings
TEST_USER_NAME=Test User
TEST_USER_EMAIL_PREFIX=test_user_
TEST_USER_PASSWORD=password123

# Test Behavior
CLEANUP_TEST_USERS=true
VERBOSE_LOGGING=true
```

### Dependencies
- **axios**: HTTP client for API requests
- **chalk**: Colored console output
- **dotenv**: Environment variable loading
- **nodemon**: Development file watching (optional)

## 📊 Test Output

The tests provide detailed colored output:
- 🔵 **Info**: General test information
- 🟢 **Success**: Passed tests
- 🔴 **Error**: Failed tests
- 🟡 **Warning**: Warnings and cleanup notices

### Sample Output
```
🔐 Laravel + React Refresh Token Implementation Test Suite

[12:34:56] ℹ️  Starting: User Registration
[12:34:56] ✅ User registered: ID 123, Email: test_user_1696089296@example.com
[12:34:56] ✅ Completed: User Registration

📊 Test Results Summary:
✅ Passed: 7
❌ Failed: 0

🎉 All tests passed! Refresh token implementation is working correctly.
```

## 🛠️ Troubleshooting

### Common Issues

1. **Connection Refused**
   - Ensure Laravel server is running: `php artisan serve`
   - Check API_BASE_URL in `.env`

2. **OAuth Tests Failing**
   - Verify Google OAuth credentials in Laravel `.env`
   - Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET

3. **Database Errors**
   - Run Laravel migrations: `php artisan migrate`
   - Check database connection

### Debug Mode
Enable verbose logging in `.env`:
```bash
VERBOSE_LOGGING=true
```

## 🔄 Manual Testing

For complete OAuth testing, manual steps are required:

1. Start both servers:
   ```bash
   # Terminal 1: Laravel
   cd backend && php artisan serve
   
   # Terminal 2: React
   cd frontend && npm run dev
   ```

2. Visit `http://localhost:5173`
3. Test both login methods:
   - Register/login with email/password
   - Login with Google OAuth
4. Test dashboard features:
   - Password setting for OAuth users
   - Logout from current device
   - Logout from all devices

## 📝 Adding New Tests

To add new test cases:

1. **Create new test file**:
   ```javascript
   #!/usr/bin/env node
   require('dotenv').config();
   // Your test implementation
   ```

2. **Add to package.json**:
   ```json
   {
     "scripts": {
       "test:new": "node new-test.js"
     }
   }
   ```

3. **Follow test patterns**:
   - Use chalk for colored output
   - Implement proper error handling
   - Include cleanup procedures
   - Provide summary reports

## 🎯 Test Coverage

Current test coverage includes:
- ✅ User registration and login
- ✅ Token generation and validation
- ✅ Refresh token rotation
- ✅ Session management
- ✅ OAuth redirect handling
- ✅ Error handling and security
- ✅ Multi-device support

## 🔐 Security Considerations

The tests verify:
- Token expiration handling
- Secure token rotation
- Proper invalidation of old tokens
- Authorization checks
- Session isolation between devices

## 🚀 CI/CD Integration

These tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions step
- name: Run Authentication Tests
  run: |
    cd tests
    npm install
    cp .env.example .env
    npm run test:all
```
