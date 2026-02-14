import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import ErrorMessage from '../components/ErrorMessage';

function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await authService.getMe();
        setUser(userData);
      } catch (err) {
        setError('Failed to fetch user data');
        setTimeout(() => navigate('/login'), 2000);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/login');
    } catch (err) {
      setError('Logout failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-2xl p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition duration-200"
            >
              Logout
            </button>
          </div>

          {error && <ErrorMessage message={error} />}

          {user && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  User Information
                </h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      Name
                    </p>
                    <p className="text-gray-800">
                      {user.first_name} {user.last_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      Email
                    </p>
                    <p className="text-gray-800">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      Username
                    </p>
                    <p className="text-gray-800">{user.username}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      Mobile
                    </p>
                    <p className="text-gray-800">{user.mobile_number}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Additional Info
                </h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      Address
                    </p>
                    <p className="text-gray-800">{user.address}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      User ID
                    </p>
                    <p className="text-gray-800 font-mono text-sm">
                      {user.id}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
