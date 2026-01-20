
import React, { useState } from 'react';
import { useApp } from '../store';
import { ArrowRight, Coins, ShieldCheck, Zap, Lock, User, AlertCircle } from 'lucide-react';

export const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState(''); // Only for sign up
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const { login, signup } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    if (!isLogin && !username.trim()) return;

    setError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const result = await login(email, password);
        if (!result.success) {
          setError(result.message || 'Login failed');
        }
      } else {
        const result = await signup(email, password, username);
        if (!result.success) {
          setError(result.message || 'Signup failed');
        } else {
          setSuccessMsg(result.message || 'Account created!');
          setIsLogin(true);
        }
      }
    } catch (err) {
      setError('A connection error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 overflow-hidden relative">
      <div className="absolute top-0 -left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 -right-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>

      <div className="max-w-md w-full bg-card/50 backdrop-blur-xl p-8 rounded-3xl border border-border shadow-2xl relative z-10">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white font-bold text-3xl font-mono mb-4 shadow-xl shadow-primary/20">
            P
          </div>
          <h1 className="text-3xl font-bold mb-2">Patta Social</h1>
          <p className="text-muted text-sm">{isLogin ? 'Enter the economy.' : 'Join the revolution.'}</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm font-bold flex items-center space-x-2 animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 bg-secondary/10 border border-secondary/20 rounded-xl text-secondary text-sm font-bold flex items-center space-x-2 animate-in fade-in slide-in-from-top-2">
            <ShieldCheck size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1 animate-in slide-in-from-top-2">
              <label className="block text-xs font-bold text-muted uppercase tracking-widest mb-1 ml-1">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. satoshi_nakamoto"
                  className="w-full bg-background border border-border rounded-xl pl-12 pr-4 py-3 text-foreground focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-bold text-muted uppercase tracking-widest mb-1 ml-1">Email</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-background border border-border rounded-xl pl-12 pr-4 py-3 text-foreground focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-muted uppercase tracking-widest mb-1 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-background border border-border rounded-xl pl-12 pr-4 py-3 text-foreground focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center space-x-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 mt-4"
          >
            {isSubmitting ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <span>{isLogin ? 'Sign In' : 'Sign Up'}</span>
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-muted hover:text-primary transition-colors font-medium"
          >
            {isLogin ? "Don't have an account? Join us." : "Already have an account? Sign in."}
          </button>
        </div>

        <div className="mt-8 space-y-3 pt-6 border-t border-border/50">
          <div className="flex items-center space-x-3 text-xs text-foreground">
            <Coins className="text-accent shrink-0" size={14} />
            <span>Accounts start with <strong>100 Patta</strong>.</span>
          </div>
          <div className="flex items-center space-x-3 text-xs text-foreground">
            <ShieldCheck className="text-primary shrink-0" size={14} />
            <span>Session remains active until you logout.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
