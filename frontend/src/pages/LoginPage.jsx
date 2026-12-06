
import React, { useState } from 'react';
import { ShieldCheck, Eye, EyeOff, ArrowLeft, User, Phone, Mail, Lock } from 'lucide-react';

export default function LoginPage({ onLogin, onRegister, loading = false, error = '', onBack }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    mobile_number: '',
    email: '',
    password: '',
  });

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = (e) => {
    e.preventDefault();

    if (mode === 'login') {
      onLogin({
        mobile_number: form.mobile_number,
        password: form.password,
      });
    } else {
      onRegister({
        name: form.name.trim(),
        mobile_number: form.mobile_number.trim(),
        email: form.email.trim() || null,
        password: form.password,
      });
    }
  };

  const fieldClass =
    'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-civnavy-900 px-4 py-3 pl-11 text-sm outline-none focus:border-civteal-500 focus:ring-2 focus:ring-civteal-500/20';

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-8">
      <div className="w-full max-w-md bg-white dark:bg-civnavy-800 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-7 sm:p-9">

        <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-civteal-600 mb-7">
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-civnavy-800 to-civteal-600 flex items-center justify-center text-white shadow-lg">
            <ShieldCheck size={34} />
          </div>
        </div>

        <div className="text-center mb-7">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            CIVORA AI
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Your government notices, made simple.
          </p>
        </div>

        <div className="grid grid-cols-2 bg-slate-100 dark:bg-civnavy-900 rounded-xl p-1 mb-6">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2.5 rounded-lg text-sm font-semibold ${
              mode === 'login' ? 'bg-white dark:bg-civnavy-700 text-civteal-600 shadow' : 'text-slate-500'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2.5 rounded-lg text-sm font-semibold ${
              mode === 'register' ? 'bg-white dark:bg-civnavy-700 text-civteal-600 shadow' : 'text-slate-500'
            }`}
          >
            Register
          </button>
        </div>

        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
          {mode === 'login' ? 'Welcome back!' : 'Create your account'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          {mode === 'login' ? 'Login to access your citizen dashboard.' : 'Join CIVORA AI to access public notices.'}
        </p>

        <form onSubmit={submit} className="space-y-4">

          {mode === 'register' && (
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
              <input
                name="name"
                value={form.name}
                onChange={update}
                placeholder="Full name"
                required
                minLength={2}
                maxLength={150}
                className={fieldClass}
              />
            </div>
          )}

          <div className="relative">
            <Phone className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            <input
              name="mobile_number"
              value={form.mobile_number}
              onChange={update}
              placeholder="Mobile number"
              type="tel"
              required
              minLength={10}
              maxLength={15}
              className={fieldClass}
            />
          </div>

          {mode === 'register' && (
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
              <input
                name="email"
                value={form.email}
                onChange={update}
                placeholder="Email address (optional)"
                type="email"
                className={fieldClass}
              />
            </div>
          )}

          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            <input
              name="password"
              value={form.password}
              onChange={update}
              placeholder="Password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              maxLength={128}
              className={`${fieldClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-3.5 text-slate-400"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 p-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-civteal-600 hover:bg-civteal-700 disabled:opacity-60 text-white py-3.5 font-bold text-sm shadow-lg transition"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Login to CIVORA' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          Secure citizen access • English • ಕನ್ನಡ • हिन्दी
        </p>
      </div>
    </div>
  );
}
