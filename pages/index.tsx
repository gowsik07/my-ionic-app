import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, Settings } from 'lucide-react';
import { User } from '../types';

const Home: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [email, setEmail] = useState('admin@mountzion.edu');
  const [password, setPassword] = useState('Admin@2024#Secure');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ...existing code...

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Simulate login with default credentials
      const validUsers = [
        { email: 'admin@mountzion.edu', password: 'Admin@2024#Secure', role: 'super_admin', name: 'Admin User', dept: 'ADMIN' },
        { email: 'hod.cse@mountzion.edu', password: 'HodCSE@2024#Secure', role: 'hod', name: 'HOD CSE', dept: 'CSE' },
        { email: 'rajesh.kumar@mountzion.edu', password: 'Faculty@2024#Secure', role: 'faculty', name: 'Dr. Rajesh Kumar', dept: 'CSE' },
        { email: 'anitha.sharma@mountzion.edu', password: 'Faculty@2024#Secure', role: 'faculty', name: 'Prof. Anitha Sharma', dept: 'IT' }
      ];

      const user = validUsers.find(u => u.email === email && u.password === password);

      if (user) {
        const userData: User = {
          name: user.name,
          email: user.email,
          role: user.role as any,
          dept: user.dept
        };
        setCurrentUser(userData);
        
        // Log login
        fetch('/api/auth/login-log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: 1,
            action: 'LOGIN',
            ipAddress: 'local',
            deviceInfo: navigator.userAgent
          })
        }).catch(e => console.error('Login log error:', e));

        setLoading(false);
      } else {
        setError('Invalid email or password');
        setLoading(false);
      }
    } catch (err) {
      setError('Login failed');
      setLoading(false);
    }
  };

  const handleLogout = () => {
    fetch('/api/auth/login-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 1,
        action: 'LOGOUT'
      })
    }).catch(e => console.error('Logout log error:', e));

    setCurrentUser(null);
  };

  // ...existing code...

  if (currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl p-8 shadow-xl">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-4xl font-black text-gray-900">Welcome!</h1>
                <p className="text-gray-600 font-bold">{currentUser.name} ({currentUser.role})</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-6 py-3 bg-red-600 text-white rounded-xl font-black flex items-center gap-2 hover:bg-red-700"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
            <p className="text-gray-600">Application loaded successfully. Dashboard coming soon.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 shadow-2xl w-full max-w-md">
        <h1 className="text-3xl font-black text-gray-900 mb-2">Mount Zion</h1>
        <p className="text-gray-600 font-bold mb-8">Connect - Attendance System</p>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-black text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg font-bold focus:border-blue-600 focus:outline-none"
              placeholder="admin@mountzion.edu"
            />
          </div>

          <div>
            <label className="block text-sm font-black text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg font-bold focus:border-blue-600 focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-600 font-bold text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-black uppercase hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <LogIn size={20} />
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t-2 border-gray-200">
          <p className="text-xs font-bold text-gray-500 uppercase mb-4">TEST CREDENTIALS</p>
          <div className="space-y-2 text-xs text-gray-600">
            <p><strong>Admin:</strong> admin@mountzion.edu / Admin@2024#Secure</p>
            <p><strong>HOD:</strong> hod.cse@mountzion.edu / HodCSE@2024#Secure</p>
            <p><strong>Faculty:</strong> rajesh.kumar@mountzion.edu / Faculty@2024#Secure</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;