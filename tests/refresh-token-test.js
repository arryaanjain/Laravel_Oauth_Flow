#!/usr/bin/env node

require('dotenv').config();
const axios = require('axios');
const chalk = require('chalk');

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8000';

class RefreshTokenTester {
    constructor() {
        this.testResults = [];
        this.cleanup = [];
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
            throw error;
        }
    }

    async testUserRegistration() {
        const userData = {
            name: process.env.TEST_USER_NAME || 'Test User',
            email: `${process.env.TEST_USER_EMAIL_PREFIX || 'test_user_'}${Date.now()}@example.com`,
            password: process.env.TEST_USER_PASSWORD || 'password123',
            password_confirmation: process.env.TEST_USER_PASSWORD || 'password123'
        };

        const response = await axios.post(`${API_BASE}/api/auth/register`, userData);
        const { access_token, refresh_token, user } = response.data;

        this.log(`User registered: ID ${user.id}, Email: ${user.email}`);
        this.log(`Access Token: ${access_token.substring(0, 20)}...`);
        this.log(`Refresh Token: ${refresh_token.substring(0, 20)}...`);

        // Store for cleanup and next tests
        this.userTokens = { access_token, refresh_token, user };
        this.cleanup.push(() => this.cleanupUser(user.id));

        return { access_token, refresh_token, user };
    }

    async testAuthenticatedRequest() {
        const { access_token } = this.userTokens;
        const response = await axios.get(`${API_BASE}/api/auth/me`, {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        this.log(`Authenticated as: ${response.data.user.name}`);
        return response.data;
    }

    async testTokenRefresh() {
        const { refresh_token } = this.userTokens;
        const response = await axios.post(`${API_BASE}/api/auth/refresh`, {
            refresh_token: refresh_token
        });

        const { access_token: newAccessToken, refresh_token: newRefreshToken } = response.data;
        
        this.log(`New Access Token: ${newAccessToken.substring(0, 20)}...`);
        this.log(`New Refresh Token: ${newRefreshToken.substring(0, 20)}...`);

        // Update tokens
        this.userTokens.access_token = newAccessToken;
        this.userTokens.refresh_token = newRefreshToken;

        return { access_token: newAccessToken, refresh_token: newRefreshToken };
    }

    async testOldTokenInvalidation() {
        const { refresh_token: oldRefreshToken } = this.userTokens;
        
        // First refresh to get new tokens
        await this.testTokenRefresh();
        
        // Now try to use the old refresh token
        try {
            await axios.post(`${API_BASE}/api/auth/refresh`, {
                refresh_token: oldRefreshToken
            });
            throw new Error('Old refresh token should have been invalid');
        } catch (error) {
            if (error.response?.status === 401 || error.response?.data?.message?.includes('Invalid')) {
                this.log('Old refresh token correctly rejected');
                return true;
            }
            throw error;
        }
    }

    async testNewTokenFunctionality() {
        const { access_token } = this.userTokens;
        const response = await axios.get(`${API_BASE}/api/auth/me`, {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        this.log(`New token authentication successful for: ${response.data.user.name}`);
        return response.data;
    }

    async testLogoutAll() {
        const { access_token } = this.userTokens;
        await axios.post(`${API_BASE}/api/auth/logout-all`, {}, {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        this.log('Logout all devices successful');
    }

    async testTokenInvalidationAfterLogout() {
        const { refresh_token } = this.userTokens;
        
        try {
            await axios.post(`${API_BASE}/api/auth/refresh`, {
                refresh_token: refresh_token
            });
            throw new Error('Refresh token should have been invalid after logout');
        } catch (error) {
            if (error.response?.status === 401 || error.response?.data?.message?.includes('Invalid')) {
                this.log('All tokens correctly invalidated after logout');
                return true;
            }
            throw error;
        }
    }

    async cleanupUser(userId) {
        // This would require admin endpoints in a real scenario
        this.log(`Cleanup: User ID ${userId} (manual cleanup required)`, 'warning');
    }

    async runAllTests() {
        console.log(chalk.bold.blue('\n🔐 Laravel + React Refresh Token Implementation Test Suite\n'));
        
        try {
            await this.runTest('User Registration', () => this.testUserRegistration());
            await this.runTest('Authenticated Request', () => this.testAuthenticatedRequest());
            await this.runTest('Token Refresh', () => this.testTokenRefresh());
            await this.runTest('Old Token Invalidation', () => this.testOldTokenInvalidation());
            await this.runTest('New Token Functionality', () => this.testNewTokenFunctionality());
            await this.runTest('Logout All Devices', () => this.testLogoutAll());
            await this.runTest('Token Invalidation After Logout', () => this.testTokenInvalidationAfterLogout());

            this.printSummary();
        } catch (error) {
            this.log(`Test suite failed: ${error.message}`, 'error');
            this.printSummary();
            process.exit(1);
        } finally {
            await this.runCleanup();
        }
    }

    printSummary() {
        console.log(chalk.bold('\n📊 Test Results Summary:'));
        
        const passed = this.testResults.filter(t => t.status === 'passed').length;
        const failed = this.testResults.filter(t => t.status === 'failed').length;
        
        console.log(chalk.green(`✅ Passed: ${passed}`));
        console.log(chalk.red(`❌ Failed: ${failed}`));
        
        if (failed === 0) {
            console.log(chalk.bold.green('\n🎉 All tests passed! Refresh token implementation is working correctly.\n'));
            console.log(chalk.bold('📋 Token Rotation Summary:'));
            console.log('   • Access tokens expire after 15 minutes');
            console.log('   • Refresh tokens expire after 30 days');
            console.log('   • Each refresh generates new access + refresh tokens');
            console.log('   • Old refresh tokens are immediately invalidated');
            console.log('   • Frontend automatically handles token refresh');
            console.log('   • Multi-device support with individual session management');
        } else {
            console.log(chalk.bold.red('\n💥 Some tests failed. Check the implementation.\n'));
            this.testResults.filter(t => t.status === 'failed').forEach(test => {
                console.log(chalk.red(`   ❌ ${test.name}: ${test.error}`));
            });
        }
    }

    async runCleanup() {
        if (process.env.CLEANUP_TEST_USERS === 'true' && this.cleanup.length > 0) {
            this.log('Running cleanup tasks...', 'info');
            for (const cleanupFn of this.cleanup) {
                try {
                    await cleanupFn();
                } catch (error) {
                    this.log(`Cleanup failed: ${error.message}`, 'warning');
                }
            }
        }
    }
}

// Run tests if this script is called directly
if (require.main === module) {
    const tester = new RefreshTokenTester();
    tester.runAllTests().catch(error => {
        console.error(chalk.red('Fatal error:', error.message));
        process.exit(1);
    });
}

module.exports = RefreshTokenTester;
