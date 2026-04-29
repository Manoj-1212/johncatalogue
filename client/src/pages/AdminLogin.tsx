import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAdminStore } from '../store/adminStore';

export function AdminLogin() {
  const navigate = useNavigate();
  const setToken = useAdminStore((state) => state.setToken);

  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/login', credentials);
      setToken(data.token);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-background">
      <div className="w-full max-w-md">
        <div className="bg-surface-raised rounded-lg p-8 border border-border">
          <div className="text-center mb-8">
            <h1 className="font-display text-2xl text-gold mb-1">JOHN</h1>
            <p className="font-ui text-sm text-muted tracking-widest">TAILOR</p>
            <p className="font-ui text-xs text-muted mt-4 uppercase tracking-widest">
              Admin Portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-ui text-muted mb-2">
                Username
              </label>
              <input
                type="text"
                name="username"
                value={credentials.username}
                onChange={handleInputChange}
                className="w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-ui text-muted mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={credentials.password}
                onChange={handleInputChange}
                className="w-full"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded text-sm bg-danger/20 text-danger">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gold hover:bg-gold-light text-black font-ui font-500 py-2 px-4 rounded-md uppercase tracking-wider transition-all disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-xs text-muted text-center mt-6">
            Default: admin / johntailor2024
          </p>
        </div>
      </div>
    </div>
  );
}
