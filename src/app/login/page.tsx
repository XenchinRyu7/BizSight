
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        width="1.25rem"
        height="1.25rem"
        {...props}
      >
        <path
          fill="#FFC107"
          d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.485 13.85C34.643 10.367 29.697 8 24 8C12.955 8 4 16.955 4 28s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
        />
        <path
          fill="#FF3D00"
          d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.524-5.524C34.643 10.367 29.697 8 24 8C16.318 8 9.656 12.083 6.306 14.691z"
        />
        <path
          fill="#4CAF50"
          d="M24 48c5.697 0 10.643-2.367 14.485-5.85l-5.524-5.524C30.842 39.846 27.059 42 24 42c-4.954 0-9.231-3.119-11.127-7.481l-6.571 4.819C9.656 43.917 16.318 48 24 48z"
        />
        <path
          fill="#1976D2"
          d="M43.611 20.083H24v8h19.611c0-1.341-.138-2.65-.389-3.917z"
        />
      </svg>
    );
  }

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      toast({ title: "Login Successful", description: "Welcome back!" });
      router.push('/');
    } catch (error: any) {
      console.error(error);
      toast({
        title: 'Login Failed',
        description: error.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle();
      toast({ title: "Login Successful", description: "Welcome back!" });
      router.push('/');
    } catch (error: any)
    {
      if (error.code === 'auth/popup-closed-by-user') {
        toast({
            title: 'Login Canceled',
            description: "The sign-in window was closed.",
            variant: 'destructive',
        });
      } else if (error.message === 'pending') {
        toast({
            title: 'Registration Submitted',
            description: "Your account is pending admin approval.",
        });
      } else {
         console.error("Google Login Error:", error);
         toast({
            title: 'Google Login Failed',
            description: 'Could not sign in with Google. Please check console for details.',
            variant: 'destructive',
        });
      }
    }
    finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>
            Enter your email below to login to your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
            <Button variant="outline" onClick={handleGoogleLogin} disabled={isGoogleLoading || isLoading}>
                {isGoogleLoading ? "Signing in..." : <> <GoogleIcon className="mr-2" /> Continue with Google </>}
            </Button>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                    </span>
                </div>
            </div>
            <form onSubmit={handleLogin} className="grid gap-4">
                <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading || isGoogleLoading}
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                    id="password" 
                    type="password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading || isGoogleLoading}
                />
                </div>
                <Button className="w-full" type="submit" disabled={isLoading || isGoogleLoading}>
                    {isLoading ? 'Signing In...' : 'Sign In with Email'}
                </Button>
            </form>
        </CardContent>
        <CardFooter className="flex flex-col">
             <p className="text-xs text-center text-muted-foreground">
                Don't have an account?{' '}
                <Link href="/register" className="underline">
                    Sign up
                </Link>
             </p>
          </CardFooter>
      </Card>
    </div>
  );
}
