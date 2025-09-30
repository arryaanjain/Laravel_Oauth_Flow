#!/usr/bin/env node

require('dotenv').config();
const axios = require('axios');
const chalk = require('chalk');

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8000';

class AuthFlowTester {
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

    async testRegistration() {
        const userData = {
            name: 'Auth Flow Test User',
            email: `auth_flow_${Date.now()}@example.com`,
            password: 'password123',
            password_confirmation: 'password123'
        };

        const response = await axios.post(`${API_BASE}/api/auth/register`, userData);
        
        if (!response.data.access_token || !response.data.refresh_token || !response.data.user) {
            throw new Error('Registration response missing required fields');
        }

        this.registrationData = response.data;
        this.log(`User registered: ${response.data.user.name} (${response.data.user.email})`);
    }

    async testLogin() {
        const loginData = {
            email: this.registrationData.user.email,
            password: 'password123'
        };

        const response = await axios.post(`${API_BASE}/api/auth/login`, loginData);
        
        if (!response.data.access_token || !response.data.refresh_token) {
            throw new Error('Login response missing tokens');
        }

        this.loginData = response.data;
        this.log(`User logged in: ${response.data.user.name}`);
    }

    async testInvalidLogin() {
        const invalidLoginData = {
            email: this.registrationData.user.email,
            password: 'wrongpassword'
        };

        try {
            await axios.post(`${API_BASE}/api/auth/login`, invalidLoginData);
            throw new Error('Invalid login should have failed');
        } catch (error) {
            if (error.response?.status === 401 || error.response?.status === 422) {
                this.log('Invalid login correctly rejected');
            } else {
                throw error;
            }
        }
    }

    async testMeEndpoint() {
        const response = await axios.get(`${API_BASE}/api/auth/me`, {
            headers: { Authorization: `Bearer ${this.loginData.access_token}` }
        });

        if (response.data.user.email !== this.registrationData.user.email) {
            throw new Error('Me endpoint returned wrong user');
        }

        this.log(`Me endpoint returned: ${response.data.user.name}`);
    }

    async testUnauthorizedAccess() {
        try {
            await axios.get(`${API_BASE}/api/auth/me`);
            throw new Error('Unauthorized request should have failed');
        } catch (error) {
            if (error.response?.status === 401) {
                this.log('Unauthorized request correctly rejected');
            } else {
                throw error;
            }
        }
    }

    async testLogout() {
        await axios.post(`${API_BASE}/api/auth/logout`, {}, {
            headers: { Authorization: `Bearer ${this.loginData.access_token}` }
        });

        this.log('User logged out successfully');
    }

    async testLoggedOutAccess() {
        try {
            await axios.get(`${API_BASE}/api/auth/me`, {
                headers: { Authorization: `Bearer ${this.loginData.access_token}` }
            });
            throw new Error('Request with logged out token should have failed');
        } catch (error) {
            if (error.response?.status === 401) {
                this.log('Logged out token correctly rejected');
            } else {
                throw error;
            }
        }
    }

    async runAllTests() {
        console.log(chalk.bold.blue('\n🔐 Laravel + React Authentication Flow Test Suite\n'));
        
        await this.runTest('User Registration', () => this.testRegistration());
        await this.runTest('User Login', () => this.testLogin());
        await this.runTest('Invalid Login Rejection', () => this.testInvalidLogin());
        await this.runTest('Me Endpoint Access', () => this.testMeEndpoint());
        await this.runTest('Unauthorized Access Rejection', () => this.testUnauthorizedAccess());
        await this.runTest('User Logout', () => this.testLogout());
        await this.runTest('Logged Out Access Rejection', () => this.testLoggedOutAccess());

        this.printSummary();
    }

    printSummary() {
        console.log(chalk.bold('\n📊 Test Results Summary:'));
        
        const passed = this.testResults.filter(t => t.status === 'passed').length;
        const failed = this.testResults.filter(t => t.status === 'failed').length;
        
        console.log(chalk.green(`✅ Passed: ${passed}`));
        console.log(chalk.red(`❌ Failed: ${failed}`));
        
        if (failed === 0) {
            console.log(chalk.bold.green('\n🎉 All authentication flow tests passed!\n'));
        } else {
            console.log(chalk.bold.red('\n💥 Some tests failed:\n'));
            this.testResults.filter(t => t.status === 'failed').forEach(test => {
                console.log(chalk.red(`   ❌ ${test.name}: ${test.error}`));
            });
        }
    }
}

// Run tests if this script is called directly
if (require.main === module) {
    const tester = new AuthFlowTester();
    tester.runAllTests().catch(error => {
        console.error(chalk.red('Fatal error:', error.message));
        process.exit(1);
    });
}

module.exports = AuthFlowTester;
