import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { user, logout, logoutAll, setPassword } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [password, setPasswordValue] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleLogoutAll = async () => {
    try {
      await logoutAll();
    } catch (error) {
      console.error('Logout all failed:', error);
    }
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordLoading(true);

    try {
      await setPassword(password, passwordConfirmation);
      setPasswordMessage('Password set successfully! You can now login with email/password.');
      setShowPasswordForm(false);
      setPasswordValue('');
      setPasswordConfirmation('');
    } catch (error: any) {
      setPasswordMessage(error.response?.data?.message || 'Failed to set password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.name}!</span>
              <div className="flex space-x-2">
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
                <button
                  onClick={handleLogoutAll}
                  className="bg-red-800 hover:bg-red-900 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Logout All Devices
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                🎉 Welcome to your Dashboard!
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                You have successfully logged in to the application.
              </p>
              
              <div className="bg-white shadow rounded-lg p-6 max-w-md mx-auto">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Your Profile</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Name:</span>
                    <span className="font-medium">{user?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Email:</span>
                    <span className="font-medium">{user?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">User ID:</span>
                    <span className="font-medium">{user?.id}</span>
                  </div>
                  {user?.google_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Google ID:</span>
                      <span className="font-medium text-blue-600">Connected</span>
                    </div>
                  )}
                </div>
                
                {/* Password setting for OAuth users */}
                {user?.google_id && (
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Account Security</h4>
                    <p className="text-sm text-gray-600 mb-3">
                      Set a password to enable login with email/password in addition to Google.
                    </p>
                    
                    {passwordMessage && (
                      <div className={`p-3 rounded mb-3 text-sm ${
                        passwordMessage.includes('successfully') 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {passwordMessage}
                      </div>
                    )}
                    
                    {!showPasswordForm ? (
                      <button
                        onClick={() => setShowPasswordForm(true)}
                        className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                      >
                        Set Password
                      </button>
                    ) : (
                      <form onSubmit={handleSetPassword} className="space-y-3">
                        <input
                          type="password"
                          placeholder="New password"
                          value={password}
                          onChange={(e) => setPasswordValue(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                          required
                          minLength={8}
                        />
                        <input
                          type="password"
                          placeholder="Confirm password"
                          value={passwordConfirmation}
                          onChange={(e) => setPasswordConfirmation(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                          required
                        />
                        <div className="flex space-x-2">
                          <button
                            type="submit"
                            disabled={passwordLoading}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
                          >
                            {passwordLoading ? 'Setting...' : 'Set Password'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowPasswordForm(false);
                              setPasswordValue('');
                              setPasswordConfirmation('');
                              setPasswordMessage('');
                            }}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
              
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Authentication Flow Understanding</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left max-w-2xl mx-auto">
                  <h4 className="font-semibold text-blue-900 mb-2">What just happened?</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• You logged in using either email/password or Google OAuth</li>
                    <li>• Laravel Sanctum issued an API token for session management</li>
                    <li>• React stored the token and can now make authenticated API calls</li>
                    <li>• The session will persist until you logout or the token expires</li>
                    <li>• All routes are protected and redirect to login if not authenticated</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
