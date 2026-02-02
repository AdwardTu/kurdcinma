
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { Language, translations } from '../translations';

interface ProfileModalProps {
  user: User;
  onClose: () => void;
  onUpdate: (updatedUser: User) => void;
  onLogout?: () => void;
  onDeleteAccount?: () => void;
  lang: Language;
}

const PREDEFINED_AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aria',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoey',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Leo',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver',
];

const ProfileModal: React.FC<ProfileModalProps> = ({ user, onClose, onUpdate, onLogout, onDeleteAccount, lang }) => {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar);
  const [favoriteMovie, setFavoriteMovie] = useState(user.favoriteMovie || '');
  const [friendIdInput, setFriendIdInput] = useState('');
  const [friendSearchQuery, setFriendSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'friends'>('profile');
  const [isCopied, setIsCopied] = useState(false);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Track recently added to trigger animation
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.shortId);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleAddFriend = () => {
    const targetId = friendIdInput.trim().toUpperCase();
    if (!targetId) return;

    if (targetId === user.shortId) {
      showNotification(lang === 'ar' ? 'لا يمكنك إضافة نفسك!' : 'You cannot add yourself!', 'error');
      return;
    }

    const currentFriends = user.friendIds || [];
    if (currentFriends.includes(targetId)) {
      showNotification(lang === 'ar' ? 'هذا المستخدم موجود بالفعل في قائمتك' : 'User already in your friend list', 'error');
      return;
    }

    const updatedFriends = [...currentFriends, targetId];
    setJustAdded(targetId);
    onUpdate({ ...user, friendIds: updatedFriends });
    setFriendIdInput('');
    showNotification(t.friendAdded, 'success');
    
    setTimeout(() => setJustAdded(null), 1000);
  };

  const handleRemoveFriend = (friendId: string) => {
    const updatedFriends = (user.friendIds || []).filter(id => id !== friendId);
    onUpdate({ ...user, friendIds: updatedFriends });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({ ...user, name, avatar, favoriteMovie });
    onClose();
  };

  const handleDelete = () => {
    if (onDeleteAccount) {
      onDeleteAccount();
    }
  };

  const filteredFriends = (user.friendIds || []).filter(fid => 
    fid.toLowerCase().includes(friendSearchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-md transition-opacity duration-500" onClick={onClose}></div>
      
      <div className="relative glass-effect w-full max-w-md rounded-[2.5rem] border border-white/5 overflow-hidden max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in duration-300">
        
        {/* Toast Notification */}
        {notification && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[110] w-[80%] animate-in slide-in-from-top-4 fade-in duration-300">
            <div className={`px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-center gap-3 ${
              notification.type === 'success' 
              ? 'bg-green-600/20 border-green-500/30 text-green-400' 
              : 'bg-red-600/20 border-red-500/30 text-red-400'
            }`}>
              {notification.type === 'success' ? (
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              ) : (
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              )}
              <span className="text-[10px] font-black uppercase tracking-widest">{notification.message}</span>
            </div>
          </div>
        )}

        {/* Navigation Tabs Header */}
        <div className="p-4 border-b border-white/5 bg-black/40 backdrop-blur-xl">
          <div className="flex w-full mb-4 bg-white/5 rounded-2xl p-1 relative overflow-hidden">
             <div 
               className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-red-600 rounded-xl transition-all duration-500 ease-out shadow-lg shadow-red-900/20 ${activeTab === 'friends' ? (lang === 'ar' || lang === 'ckb' || lang === 'kmr' ? '-translate-x-full' : 'translate-x-full') : 'translate-x-0'}`}
             ></div>
            
            <button 
              onClick={() => setActiveTab('profile')}
              className={`relative z-10 flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${activeTab === 'profile' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
            >
              {t.editProfile}
            </button>
            <button 
              onClick={() => setActiveTab('friends')}
              className={`relative z-10 flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${activeTab === 'friends' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
            >
              {t.friends} <span className="opacity-60">({user.friendIds?.length || 0})</span>
            </button>
          </div>
          
          <div className="bg-white/5 px-4 py-3 rounded-2xl border border-white/5 flex items-center justify-between group">
            <div className="flex items-center gap-3">
               <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></div>
               <div className="flex flex-col">
                  <span className="text-[8px] font-black text-gray-500 uppercase leading-none mb-1">{t.userId}</span>
                  <span className="text-sm font-black text-white tracking-widest">{user.shortId}</span>
               </div>
            </div>
            <button 
              onClick={handleCopyId}
              className={`p-2 rounded-lg transition-all duration-300 flex items-center gap-2 ${isCopied ? 'bg-green-600/20 text-green-500' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
            >
              <span className={`text-[8px] font-black uppercase transition-opacity ${isCopied ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>Copied</span>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isCopied ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="p-6 sm:p-8">
            {activeTab === 'profile' ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="flex flex-col items-center">
                    <div className="relative group mb-8">
                      <div className={`w-32 h-32 rounded-[2.5rem] p-1 border-2 transition-all duration-500 ${user.isVip ? 'border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.3)]' : 'border-red-600/50 shadow-xl shadow-red-900/10'} overflow-hidden bg-[#111]`}>
                        <img src={avatar} className="w-full h-full rounded-[2.2rem] object-cover transition-transform duration-700 group-hover:scale-110" alt="Avatar" />
                      </div>
                      <button 
                        type="button" 
                        onClick={() => fileInputRef.current?.click()} 
                        className="absolute -bottom-2 -right-2 bg-red-600 text-white p-3 rounded-2xl border-4 border-[#0a0a0a] shadow-2xl active:scale-90 hover:bg-red-700 transition-all z-20"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                      </button>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                    </div>

                    <div className="w-full space-y-3">
                      <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">{t.chooseAvatar}</label>
                      <div className="grid grid-cols-4 gap-3 p-4 bg-white/5 rounded-3xl border border-white/5">
                        {PREDEFINED_AVATARS.map((url, idx) => (
                          <button 
                            key={idx} 
                            type="button" 
                            onClick={() => setAvatar(url)} 
                            className={`aspect-square rounded-xl overflow-hidden border-2 transition-all duration-300 ${avatar === url ? 'border-red-600 scale-110 shadow-lg shadow-red-900/20' : 'border-transparent opacity-40 hover:opacity-100'}`}
                          >
                            <img src={url} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="group">
                      <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1 transition-colors group-focus-within:text-red-500">{t.fullName}</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-red-600 focus:bg-white/10 transition-all font-bold text-sm shadow-inner" value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div className="group">
                      <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1 transition-colors group-focus-within:text-red-500">{t.favMovie}</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-red-600 focus:bg-white/10 transition-all font-bold text-sm shadow-inner" value={favoriteMovie} onChange={e => setFavoriteMovie(e.target.value)} placeholder="e.g. Interstellar" />
                    </div>
                  </div>
                </form>

                {/* Danger Zone */}
                <div className="pt-8 border-t border-white/5 space-y-4">
                   <h5 className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                     <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                     {lang === 'ar' ? 'منطقة الخطر' : 'Danger Zone'}
                   </h5>
                   
                   <div className="flex flex-col gap-3">
                     <button 
                        onClick={onLogout}
                        className="w-full bg-white/5 hover:bg-white/10 border border-white/5 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all group"
                     >
                        <svg className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-white transition-colors">{t.navLogout}</span>
                     </button>

                     {showDeleteConfirm ? (
                       <div className="bg-red-600/10 border border-red-500/20 p-4 rounded-2xl animate-in slide-in-from-top-2">
                          <p className="text-[10px] font-bold text-red-400 mb-3 text-center">{t.deleteConfirm}</p>
                          <div className="flex gap-2">
                             <button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-xl text-[9px] font-black uppercase shadow-lg shadow-red-900/20">{t.confirm}</button>
                             <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 bg-white/5 hover:bg-white/10 py-3 rounded-xl text-[9px] font-black uppercase">{t.cancel}</button>
                          </div>
                       </div>
                     ) : (
                       <button 
                         onClick={() => setShowDeleteConfirm(true)}
                         className="w-full bg-red-600/5 hover:bg-red-600/10 border border-red-600/20 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all group"
                       >
                         <svg className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                         <span className="text-[10px] font-black uppercase tracking-widest text-red-600">{t.deleteAccount}</span>
                       </button>
                     )}
                   </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Add Friend Section */}
                <div className="bg-gradient-to-br from-white/5 to-white/[0.02] p-5 rounded-[2rem] border border-white/5 shadow-2xl">
                  <label className="block text-[10px] font-black text-red-500 uppercase tracking-[0.2em] mb-4 text-center">{t.addFriend}</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      className="flex-1 bg-black/40 border border-white/10 rounded-xl p-4 text-xs font-black tracking-widest outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/20 transition-all placeholder:text-gray-700"
                      placeholder={t.friendIdPlaceholder}
                      value={friendIdInput}
                      onChange={e => setFriendIdInput(e.target.value.toUpperCase())}
                    />
                    <button 
                      onClick={handleAddFriend}
                      disabled={!friendIdInput.trim()}
                      className="bg-red-600 hover:bg-red-700 disabled:bg-gray-800 disabled:opacity-50 text-white px-6 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/30 active:scale-95 transition-all"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                    </button>
                  </div>
                </div>

                {/* Friend Search Section */}
                <div className="relative group">
                  <div className={`absolute inset-y-0 ${lang === 'en' ? 'left-4' : 'right-4'} flex items-center pointer-events-none`}>
                    <svg className={`h-4 w-4 transition-colors ${friendSearchQuery ? 'text-red-500' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input 
                    type="text"
                    className={`w-full bg-white/5 border border-white/10 rounded-2xl py-4 ${lang === 'en' ? 'pl-12 pr-4' : 'pr-12 pl-4'} text-xs font-black tracking-widest outline-none focus:border-red-600 focus:bg-white/10 transition-all placeholder:text-gray-700 shadow-inner`}
                    placeholder={lang === 'ar' ? 'البحث عن صديق...' : 'Search friends...'}
                    value={friendSearchQuery}
                    onChange={e => setFriendSearchQuery(e.target.value)}
                  />
                </div>

                {/* Friends List Container */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{t.friends}</h4>
                    <div className="h-px flex-1 mx-4 bg-white/5"></div>
                    <span className="bg-white/5 text-gray-400 px-2 py-0.5 rounded-md text-[9px] font-black">{filteredFriends.length}</span>
                  </div>
                  
                  {filteredFriends.length > 0 ? (
                    <div className="grid gap-4">
                      {filteredFriends.map((fid, idx) => {
                        const isJustAdded = justAdded === fid;
                        return (
                          <div 
                            key={fid} 
                            className={`flex items-center justify-between p-4 bg-white/[0.03] rounded-3xl border border-white/5 hover:border-red-600/30 hover:bg-white/[0.07] transition-all duration-300 group shadow-sm hover:shadow-xl ${isJustAdded ? 'animate-in zoom-in-95 duration-700 bg-red-600/5 border-red-500/20' : 'animate-in slide-in-from-bottom-2 duration-300'}`}
                            style={{ animationDelay: isJustAdded ? '0ms' : `${idx * 40}ms` }}
                          >
                            <div className="flex items-center gap-4">
                              <div className="relative">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-red-950 flex items-center justify-center text-white font-black text-sm shadow-xl shadow-red-900/20 border border-white/10">
                                  {fid.split('-')[1]?.charAt(0) || 'U'}
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#050505] p-0.5 shadow-lg">
                                  <div className="w-full h-full rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                                </div>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-black text-white tracking-tight group-hover:text-red-500 transition-colors">{fid}</span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                   <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest leading-none">Status: </span>
                                   <span className="text-[8px] font-black text-green-500 uppercase tracking-tighter leading-none">{t.online}</span>
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleRemoveFriend(fid)}
                              className="p-3 bg-white/5 rounded-2xl opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-all duration-300 active:scale-90"
                              title="Remove Friend"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-white/[0.02] rounded-[2.5rem] border border-dashed border-white/5 flex flex-col items-center justify-center gap-4 animate-in fade-in duration-1000">
                      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-gray-700">
                        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      </div>
                      <div className="px-8">
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] opacity-50">
                          {friendSearchQuery ? (lang === 'ar' ? 'لا توجد نتائج' : 'No results found') : (lang === 'ar' ? 'القائمة فارغة' : 'Friend list empty')}
                        </p>
                        <p className="text-[9px] text-gray-700 font-bold mt-2">
                          {friendSearchQuery ? (lang === 'ar' ? 'جرب البحث عن معرّف آخر' : 'Try searching for a different ID') : (lang === 'ar' ? 'ابدأ بإضافة الأصدقاء باستخدام معرفاتهم' : 'Start adding friends using their IDs')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="p-6 bg-black/60 backdrop-blur-2xl border-t border-white/5 flex gap-3">
          {activeTab === 'profile' ? (
            <>
              <button 
                onClick={handleSubmit}
                className="flex-[2] bg-red-600 hover:bg-red-700 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl shadow-red-900/40 active:scale-95 transition-all text-white"
              >
                {t.save}
              </button>
              <button 
                type="button" 
                onClick={onClose} 
                className="flex-1 bg-white/5 hover:bg-white/10 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-white/5 text-gray-400"
              >
                {t.cancel}
              </button>
            </>
          ) : (
            <button 
              onClick={onClose}
              className="w-full bg-white/5 hover:bg-white/10 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-white/5 text-gray-400"
            >
              {t.cancel}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProfileModal;
