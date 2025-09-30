#!/usr/bin/env node

// localStorage Cleanup Utility for Laravel + React Auth

class LocalStorageAnalyzer {
    constructor() {
        this.authKeys = ['access_token', 'refresh_token', 'user'];
        this.deprecatedKeys = ['token', 'loggedIn', 'session_id'];
        this.businessKeys = ['companyEmail', 'companyGST', 'vendorEmail', 'vendorGST', 'userType'];
    }

    analyzeCurrentStorage() {
        console.log('🔍 Current localStorage Analysis:\n');
        
        // Simulate the data you showed
        const currentData = {
            access_token: "29|b0jZhuMSuXtKOGTWaujFSgHxgldk9lUBKUCFU0dma8ff04f9",
            companyEmail: "test@gmail.com",
            companyGST: "27AAAAP0267H2ZN",
            loggedIn: "true",
            refresh_token: "bc0b3f56153b5ebd528676406f4bd82b051ad01e4a6d3efaa351510d3f5dabf4",
            session_id: "9126745e-11d7-46e1-b335-4289917560ed",
            token: "14|PyaxrFbObyhmTbpqSx6fKbRFP2nUyVKbIm6WYDFY9767751d",
            user: '{"id":3,"name":"Arryaan Jain","email":"jainarryaan@gmail.com","google_id":"102087494849500050833"}',
            userType: "company",
            vendorEmail: "test@gmail.com",
            vendorGST: "27AAAAP0267H2ZN"
        };

        // Categorize data
        console.log('✅ VALID AUTH DATA:');
        this.authKeys.forEach(key => {
            if (currentData[key]) {
                console.log(`   ${key}: ${currentData[key].substring(0, 30)}...`);
            }
        });

        console.log('\n❌ DEPRECATED AUTH DATA (should be removed):');
        this.deprecatedKeys.forEach(key => {
            if (currentData[key]) {
                console.log(`   ${key}: ${currentData[key]}`);
            }
        });

        console.log('\n⚠️  BUSINESS DATA (wrong location):');
        this.businessKeys.forEach(key => {
            if (currentData[key]) {
                console.log(`   ${key}: ${currentData[key]}`);
            }
        });

        console.log('\n📊 SUMMARY:');
        console.log(`   Valid auth keys: ${this.authKeys.filter(k => currentData[k]).length}/3`);
        console.log(`   Deprecated keys: ${this.deprecatedKeys.filter(k => currentData[k]).length}`);
        console.log(`   Misplaced keys: ${this.businessKeys.filter(k => currentData[k]).length}`);
    }

    generateCleanupScript() {
        console.log('\n🧹 CLEANUP RECOMMENDATIONS:\n');
        
        console.log('1. Remove deprecated auth keys:');
        console.log('```javascript');
        this.deprecatedKeys.forEach(key => {
            console.log(`localStorage.removeItem('${key}');`);
        });
        console.log('```\n');

        console.log('2. Move business data to proper state management:');
        console.log('```javascript');
        console.log('// Create a business context or move to user profile');
        console.log('const businessData = {');
        this.businessKeys.forEach(key => {
            console.log(`  ${key}: localStorage.getItem('${key}'),`);
        });
        console.log('};');
        console.log('// Then remove from localStorage');
        this.businessKeys.forEach(key => {
            console.log(`localStorage.removeItem('${key}');`);
        });
        console.log('```\n');

        console.log('3. Ensure only auth data remains:');
        console.log('```javascript');
        console.log('// Valid auth localStorage should only contain:');
        this.authKeys.forEach(key => {
            console.log(`// ${key}: "...token_or_user_data..."`);
        });
        console.log('```');
    }

    generateFixedAuthContext() {
        console.log('\n🔧 FIXED AUTHCONTEXT PATTERN:\n');
        console.log('```typescript');
        console.log(`// Only store essential auth data
const storeTokens = (accessToken: string, refreshToken: string, userData: User) => {
  // Clear everything first
  localStorage.clear();
  
  // Set only auth essentials
  localStorage.setItem('access_token', accessToken);
  localStorage.setItem('refresh_token', refreshToken);
  localStorage.setItem('user', JSON.stringify(userData));
  
  setToken(accessToken);
  setRefreshToken(refreshToken);
  setUser(userData);
};

const clearTokens = () => {
  // Remove only auth keys
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
  
  setToken(null);
  setRefreshToken(null);
  setUser(null);
};`);
        console.log('```');
    }
}

// Run analysis
const analyzer = new LocalStorageAnalyzer();
analyzer.analyzeCurrentStorage();
analyzer.generateCleanupScript();
analyzer.generateFixedAuthContext();
