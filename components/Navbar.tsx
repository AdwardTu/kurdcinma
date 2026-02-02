
import React, { useState } from 'react';
import { User } from '../types';
import { Language, translations } from '../translations';
import ProfileModal from './ProfileModal';

interface NavbarProps {
  user: User;
  onNavigate: (view: 'home' | 'store') => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onUpdateUser: (user: User) => void;
  currentView: string;
  lang: Language;
  setLang: (l: Language) => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onNavigate, onLogout, onDeleteAccount, onUpdateUser, currentView, lang, setLang }) => {
  const [showProfile, setShowProfile] = useState(false);
  const t = translations[lang];

  const handleShareApp = async () => {
    const shareData = {
      title: t.appName,
      text: t.shareText,
      url: window.location.origin,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert(lang === 'ar' ? 'تم نسخ رابط الموقع بنجاح!' : 'Website link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  return (
    <>
      <nav className="h-16 sm:h-20 glass-effect border-b border-white/5 sticky top-0 z-50 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-4 sm:gap-8">
          <h1 
            className="text-xl sm:text-2xl font-black text-red-600 cursor-pointer tracking-tighter uppercase"
            onClick={() => onNavigate('home')}
          >
            {t.appName.split(' ')[0]}<span className="text-white">{t.appName.split(' ')[1] || ''}</span>
          </h1>
          
          <div className="hidden sm:flex items-center gap-6">
            <button 
              onClick={() => onNavigate('home')}
              className={`text-xs font-black uppercase tracking-widest transition-colors ${currentView === 'home' ? 'text-red-500' : 'text-gray-400 hover:text-white'}`}
            >
              {t.navHome}
            </button>
            <button 
              onClick={() => onNavigate('store')}
              className={`text-xs font-black uppercase tracking-widest transition-colors ${currentView === 'store' ? 'text-red-500' : 'text-gray-400 hover:text-white'}`}
            >
              {t.navStore}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Share Button */}
          <button 
            onClick={handleShareApp}
            className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all active:scale-90"
            title={t.shareApp}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </button>

          <select 
            value={lang}
            onChange={(e) => setLang(e.target.value as Language)}
            className="bg-white/5 border border-white/10 rounded-lg text-[10px] font-black p-1.5 outline-none cursor-pointer hover:bg-white/10 text-white"
          >
            <option value="en" className="bg-[#1a1a1a]">EN</option>
            <option value="ar" className="bg-[#1a1a1a]">AR</option>
            <option value="ckb" className="bg-[#1a1a1a]">CKB</option>
            <option value="kmr" className="bg-[#1a1a1a]">KMR</option>
          </select>

          <div className="flex items-center gap-2 sm:gap-4">
             <button 
                onClick={onLogout}
                className="hidden sm:flex items-center gap-2 px-3 py-2 bg-red-600/10 hover:bg-red-600/20 border border-red-600/20 rounded-xl text-red-500 transition-all active:scale-95 group"
                title={t.navLogout}
             >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="text-[10px] font-black uppercase tracking-widest hidden lg:inline">{t.navLogout}</span>
             </button>

             <div className="h-8 w-px bg-white/10 hidden sm:block"></div>

             <div className="flex items-center gap-3">
                <div className="hidden md:flex flex-col items-end">
                    <span className="text-xs font-black uppercase truncate max-w-[100px]">{user.name}</span>
                    {user.isVip && <span className="text-[8px] text-yellow-500 font-black uppercase tracking-widest">VIP Member</span>}
                </div>
                <button 
                    onClick={() => setShowProfile(true)}
                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl border-2 overflow-hidden transition-all active:scale-90 ${user.isVip ? 'border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'border-red-600/50'}`}
                  >
                    <img src={user.avatar} className="w-full h-full object-cover" alt="avatar" />
                </button>
             </div>
          </div>
        </div>
      </nav>

      {showProfile && (
        <ProfileModal 
          user={user} 
          lang={lang}
          onClose={() => setShowProfile(false)} 
          onUpdate={onUpdateUser} 
          onLogout={onLogout}
          onDeleteAccount={onDeleteAccount}
        />
      )}
    </>
  );
};

export default Navbar;
