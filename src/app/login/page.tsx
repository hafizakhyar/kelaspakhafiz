'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff, LogIn, FlaskConical, AlertCircle, Atom, Beaker, TestTube2, Microscope } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { signIn, user, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && user) {
      router.replace('/');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await signIn(email, password);
      router.replace('/');
    } catch (err: any) {
      setError(
        err?.message?.includes('Invalid login credentials')
          ? 'Email atau kata sandi salah. Silakan coba lagi.' : err?.message ||'Terjadi kesalahan. Silakan coba lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
        <div className="w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}
    >
      {/* Animated chemistry background elements */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {/* Large glowing orbs */}
        <div
          className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)', animation: 'pulse 6s ease-in-out infinite' }}
        />
        <div
          className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)', animation: 'pulse 8s ease-in-out infinite 2s' }}
        />
        <div
          className="absolute top-[40%] left-[10%] w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)', animation: 'pulse 7s ease-in-out infinite 1s' }}
        />

        {/* Floating chemistry icons */}
        <div className="absolute top-[12%] left-[8%] text-violet-400/20 animate-bounce" style={{ animationDuration: '3s', animationDelay: '0s' }}>
          <Atom size={48} />
        </div>
        <div className="absolute top-[20%] right-[12%] text-blue-400/20 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
          <FlaskConical size={40} />
        </div>
        <div className="absolute bottom-[25%] left-[6%] text-cyan-400/20 animate-bounce" style={{ animationDuration: '5s', animationDelay: '0.5s' }}>
          <Beaker size={36} />
        </div>
        <div className="absolute bottom-[15%] right-[8%] text-violet-400/20 animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '1.5s' }}>
          <TestTube2 size={44} />
        </div>
        <div className="absolute top-[55%] right-[5%] text-blue-400/15 animate-bounce" style={{ animationDuration: '4.5s', animationDelay: '2s' }}>
          <Microscope size={38} />
        </div>

        {/* Molecule dots pattern */}
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-violet-400/10"
            style={{
              width: `${6 + (i % 4) * 4}px`,
              height: `${6 + (i % 4) * 4}px`,
              top: `${10 + (i * 7.5) % 80}%`,
              left: `${5 + (i * 8.3) % 90}%`,
              animation: `pulse ${3 + (i % 3)}s ease-in-out infinite ${i * 0.4}s`,
            }}
          />
        ))}

        {/* Grid lines */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(139,92,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Card */}
        <div
          className="rounded-3xl p-8 shadow-2xl"
          style={{
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(139, 92, 246, 0.25)',
            boxShadow: '0 0 60px rgba(124, 58, 237, 0.15), 0 25px 50px rgba(0,0,0,0.5)',
          }}
        >
          {/* Logo & Header */}
          <div className="flex flex-col items-center mb-8">
            {/* Animated icon container */}
            <div className="relative mb-5">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
                  boxShadow: '0 0 30px rgba(124, 58, 237, 0.5)',
                }}
              >
                <FlaskConical size={36} className="text-white" />
              </div>
              {/* Orbiting dot */}
              <div
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-cyan-400 flex items-center justify-center"
                style={{ boxShadow: '0 0 10px rgba(34, 211, 238, 0.8)' }}
              >
                <Atom size={12} className="text-slate-900" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-white text-center leading-tight">
              Sistem Manajemen Kelas
            </h1>
            <h2
              className="text-lg font-semibold text-center mt-1"
              style={{ background: 'linear-gradient(90deg, #a78bfa, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            >
              Pak Hafiz
            </h2>
            <p className="text-sm text-slate-400 mt-2 text-center">
              Masuk untuk mengelola kelas Kimia dan IPA
            </p>

            {/* Decorative divider */}
            <div className="flex items-center gap-2 mt-4 w-full">
              <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.4))' }} />
              <Atom size={14} className="text-violet-400" />
              <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.4), transparent)' }} />
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl px-4 py-3 mb-5 text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-300">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="guru@sekolah.id"
                required
                autoComplete="email"
                className="w-full h-11 px-4 rounded-xl text-sm text-white placeholder:text-slate-500 outline-none transition-all"
                style={{
                  background: 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                }}
                onFocus={(e) => { e.target.style.border = '1px solid rgba(139, 92, 246, 0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.1)'; }}
                onBlur={(e) => { e.target.style.border = '1px solid rgba(139, 92, 246, 0.2)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-slate-300">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full h-11 px-4 pr-11 rounded-xl text-sm text-white placeholder:text-slate-500 outline-none transition-all"
                  style={{
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1px solid rgba(139, 92, 246, 0.2)',
                  }}
                  onFocus={(e) => { e.target.style.border = '1px solid rgba(139, 92, 246, 0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.1)'; }}
                  onBlur={(e) => { e.target.style.border = '1px solid rgba(139, 92, 246, 0.2)'; e.target.style.boxShadow = 'none'; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full h-11 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: isLoading || !email || !password
                  ? 'rgba(124, 58, 237, 0.4)'
                  : 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
                boxShadow: isLoading || !email || !password ? 'none' : '0 0 20px rgba(124, 58, 237, 0.4)',
              }}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn size={16} />
                  Masuk ke Kelas
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer text */}
        <p className="text-center text-xs text-slate-500 mt-5">
          Sistem Manajemen Kelas Pak Hafiz
        </p>
      </div>
    </div>
  );
}
