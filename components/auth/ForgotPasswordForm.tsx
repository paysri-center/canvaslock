
import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/Card';
import LoadingSpinner from '../shared/LoadingSpinner';
import { Link } from 'react-router-dom';
import { useToast } from '../ui/use-toast';
import { supabase } from '../../lib/supabaseClient';

const ForgotPasswordForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.auth.resetPasswordForEmail(email);

    setLoading(false);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Check Your Email',
        description: `If an account exists for ${email}, a password reset link has been sent.`,
      });
      setEmail('');
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Reset Password</CardTitle>
        <CardDescription>Enter your email address and we'll send you a link to reset your password.</CardDescription>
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
          <div className="pt-2">
            <Button type="submit" className="w-full" disabled={loading} size="lg">
                {loading ? <LoadingSpinner /> : 'Send Reset Link'}
            </Button>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center bg-slate-50 py-4 rounded-b-2xl">
         <p className="text-sm text-slate-500">
            Remember your password?{' '}
            <Link to="/login" className="font-bold text-[#003888] hover:underline">
              Sign In
            </Link>
          </p>
      </CardFooter>
    </Card>
  );
};

export default ForgotPasswordForm;
