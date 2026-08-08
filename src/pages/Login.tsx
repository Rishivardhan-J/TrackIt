import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { DEMO_CREDENTIALS } from "../lib/demoAuth";

export function Login() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      const userStr = localStorage.getItem('trackit_user');
      if (userStr) {
        const u = JSON.parse(userStr);
        navigate(`/${u.role}`);
      }
    } catch (err) {
      setError("Invalid credentials. Try the demo accounts below.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'admin' | 'student') => {
    setEmail(DEMO_CREDENTIALS[role].email);
    setPassword(DEMO_CREDENTIALS[role].password);
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">TrackIt.</h1>
          <p className="text-[13px] text-text-secondary mt-2">Sign in to your account</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="p-3 rounded-btn bg-danger-bg text-danger text-[13px] font-medium border border-danger/20">
                {error}
              </div>
            )}
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-text-secondary">Email</label>
              <Input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-text-secondary">Password</label>
              <Input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="mt-2 w-full">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </Card>

        <div className="mt-8">
          <p className="text-[11px] text-text-muted font-medium mb-3 text-center uppercase tracking-wider">Demo Credentials</p>
          <div className="flex gap-4">
            <button 
              onClick={() => fillDemo('student')}
              className="flex-1 p-3 rounded-card border border-border bg-surface-1 text-left hover:border-border-strong transition-colors group cursor-pointer"
            >
              <div className="text-[12px] font-semibold text-text-primary group-hover:text-accent transition-colors">Student Login</div>
              <div className="text-[11px] text-text-muted mt-1">{DEMO_CREDENTIALS.student.email}</div>
            </button>
            <button 
              onClick={() => fillDemo('admin')}
              className="flex-1 p-3 rounded-card border border-border bg-surface-1 text-left hover:border-border-strong transition-colors group cursor-pointer"
            >
              <div className="text-[12px] font-semibold text-text-primary group-hover:text-accent transition-colors">Admin Login</div>
              <div className="text-[11px] text-text-muted mt-1">{DEMO_CREDENTIALS.admin.email}</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
