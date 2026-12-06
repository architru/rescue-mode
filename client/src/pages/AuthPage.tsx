import React, { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Leaf, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/authApi';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

export const AuthPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, signIn, signUp, loading: authLoading, error: authError, clearError } = useAuth();
  const modeFromUrl = params.get('mode');
  const [mode, setMode] = useState<Mode>(modeFromUrl === 'reset' ? 'reset' : modeFromUrl === 'forgot' ? 'forgot' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [locality, setLocality] = useState('Kota, Rajasthan');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) navigate('/', { replace: true }); }, [user, navigate]);
  useEffect(() => { clearError(); setError(''); }, [mode, clearError]);
  const token = params.get('token') || '';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      if (mode === 'login') {
        await signIn(email, password);
        navigate('/', { replace: true });
      } else if (mode === 'register') {
        await signUp(name, email, password, locality);
        navigate('/', { replace: true });
      } else if (mode === 'forgot') {
        const result = await authApi.forgotPassword(email);
        setNotice(result.message);
      } else {
        const result = await authApi.resetPassword(token, password);
        setNotice(result.message);
        setPassword('');
        setMode('login');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  const title = mode === 'register' ? 'Create your account' : mode === 'forgot' ? 'Reset your password' : mode === 'reset' ? 'Choose a new password' : 'Welcome back';
  const subtitle = mode === 'register' ? 'A calmer space, whenever you need it.' : mode === 'forgot' ? 'We’ll email you a secure reset link if your account exists.' : mode === 'reset' ? 'Choose a new password for your PATHWAY account.' : 'Sign in to continue to your support space.';

  if (authLoading) return <div className="min-h-screen grid place-items-center text-sm text-slate-500">Loading PATHWAY…</div>;

  return (
    <main className="min-h-screen relative overflow-hidden flex items-center justify-center px-4 py-10 bg-[#EAF8F7] dark:bg-[#111827] text-[#202832] dark:text-[#F9FAFB]">
      <div aria-hidden="true" className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-[#BDECE6]/60 dark:bg-teal-900/20 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-40 -right-24 w-[28rem] h-[28rem] rounded-full bg-emerald-100/80 dark:bg-emerald-950/30 blur-3xl" />
      <div className="relative z-10 w-full max-w-5xl grid md:grid-cols-[1.05fr_.95fr] overflow-hidden rounded-[2rem] border border-white/70 dark:border-slate-700 bg-white/75 dark:bg-[#1F2937]/90 shadow-2xl backdrop-blur-xl">
        <section className="hidden md:flex flex-col justify-between p-10 lg:p-14 bg-gradient-to-br from-[#e2f5ee] via-[#eaf8f7] to-[#d7efea] dark:from-[#163b38] dark:via-[#1b3035] dark:to-[#1f2937]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/80 dark:bg-white/10 grid place-items-center shadow-sm"><Leaf className="w-6 h-6 text-[#269889]" /></div>
            <div><p className="font-black tracking-[.2em] text-lg">PATHWAY</p><p className="text-xs text-[#648078] dark:text-teal-100/70">RESCUE MODE · Support space</p></div>
          </div>
          <div className="max-w-sm space-y-5">
            <div className="w-16 h-1 rounded-full bg-[#35B7AA]" />
            <h1 className="text-4xl lg:text-5xl font-semibold leading-tight tracking-tight">A little space to breathe.</h1>
            <p className="text-base leading-relaxed text-[#58736e] dark:text-slate-300">A thoughtful place to pause, find words, and take the next step at your own pace.</p>
            <div className="flex items-center gap-3 text-sm text-[#58736e] dark:text-slate-300"><ShieldCheck className="w-5 h-5 text-[#269889]" /> Your account is protected by secure sessions.</div>
          </div>
          <p className="text-xs text-[#6c8982] dark:text-slate-400">You are in control. Share only what you choose.</p>
        </section>

        <section className="p-6 sm:p-9 lg:p-12">
          <div className="md:hidden flex items-center gap-2 mb-8"><Leaf className="w-6 h-6 text-[#269889]" /><span className="font-black tracking-[.2em]">PATHWAY</span></div>
          <div className="mb-8">
            {(mode === 'forgot' || mode === 'reset') && <button type="button" onClick={() => setMode('login')} className="inline-flex items-center gap-2 text-xs font-semibold text-[#398f83] mb-5"><ArrowLeft className="w-4 h-4" /> Back to sign in</button>}
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#35A99A] mb-2">PATHWAY</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h2>
            <p className="mt-2 text-sm text-[#75818D] dark:text-slate-400">{subtitle}</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && <>
              <label className="block"><span className="block text-xs font-semibold mb-1.5">Your name</span><span className="relative block"><UserRound className="absolute left-3 top-3 w-4 h-4 text-slate-400" /><input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="w-full rounded-xl border border-[#dce9e6] dark:border-slate-600 bg-white/80 dark:bg-slate-800 px-10 py-3 text-sm outline-none focus:ring-2 focus:ring-[#35B7AA]" /></span></label>
              <label className="block"><span className="block text-xs font-semibold mb-1.5">Your area</span><input maxLength={120} value={locality} onChange={e => setLocality(e.target.value)} className="w-full rounded-xl border border-[#dce9e6] dark:border-slate-600 bg-white/80 dark:bg-slate-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#35B7AA]" /></label>
            </>}
            {mode !== 'reset' && <label className="block"><span className="block text-xs font-semibold mb-1.5">Email address</span><span className="relative block"><Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" /><input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-[#dce9e6] dark:border-slate-600 bg-white/80 dark:bg-slate-800 px-10 py-3 text-sm outline-none focus:ring-2 focus:ring-[#35B7AA]" /></span></label>}
            {(mode === 'login' || mode === 'register' || mode === 'reset') && <label className="block"><span className="block text-xs font-semibold mb-1.5">{mode === 'reset' ? 'New password' : 'Password'}</span><span className="relative block"><LockKeyhole className="absolute left-3 top-3 w-4 h-4 text-slate-400" /><input required type={showPassword ? 'text' : 'password'} minLength={mode === 'login' ? 1 : 10} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'login' ? 'Enter your password' : 'At least 10 characters'} className="w-full rounded-xl border border-[#dce9e6] dark:border-slate-600 bg-white/80 dark:bg-slate-800 px-10 pr-12 py-3 text-sm outline-none focus:ring-2 focus:ring-[#35B7AA]" /><button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-2.5 p-1 text-slate-400">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></span></label>}
            {(error || authError) && <p role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-950/30 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300">{error || authError}</p>}
            {notice && <p role="status" className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">{notice}</p>}
            <button disabled={busy} type="submit" className="w-full rounded-xl bg-[#269889] hover:bg-[#207f73] disabled:opacity-60 text-white font-semibold py-3 text-sm shadow-lg shadow-teal-900/10 transition">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : 'Update password'}</button>
          </form>

          {mode === 'login' && <div className="mt-5 flex items-center justify-between text-xs"><button onClick={() => setMode('forgot')} className="font-semibold text-[#269889]">Forgot password?</button><button onClick={() => setMode('register')} className="font-semibold text-[#269889]">Create an account</button></div>}
          {mode === 'register' && <p className="mt-5 text-center text-xs text-[#75818D]">Already have an account? <button onClick={() => setMode('login')} className="font-semibold text-[#269889]">Sign in</button></p>}
          {mode === 'forgot' && <p className="mt-5 text-center text-xs text-[#75818D]">Remembered it? <button onClick={() => setMode('login')} className="font-semibold text-[#269889]">Sign in</button></p>}
          {mode === 'reset' && !token && <p className="mt-4 text-xs text-rose-600">This reset link is missing its token. Request a new link.</p>}
          <p className="mt-8 text-center text-[11px] leading-relaxed text-[#87949c]">By continuing, you agree to use PATHWAY respectfully. This service is not a substitute for emergency or professional care.</p>
          <div className="mt-5 text-center"><Link to="/" className="text-[11px] text-[#269889] hover:underline">Return to PATHWAY</Link></div>
        </section>
      </div>
    </main>
  );
};
