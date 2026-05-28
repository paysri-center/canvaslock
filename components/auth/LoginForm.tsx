
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/Card';
import LoadingSpinner from '../shared/LoadingSpinner';
import { Link } from 'react-router-dom';

const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('user@example.com');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Welcome Back</CardTitle>
        <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-bold text-slate-500">Email</label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-sm font-bold text-slate-500">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-[#003888] hover:underline">
                    Forgot Password?
                </Link>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-sm text-red-500 text-center pt-2">{error}</p>}

          <div className="pt-2">
            <Button type="submit" className="w-full" disabled={loading} size="lg">
                {loading ? <LoadingSpinner /> : 'Sign In'}
            </Button>
          </div>
          <div className="text-center text-xs text-slate-500 pt-2 space-y-1">
            <p>
              Use <code className="bg-slate-200 p-1 rounded">user@example.com</code> / <code className="bg-slate-200 p-1 rounded">password</code>
            </p>
             <p>
              or SuperAdmin: <code className="bg-slate-200 p-1 rounded">admin@admin.com</code> / <code className="bg-slate-200 p-1 rounded">Super123</code>
            </p>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center bg-slate-50 py-4 rounded-b-2xl">
         <p className="text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/signup" className="font-bold text-[#003888] hover:underline">
              Sign Up
            </Link>
          </p>
      </CardFooter>
    </Card>
  );
};

export default LoginForm;
