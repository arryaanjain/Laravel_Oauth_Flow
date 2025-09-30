// localStorage Cleanup Utility for Frontend
// Use this in browser console to clean up localStorage issues

class LocalStorageCleanup {
  static VALID_AUTH_KEYS = ['access_token', 'refresh_token', 'user'];
  static DEPRECATED_AUTH_KEYS = ['token', 'loggedIn', 'session_id', 'auth_token'];
  static BUSINESS_KEYS = ['companyEmail', 'companyGST', 'vendorEmail', 'vendorGST', 'userType'];

  static analyzeStorage() {
    console.log('🔍 localStorage Analysis:');
    console.log('Current items:', Object.keys(localStorage).length);
    
    const valid = this.VALID_AUTH_KEYS.filter(key => localStorage.getItem(key));
    const deprecated = this.DEPRECATED_AUTH_KEYS.filter(key => localStorage.getItem(key));
    const business = this.BUSINESS_KEYS.filter(key => localStorage.getItem(key));
    
    console.log('✅ Valid auth keys:', valid);
    console.log('❌ Deprecated keys:', deprecated);
    console.log('⚠️  Business keys (wrong location):', business);
    
    return { valid, deprecated, business };
  }

  static cleanupDeprecatedAuth() {
    console.log('🧹 Removing deprecated auth keys...');
    this.DEPRECATED_AUTH_KEYS.forEach(key => {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key);
        console.log(`   Removed: ${key}`);
      }
    });
  }

  static migrateBusiness() {
    console.log('🔄 Migrating business data to sessionStorage...');
    const businessData: Record<string, string> = {};
    let hasBusiness = false;

    this.BUSINESS_KEYS.forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        businessData[key] = value;
        localStorage.removeItem(key);
        hasBusiness = true;
        console.log(`   Migrated: ${key} = ${value}`);
      }
    });

    if (hasBusiness) {
      sessionStorage.setItem('businessData', JSON.stringify(businessData));
      console.log('✅ Business data moved to sessionStorage');
    }
  }

  static fullCleanup() {
    console.log('🚀 Running full localStorage cleanup...');
    this.cleanupDeprecatedAuth();
    this.migrateBusiness();
    
    const remaining = this.analyzeStorage();
    console.log('✅ Cleanup complete!');
    
    if (remaining.valid.length === 3) {
      console.log('🎉 localStorage now contains only valid auth data');
    } else {
      console.log('⚠️  Some auth keys missing - please log in again');
    }
  }

  static emergency() {
    console.log('🚨 EMERGENCY: Clearing ALL localStorage...');
    localStorage.clear();
    sessionStorage.clear();
    console.log('✅ All storage cleared - please log in again');
  }
}

// Export for browser console use
if (typeof window !== 'undefined') {
  (window as any).LocalStorageCleanup = LocalStorageCleanup;
}

export default LocalStorageCleanup;
