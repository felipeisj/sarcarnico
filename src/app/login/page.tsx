'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isSupabaseMocked } from '@/lib/supabase';
import { Lock, Mail, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function translateAuthError(message?: string): string {
  switch (message) {
    case 'Invalid login credentials':
      return 'Correo o contraseña incorrectos.';
    case 'Email not confirmed':
      return 'Este correo aún no está confirmado. Revisa la bandeja de entrada o confírmalo desde el panel de Supabase.';
    default:
      return message || 'Error de autenticación.';
  }
}

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If already authenticated, redirect to /admin01 directly
  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        router.push('/admin01');
      }
    }
    checkSession();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      router.push('/admin01');
      router.refresh();
    } catch (err: any) {
      setErrorMsg(translateAuthError(err?.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#121013] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">

      {/* Background visual light glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">

        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center space-x-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Volver al Catálogo Público</span>
        </Link>

        {/* Brand */}
        <div className="text-center">
          <span className="font-display text-3xl font-extrabold tracking-wide text-white">
            SARC<span className="text-brand">ÁRNICO</span>
          </span>
          <h2 className="mt-4 text-xl font-bold text-white tracking-tight">
            Panel de Administración
          </h2>
          <p className="mt-1.5 text-xs text-neutral-400">
            Inicia sesión para gestionar categorías, productos y stock.
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="glass-premium rounded-2xl p-8 shadow-2xl">

          <form className="space-y-6" onSubmit={handleLogin}>

            {/* Error display */}
            {errorMsg && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start space-x-3 text-xs text-red-400">
                <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Email Input */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sarcarnico.cl"
                  className="w-full pl-11 pr-4 py-3 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand hover:bg-brand-hover disabled:bg-neutral-800 text-white rounded-xl font-semibold shadow-lg hover:shadow-brand/30 transition-all duration-300 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
              ) : (
                <span>Ingresar al Sistema</span>
              )}
            </button>
          </form>

          {/* Local Testing credentials helper — only relevant when Supabase isn't configured */}
          {isSupabaseMocked && (
            <div className="mt-8 pt-6 border-t border-white/5 text-center">
              <div className="inline-block p-4 bg-brand/5 border border-brand/10 rounded-xl text-left max-w-sm">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand block mb-1">Acceso de Prueba Local:</span>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  No se detectaron credenciales de Supabase en `.env.local`, así que estás en modo simulado. Utiliza:
                  <br />
                  📧 <strong className="text-white">admin@sarcarnico.cl</strong>
                  <br />
                  🔑 <strong className="text-white">admin123</strong>
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}
