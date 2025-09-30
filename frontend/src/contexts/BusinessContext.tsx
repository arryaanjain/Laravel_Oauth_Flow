import React, { createContext, useContext, useState, useEffect } from 'react';

interface BusinessData {
  companyEmail?: string;
  companyGST?: string;
  vendorEmail?: string;
  vendorGST?: string;
  userType?: 'company' | 'vendor' | 'individual';
}

interface BusinessContextType {
  businessData: BusinessData;
  updateBusinessData: (data: Partial<BusinessData>) => void;
  clearBusinessData: () => void;
  isBusinessUser: boolean;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (context === undefined) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};

interface BusinessProviderProps {
  children: React.ReactNode;
}

export const BusinessProvider: React.FC<BusinessProviderProps> = ({ children }) => {
  const [businessData, setBusinessData] = useState<BusinessData>({});

  // Load business data from localStorage on mount (migration from auth context)
  useEffect(() => {
    const migrateFromLocalStorage = () => {
      const businessKeys = ['companyEmail', 'companyGST', 'vendorEmail', 'vendorGST', 'userType'];
      const migratedData: BusinessData = {};
      let hasMigrationData = false;

      businessKeys.forEach(key => {
        const value = localStorage.getItem(key);
        if (value) {
          hasMigrationData = true;
          switch (key) {
            case 'companyEmail':
              migratedData.companyEmail = value;
              break;
            case 'companyGST':
              migratedData.companyGST = value;
              break;
            case 'vendorEmail':
              migratedData.vendorEmail = value;
              break;
            case 'vendorGST':
              migratedData.vendorGST = value;
              break;
            case 'userType':
              migratedData.userType = value as BusinessData['userType'];
              break;
          }
          
          // Remove from localStorage after migration
          localStorage.removeItem(key);
        }
      });

      if (hasMigrationData) {
        console.log('🔄 BusinessContext: Migrated business data from localStorage');
        setBusinessData(migratedData);
        
        // Store in more appropriate location (e.g., sessionStorage or API)
        sessionStorage.setItem('businessData', JSON.stringify(migratedData));
      }
    };

    // Try to load from sessionStorage first, then migrate if needed
    const savedBusinessData = sessionStorage.getItem('businessData');
    if (savedBusinessData) {
      try {
        setBusinessData(JSON.parse(savedBusinessData));
      } catch (error) {
        console.error('Failed to parse business data:', error);
        migrateFromLocalStorage();
      }
    } else {
      migrateFromLocalStorage();
    }
  }, []);

  const updateBusinessData = (data: Partial<BusinessData>) => {
    const updatedData = { ...businessData, ...data };
    setBusinessData(updatedData);
    
    // Store in sessionStorage (better for business data)
    sessionStorage.setItem('businessData', JSON.stringify(updatedData));
  };

  const clearBusinessData = () => {
    setBusinessData({});
    sessionStorage.removeItem('businessData');
  };

  const isBusinessUser = businessData.userType === 'company' || businessData.userType === 'vendor';

  const value: BusinessContextType = {
    businessData,
    updateBusinessData,
    clearBusinessData,
    isBusinessUser,
  };

  return (
    <BusinessContext.Provider value={value}>
      {children}
    </BusinessContext.Provider>
  );
};
