import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from './supabase';
import { ArrowRight, ArrowLeft, Eye, EyeOff, UserPlus, LogIn, Loader2, Shield } from 'lucide-react';

type Mode = 'login' | 'register';

export default function Login() {
  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adminMode, setAdminMode] = useState(false);
  const [adminClickCount, setAdminClickCount] = useState(0);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) {
          // Check if this user has admin privileges
          const { data: prof } = await supabase
            .from('client_profiles')
            .select('*')
            .eq('user_id', data.user.id)
            .single();
          const isAdmin = adminMode ||
            prof?.role === 'admin' ||
            prof?.email?.toLowerCase().includes('admin') ||
            prof?.full_name?.toLowerCase().includes('admin');
          navigate(isAdmin ? '/admin' : '/dashboard');
        }
      } else {
        // Register
        if (fullName.trim().length < 2) {
          setError('Please enter your full name.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        // If session exists, go straight to dashboard (email confirmation disabled)
        if (data.session) {
          navigate('/dashboard');
        } else {
          // Email confirmation required — show success message
          setError('');
          setLoading(false);
          alert('✅ Profile created! Please check your email and click the confirmation link to activate your account, then sign in.');
          switchMode('login');
          return;
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setError('');
    setEmail('');
    setPassword('');
    setFullName('');
  };

  return (
    <div className="min-h-screen bg-brand-slate flex flex-col justify-center relative overflow-hidden font-sans">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1920&q=80"
          alt="Construction background"
          className="w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-slate via-brand-slate/85 to-brand-slate/60" />
      </div>

      {/* Animated background orbs */}
      <div className="absolute top-1/4 -left-24 w-96 h-96 bg-brand-orange/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 -right-24 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

      <Link to="/" className="absolute top-8 left-8 text-gray-400 hover:text-white flex items-center gap-2 z-10 transition-all duration-300 hover:-translate-x-1 group">
        <ArrowLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
        <span className="text-sm font-medium tracking-wide">Back to Home</span>
      </Link>

      <div className="relative z-10 w-full max-w-md mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="bg-white/8 backdrop-blur-2xl border border-white/15 shadow-2xl overflow-hidden"
          style={{ borderRadius: '2px' }}
        >
          {/* Orange accent strip */}
          <div className="h-1 w-full bg-gradient-to-r from-brand-orange via-orange-400 to-amber-500" />

          <div className="p-8 md:p-10">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-orange/15 border border-brand-orange/30 mb-4" style={{ borderRadius: '2px' }}>
                <svg viewBox="0 0 24 24" className="w-7 h-7 text-brand-orange" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <h1 className="text-3xl font-display font-bold text-white uppercase tracking-wider mb-1">Client Portal</h1>
              <p className="text-gray-400 text-sm">Apex Horizon Group — Project Access</p>
            </div>

            {/* Mode Toggle */}
            <div className="flex bg-white/5 border border-white/10 p-1 mb-8" style={{ borderRadius: '2px' }}>
              <button
                onClick={() => switchMode('login')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-display font-semibold uppercase tracking-wider transition-all duration-300 ${
                  mode === 'login'
                    ? 'bg-brand-orange text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
                style={{ borderRadius: '1px' }}
              >
                <LogIn size={15} /> Sign In
              </button>
              <button
                onClick={() => switchMode('register')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-display font-semibold uppercase tracking-wider transition-all duration-300 ${
                  mode === 'register'
                    ? 'bg-brand-orange text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
                style={{ borderRadius: '1px' }}
              >
                <UserPlus size={15} /> Create Profile
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: mode === 'login' ? -12 : 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: mode === 'login' ? 12 : -12 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {/* Full Name – only in register mode */}
                {mode === 'register' && (
                  <div>
                    <label className="block text-xs font-display font-semibold text-gray-300 mb-2 uppercase tracking-widest">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 text-white px-4 py-3.5 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/50 transition-all duration-300 placeholder-gray-600 text-sm"
                      placeholder="Jane Smith"
                      style={{ borderRadius: '2px' }}
                    />
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="block text-xs font-display font-semibold text-gray-300 mb-2 uppercase tracking-widest">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3.5 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/50 transition-all duration-300 placeholder-gray-600 text-sm"
                    placeholder="jane@company.com"
                    style={{ borderRadius: '2px' }}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-display font-semibold text-gray-300 mb-2 uppercase tracking-widest">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 text-white px-4 py-3.5 pr-12 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/50 transition-all duration-300 placeholder-gray-600 text-sm"
                      placeholder={mode === 'register' ? 'Min. 6 characters' : '••••••••'}
                      style={{ borderRadius: '2px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 flex items-center gap-2"
                      style={{ borderRadius: '2px' }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand-orange hover:bg-orange-500 text-white font-display font-bold py-4 uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all duration-300 shadow-[0_0_24px_rgba(249,115,22,0.3)] hover:shadow-[0_0_36px_rgba(249,115,22,0.5)] group disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                  style={{ borderRadius: '2px' }}
                >
                  {loading ? (
                    <><Loader2 size={18} className="animate-spin" /> {mode === 'login' ? 'Authenticating...' : 'Creating Profile...'}</>
                  ) : mode === 'login' ? (
                    <><LogIn size={18} /> Enter Portal <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
                  ) : (
                    <><UserPlus size={18} /> Create My Profile <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
                  )}
                </button>

                {mode === 'login' && (
                  <p className="text-center text-xs text-gray-500 pt-1">
                    Don't have an account?{' '}
                    <button type="button" onClick={() => switchMode('register')} className="text-brand-orange hover:text-orange-400 font-semibold transition-colors">
                      Create a profile
                    </button>
                  </p>
                )}
              </motion.form>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Admin Access Toggle — subtle, not advertised */}
        <div className="flex items-center justify-center mt-5 gap-2">
          <button
            type="button"
            onClick={() => {
              const count = adminClickCount + 1;
              setAdminClickCount(count);
              if (count >= 3) {
                setAdminMode(prev => !prev);
                setAdminClickCount(0);
              }
            }}
            className="text-gray-700 hover:text-gray-500 transition-colors p-1"
            title="Admin access"
          >
            <Shield size={13} className={adminMode ? 'text-brand-orange' : ''} />
          </button>
          {adminMode && (
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-brand-orange text-xs font-display font-semibold uppercase tracking-widest"
            >
              Admin Mode Active
            </motion.span>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs mt-3">
          © 2026 Apex Horizon Group · All rights reserved
        </p>
      </div>
    </div>
  );
}
