
import React, { useState } from 'react';
import { User } from '../types';
import { Language, translations } from '../translations';

interface AuthProps {
  onLogin: (user: User) => void;
  lang: Language;
  setLang: (l: Language) => void;
}

type AuthStep = 'info' | 'verify' | 'forgot' | 'reset';

const Auth: React.FC<AuthProps> = ({ onLogin, lang, setLang }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState<AuthStep>('info');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [userInputCode, setUserInputCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const t = translations[lang];

  const triggerVerification = (targetStep: AuthStep = 'verify') => {
    if (!email.includes('@')) {
      setError(lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح' : 'Please enter a valid email');
      return;
    }
    
    setIsLoading(true);
    setError('');
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    
    // Simulate API delay (Gmail Send Simulation)
    setTimeout(() => {
      setIsLoading(false);
      setStep(targetStep);
      console.log(`[CINECHAT AUTH] Code for ${email}: ${code}`);
    }, 1500);
  };

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      // Mock Login: Name and Password
      if (name.length >= 3 && password.length >= 4) {
        setIsLoading(true);
        setTimeout(() => {
          const userData: User = {
            id: Math.random().toString(36).substr(2, 9),
            shortId: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
            name: name,
            email: `${name.toLowerCase()}@example.com`,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
            isVip: false,
            favoriteMovie: '',
            mutedUserIds: [],
            blockedUserIds: [],
            friendIds: []
          };
          onLogin(userData);
        }, 1000);
      } else {
        setError(lang === 'ar' ? 'يرجى إدخال بيانات صحيحة' : 'Invalid login credentials');
      }
    } else {
      // Register: Name, Email, Password
      triggerVerification('verify');
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (userInputCode === generatedCode) {
      if (step === 'verify') {
        const userData: User = {
          id: Math.random().toString(36).substr(2, 9),
          shortId: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
          name: name || email.split('@')[0],
          email: email,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
          isVip: false,
          favoriteMovie: '',
          mutedUserIds: [],
          blockedUserIds: [],
          friendIds: []
        };
        onLogin(userData);
      } else {
        // From forgot password code entry
        setStep('reset');
        setUserInputCode('');
      }
    } else {
      setError(t.invalidCode);
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError(lang === 'ar' ? 'كلمة المرور ضعيفة جداً' : 'Password is too weak');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      alert(t.passwordChanged);
      setStep('info');
      setIsLogin(true);
      setError('');
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#050505] relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-600/10 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-red-900/10 rounded-full blur-[120px] animate-pulse"></div>

      <div className="relative z-10 w-full max-w-md p-8 glass-effect rounded-[2.5rem] shadow-2xl border border-white/5 overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md z-50 flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-6"></div>
            <p className="text-white font-black tracking-widest uppercase text-[10px] animate-pulse">
              {lang === 'ar' ? 'جاري المعالجة...' : 'Processing...'}
            </p>
          </div>
        )}

        <div className="flex justify-between items-center mb-8">
           <h1 className="text-3xl font-black text-white tracking-tighter">
              CINE<span className="text-red-600">CHAT</span>
           </h1>
           <select 
            value={lang}
            onChange={(e) => setLang(e.target.value as Language)}
            className="bg-white/5 border border-white/10 rounded-full text-[9px] font-black px-3 py-1.5 outline-none text-white cursor-pointer hover:bg-white/10 transition-colors"
          >
            <option value="en" className="bg-[#1a1a1a]">EN</option>
            <option value="ar" className="bg-[#1a1a1a]">AR</option>
            <option value="ckb" className="bg-[#1a1a1a]">CKB</option>
            <option value="kmr" className="bg-[#1a1a1a]">KMR</option>
          </select>
        </div>

        {step === 'info' ? (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center mb-8">
              <h2 className="text-xl font-black text-white mb-2 uppercase tracking-tight">
                {isLogin ? t.login : t.register}
              </h2>
              <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">
                {t.welcome}
              </p>
            </div>

            <form onSubmit={handleInitialSubmit} className="space-y-4">
              {/* Login/Register: Name is needed for both in this specific request */}
              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 ml-1">{t.fullName}</label>
                <input 
                  type="text" 
                  required 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-red-600 outline-none transition-all placeholder:text-gray-700 text-sm font-bold"
                  placeholder={lang === 'ar' ? 'أدخل اسمك' : 'Enter your name'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              {!isLogin && (
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 ml-1">{t.email}</label>
                  <input 
                    type="email" 
                    required 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-red-600 outline-none transition-all placeholder:text-gray-700 text-sm font-bold"
                    placeholder="name@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 ml-1">{t.password}</label>
                <input 
                  type="password" 
                  required 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-red-600 outline-none transition-all placeholder:text-gray-700 text-sm font-bold"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {isLogin && (
                <div className="text-right">
                  <button 
                    type="button" 
                    onClick={() => setStep('forgot')}
                    className="text-[10px] font-black text-gray-500 hover:text-red-500 transition-colors uppercase"
                  >
                    {t.forgotPassword}
                  </button>
                </div>
              )}

              {error && <div className="text-red-500 text-[10px] font-black text-center bg-red-500/10 py-2 rounded-xl">{error}</div>}

              <button 
                type="submit" 
                className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl mt-4 shadow-xl transition-all active:scale-95 text-sm tracking-widest uppercase"
              >
                {isLogin ? t.login : t.register}
              </button>
            </form>

            <div className="mt-8 text-center">
              <button 
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-gray-500 hover:text-red-500 transition-colors text-[10px] font-black tracking-widest uppercase"
              >
                {isLogin ? t.noAccount : t.hasAccount}
              </button>
            </div>
          </div>
        ) : step === 'forgot' ? (
          <div className="animate-in fade-in slide-in-from-top-8 duration-700">
             <h2 className="text-2xl font-black mb-4 text-center uppercase tracking-tight">{t.resetPassword}</h2>
             <p className="text-gray-500 text-[10px] mb-8 text-center uppercase font-bold">
                {lang === 'ar' ? 'أدخل بريدك الإلكتروني لتلقي كود التحقق' : 'Enter your email to receive a verification code'}
             </p>
             <form onSubmit={(e) => { e.preventDefault(); triggerVerification('reset'); }} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 ml-1">{t.email}</label>
                  <input 
                    type="email" 
                    required 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-red-600 transition-all text-sm font-bold"
                    placeholder="name@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {error && <div className="text-red-500 text-[10px] font-black text-center">{error}</div>}
                <button type="submit" className="w-full bg-red-600 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all">
                  {t.resendCode}
                </button>
                <button type="button" onClick={() => setStep('info')} className="w-full text-gray-600 text-[10px] font-black uppercase hover:text-white transition-colors">
                  {t.cancel}
                </button>
             </form>
          </div>
        ) : step === 'reset' && !newPassword ? (
           <div className="animate-in fade-in zoom-in duration-500 text-center">
             <div className="w-20 h-20 bg-red-600/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-red-500/20">
                <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
             </div>
             <h2 className="text-2xl font-black mb-2">{t.verificationTitle}</h2>
             <p className="text-gray-500 text-[10px] font-bold mb-8 uppercase tracking-widest">{t.verificationSub} <br/><span className="text-white">{email}</span></p>

             <form onSubmit={handleVerifySubmit} className="space-y-8">
                <input 
                  type="text" 
                  maxLength={6}
                  autoFocus
                  className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-center text-4xl font-black tracking-[0.5em] outline-none focus:border-red-600 text-red-500"
                  value={userInputCode}
                  onChange={(e) => setUserInputCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                />
                {error && <div className="text-red-500 text-[10px] font-black uppercase">{error}</div>}
                <button type="submit" disabled={userInputCode.length < 6} className="w-full bg-red-600 py-4 rounded-2xl font-black text-sm uppercase tracking-widest disabled:opacity-50 transition-all active:scale-95">
                  {t.verifyBtn}
                </button>
             </form>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
             <h2 className="text-2xl font-black mb-8 text-center uppercase tracking-tight">{t.newPassword}</h2>
             <form onSubmit={handleResetPassword} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 ml-1">{t.newPassword}</label>
                  <input 
                    type="password" 
                    required 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-red-600 transition-all text-sm font-bold"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                {error && <div className="text-red-500 text-[10px] font-black text-center">{error}</div>}
                <button type="submit" className="w-full bg-red-600 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all">
                  {t.save}
                </button>
             </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Auth;
