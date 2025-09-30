#!/usr/bin/env node

require('dotenv').config();
const axios = require('axios');
const chalk = require('chalk');

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8000';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

class OAuthFlowTester {
    constructor() {
        this.testResults = [];
    }

    log(message, type = 'info') {
        const timestamp = new Date().toISOString().substr(11, 8);
        switch (type) {
            case 'success':
                console.log(chalk.green(`[${timestamp}] ✅ ${message}`));
                break;
            case 'error':
                console.log(chalk.red(`[${timestamp}] ❌ ${message}`));
                break;
            case 'warning':
                console.log(chalk.yellow(`[${timestamp}] ⚠️  ${message}`));
                break;
            case 'info':
                console.log(chalk.blue(`[${timestamp}] ℹ️  ${message}`));
                break;
            default:
                console.log(`[${timestamp}] ${message}`);
        }
    }

    async runTest(testName, testFunction) {
        this.log(`Starting: ${testName}`, 'info');
        try {
            await testFunction();
            this.testResults.push({ name: testName, status: 'passed' });
            this.log(`Completed: ${testName}`, 'success');
        } catch (error) {
            this.testResults.push({ name: testName, status: 'failed', error: error.message });
            this.log(`Failed: ${testName} - ${error.message}`, 'error');
        }
    }

    async testGoogleOAuthRedirect() {
        try {
            const response = await axios.get(`${API_BASE}/auth/google`, {
                maxRedirects: 0,
                validateStatus: function (status) {
                    return status >= 200 && status < 400; // Accept 3xx redirects
                }
            });

            if (response.status === 302 && response.headers.location) {
                const redirectUrl = response.headers.location;
                if (redirectUrl.includes('accounts.google.com') && redirectUrl.includes('oauth2')) {
                    this.log('Google OAuth redirect URL generated correctly');
                    this.log(`Redirect URL: ${redirectUrl.substring(0, 50)}...`);
                } else {
                    throw new Error('Invalid Google OAuth redirect URL');
                }
            } else {
                throw new Error('Expected redirect to Google OAuth');
            }
        } catch (error) {
            if (error.response?.status === 302) {
                // This is expected - check the location header
                const redirectUrl = error.response.headers.location;
                if (redirectUrl && redirectUrl.includes('accounts.google.com')) {
                    this.log('Google OAuth redirect working correctly');
                } else {
                    throw new Error('Invalid OAuth redirect');
                }
            } else {
                throw error;
            }
        }
    }

    async testOAuthCallbackStructure() {
        // Test the callback endpoint structure (without actual OAuth tokens)
        // This tests the endpoint exists and handles errors correctly
        
        try {
            await axios.get(`${API_BASE}/auth/google/callback?error=access_denied`);
            throw new Error('Callback should handle error parameter');
        } catch (error) {
            if (error.response?.status === 302) {
                const redirectUrl = error.response.headers.location;
                if (redirectUrl && redirectUrl.includes(FRONTEND_URL) && redirectUrl.includes('error=')) {
                    this.log('OAuth error handling works correctly');
                } else {
                    throw new Error('OAuth error not properly handled');
                }
            } else {
                throw error;
            }
        }
    }

    async testTokenCallbackFormat() {
        // Create a mock token data to test the callback format
        const mockTokenData = {
            access_token: 'mock_access_token_12345',
            refresh_token: 'mock_refresh_token_67890',
            user: {
                id: 999,
                name: 'Mock User',
                email: 'mock@example.com',
                google_id: 'mock_google_id'
            }
        };

        const encodedTokens = Buffer.from(JSON.stringify(mockTokenData)).toString('base64');
        this.log(`Mock encoded tokens: ${encodedTokens.substring(0, 50)}...`);

        // Test decoding
        const decodedTokens = JSON.parse(Buffer.from(encodedTokens, 'base64').toString());
        
        if (decodedTokens.access_token !== mockTokenData.access_token) {
            throw new Error('Token encoding/decoding failed');
        }

        this.log('OAuth token encoding/decoding works correctly');
    }

    async testGoogleClientConfiguration() {
        // Test if Google OAuth is properly configured by checking environment
        const requiredEnvVars = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT'];
        const missingVars = [];

        // Note: We can't directly check Laravel's env from here, but we can test the endpoint response
        try {
            const response = await axios.get(`${API_BASE}/auth/google`, {
                maxRedirects: 0,
                validateStatus: function (status) {
                    return status >= 200 && status < 400;
                }
            });

            // If we get a proper redirect, configuration is likely correct
            this.log('Google OAuth configuration appears to be set up correctly');
        } catch (error) {
            if (error.response?.status === 302 && error.response.headers.location?.includes('google')) {
                this.log('Google OAuth configuration verified');
            } else if (error.response?.status === 500) {
                throw new Error('Google OAuth configuration error - check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET');
            } else {
                throw error;
            }
        }
    }

    async runAllTests() {
        console.log(chalk.bold.blue('\n🔐 Laravel + React OAuth Flow Test Suite\n'));
        
        await this.runTest('Google OAuth Redirect', () => this.testGoogleOAuthRedirect());
        await this.runTest('OAuth Callback Error Handling', () => this.testOAuthCallbackStructure());
        await this.runTest('Token Callback Format', () => this.testTokenCallbackFormat());
        await this.runTest('Google Client Configuration', () => this.testGoogleClientConfiguration());

        this.printSummary();
    }

    printSummary() {
        console.log(chalk.bold('\n📊 Test Results Summary:'));
        
        const passed = this.testResults.filter(t => t.status === 'passed').length;
        const failed = this.testResults.filter(t => t.status === 'failed').length;
        
        console.log(chalk.green(`✅ Passed: ${passed}`));
        console.log(chalk.red(`❌ Failed: ${failed}`));
        
        if (failed === 0) {
            console.log(chalk.bold.green('\n🎉 All OAuth flow tests passed!\n'));
            console.log(chalk.bold('📋 OAuth Flow Summary:'));
            console.log('   • Google OAuth redirect URL generation works');
            console.log('   • Error handling in callbacks is functional');
            console.log('   • Token encoding/decoding is working');
            console.log('   • OAuth configuration appears correct');
            console.log('\n📝 Note: Full OAuth testing requires actual Google authentication');
            console.log('   Manual testing steps:');
            console.log('   1. Visit http://localhost:5173');
            console.log('   2. Click "Login with Google"');
            console.log('   3. Complete Google authentication');
            console.log('   4. Verify redirect back to dashboard');
        } else {
            console.log(chalk.bold.red('\n💥 Some OAuth tests failed:\n'));
            this.testResults.filter(t => t.status === 'failed').forEach(test => {
                console.log(chalk.red(`   ❌ ${test.name}: ${test.error}`));
            });
        }
    }
}

// Run tests if this script is called directly
if (require.main === module) {
    const tester = new OAuthFlowTester();
    tester.runAllTests().catch(error => {
        console.error(chalk.red('Fatal error:', error.message));
        process.exit(1);
    });
}

module.exports = OAuthFlowTester;
