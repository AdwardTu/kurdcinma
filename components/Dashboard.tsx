
import React, { useState, useMemo, useRef } from 'react';
import { ChatRoom, User } from '../types';
import { Language, translations } from '../translations';

interface DashboardProps {
  onRoomSelect: (room: ChatRoom) => void;
  user: User;
  lang: Language;
  rooms: ChatRoom[];
  onUpdateRooms: (rooms: ChatRoom[]) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onRoomSelect, user, lang, rooms, onUpdateRooms }) => {
  const t = translations[lang];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newRoom, setNewRoom] = useState({ 
    title: '', 
    desc: '', 
    category: 'Action',
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800',
    isPrivate: false,
    password: ''
  });
  
  // Password prompt state
  const [passwordPromptRoom, setPasswordPromptRoom] = useState<ChatRoom | null>(null);
  const [enteredPassword, setEnteredPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredRooms = useMemo(() => {
    return rooms.filter(r => 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      r.numericId.includes(searchQuery)
    );
  }, [rooms, searchQuery]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewRoom(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoom.title) return;

    const room: ChatRoom = {
      id: Math.random().toString(36).substr(2, 9),
      numericId: Math.floor(1000 + Math.random() * 9000).toString(),
      title: newRoom.title,
      description: newRoom.desc || 'No description provided.',
      category: newRoom.category,
      creatorId: user.id,
      adminIds: [],
      memberCount: 1,
      lastActivity: new Date(),
      image: newRoom.image,
      password: newRoom.isPrivate ? newRoom.password : undefined
    };

    onUpdateRooms([room, ...rooms]);
    setIsModalOpen(false);
    setNewRoom({ 
      title: '', 
      desc: '', 
      category: 'Action', 
      image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800',
      isPrivate: false,
      password: ''
    });
    onRoomSelect(room);
  };

  const handleRoomClick = (room: ChatRoom) => {
    if (room.password && room.creatorId !== user.id) {
      setPasswordPromptRoom(room);
      setEnteredPassword('');
      setPasswordError(false);
    } else {
      onRoomSelect(room);
    }
  };

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordPromptRoom && enteredPassword === passwordPromptRoom.password) {
      onRoomSelect(passwordPromptRoom);
      setPasswordPromptRoom(null);
    } else {
      setPasswordError(true);
    }
  };

  return (
    <div className="p-4 sm:p-0 animate-in fade-in duration-700">
      {/* Hero Section */}
      <div className="hidden sm:block mb-12 relative rounded-[3rem] overflow-hidden h-72 bg-gradient-to-r from-red-950/80 to-black border border-white/5 shadow-2xl">
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=1200')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
         <div className="relative z-10 h-full flex flex-col justify-center px-16">
            <span className="text-red-500 font-black uppercase tracking-[0.4em] text-[10px] mb-4">Premium Movie Community</span>
            <h2 className="text-6xl font-black tracking-tighter mb-4 leading-none">
               {lang === 'ar' ? 'تحدث عن أفلامك' : 'Talk About Movies'} <br/>
               <span className="text-red-600">{lang === 'ar' ? 'المفضلة الآن' : 'Your Favorites'}</span>
            </h2>
            <p className="text-gray-400 max-w-md text-sm font-medium leading-relaxed">
               {t.dashboardSub}
            </p>
         </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-10 sticky top-20 sm:static z-30 bg-[#0a0a0a]/80 backdrop-blur-xl py-2 sm:bg-transparent">
        <div className="relative flex-1 group">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
             <svg className="h-5 w-5 text-gray-500 group-focus-within:text-red-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <input 
            type="text"
            placeholder={t.searchPlaceholder}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 outline-none focus:border-red-600 focus:bg-white/10 transition-all font-bold text-sm shadow-2xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-10 py-5 rounded-2xl font-black uppercase text-xs shadow-xl shadow-red-900/40 transition-all active:scale-95 flex items-center justify-center gap-3"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
          {t.createRoom}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pb-10">
        {filteredRooms.map((room) => (
          <div 
            key={room.id}
            onClick={() => handleRoomClick(room)}
            className="glass-effect rounded-[2.5rem] border border-white/5 hover:border-red-600/50 cursor-pointer group transition-all transform hover:-translate-y-2 overflow-hidden flex flex-col shadow-2xl relative"
          >
            {room.password && (
              <div className="absolute top-4 left-4 z-20 bg-black/60 backdrop-blur-md p-1.5 rounded-full border border-white/10">
                <svg className="h-3 w-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
              </div>
            )}
            <div className="h-52 w-full relative overflow-hidden bg-[#111]">
               <img src={room.image || 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=400'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-80 group-hover:opacity-100" alt="" />
               <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80"></div>
               <div className="absolute top-4 right-4 bg-red-600/90 backdrop-blur-md text-white text-[9px] px-3 py-1.5 rounded-full font-black shadow-lg">#{room.numericId}</div>
               <div className="absolute bottom-4 left-6">
                  <span className="bg-white/10 backdrop-blur-md text-white text-[8px] px-2 py-1 rounded-md font-black uppercase border border-white/10 tracking-widest">{room.category}</span>
               </div>
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-black group-hover:text-red-500 transition-colors mb-3 tracking-tight">{room.title}</h3>
              <p className="text-gray-500 text-xs line-clamp-2 mb-6 font-medium leading-relaxed">{room.description}</p>
              <div className="flex items-center justify-between pt-6 border-t border-white/5">
                <div className="flex items-center gap-2">
                   <div className="flex -space-x-2">
                      {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full border-2 border-[#0a0a0a] bg-gray-800 overflow-hidden"><img src={`https://i.pravatar.cc/100?u=${room.id}${i}`} /></div>)}
                   </div>
                   <span className="text-[10px] font-black uppercase text-gray-500 ml-2">{room.memberCount} {t.members}</span>
                </div>
                <span className="text-red-600 text-[10px] font-black uppercase tracking-widest group-hover:translate-x-1 transition-transform">{t.enterRoom} →</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Room Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl">
           <div className="absolute inset-0" onClick={() => setIsModalOpen(false)}></div>
           <div className="relative glass-effect w-full max-w-lg p-8 sm:p-12 rounded-[3rem] border border-white/10 shadow-2xl animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto no-scrollbar">
              <h2 className="text-3xl font-black mb-2 text-center uppercase tracking-tight">{t.createRoom}</h2>
              <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest text-center mb-10">{lang === 'ar' ? 'ابدأ غرفتك الخاصة الآن' : 'Start your own community'}</p>
              
              <form onSubmit={handleCreateRoom} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">{t.roomName}</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Action Movies Daily"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 outline-none focus:border-red-600 transition-all font-bold text-sm shadow-inner"
                    value={newRoom.title}
                    onChange={e => setNewRoom({...newRoom, title: e.target.value})}
                  />
                </div>

                <div className="space-y-4">
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">{t.roomImage}</label>
                  <div className="flex flex-col gap-4 p-5 bg-white/5 rounded-3xl border border-white/5 shadow-inner">
                     <div className="flex items-center gap-6">
                        <div className="w-24 h-24 rounded-[1.5rem] overflow-hidden bg-black flex-shrink-0 border-2 border-red-600/30 shadow-2xl">
                           <img src={newRoom.image} className="w-full h-full object-cover" alt="Preview" />
                        </div>
                        <div className="flex-1 space-y-3">
                           <button 
                             type="button"
                             onClick={() => fileInputRef.current?.click()}
                             className="w-full bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-red-900/20 flex items-center justify-center gap-2"
                           >
                             <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                             {t.uploadImage}
                           </button>
                           <input 
                             type="file" 
                             ref={fileInputRef} 
                             className="hidden" 
                             accept="image/*" 
                             onChange={handleFileChange} 
                           />
                           <p className="text-[8px] text-gray-600 font-bold uppercase tracking-tight text-center">
                             {lang === 'ar' ? 'أو أدخل رابط الصورة مباشرة أدناه' : 'OR PASTE IMAGE URL BELOW'}
                           </p>
                        </div>
                     </div>
                     <input 
                        type="text" 
                        placeholder="https://image-url.com/movie.jpg"
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 outline-none focus:border-red-600 transition-all font-bold text-[10px]"
                        value={newRoom.image}
                        onChange={e => setNewRoom({...newRoom, image: e.target.value})}
                     />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">{t.roomDescription}</label>
                  <textarea 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 outline-none focus:border-red-600 transition-all font-bold text-sm min-h-[80px] shadow-inner"
                    placeholder="What will you talk about?"
                    value={newRoom.desc}
                    onChange={e => setNewRoom({...newRoom, desc: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">{t.category}</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 outline-none focus:border-red-600 transition-all font-bold text-xs"
                      value={newRoom.category}
                      onChange={e => setNewRoom({...newRoom, category: e.target.value})}
                    >
                      {translations[lang].movieCategories.map(cat => <option key={cat} value={cat} className="bg-black">{cat}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col">
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">{t.privateRoom}</label>
                    <div 
                      onClick={() => setNewRoom({...newRoom, isPrivate: !newRoom.isPrivate})}
                      className={`w-full h-[60px] rounded-2xl border flex items-center px-5 cursor-pointer transition-all ${newRoom.isPrivate ? 'bg-red-600 border-red-600 shadow-lg shadow-red-900/20' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                    >
                      <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center transition-all ${newRoom.isPrivate ? 'bg-white border-white' : 'border-gray-500'}`}>
                        {newRoom.isPrivate && <svg className="h-3 w-3 text-red-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                      </div>
                      <span className={`text-xs font-black uppercase tracking-widest ${newRoom.isPrivate ? 'text-white' : 'text-gray-500'}`}>{newRoom.isPrivate ? 'Private' : 'Public'}</span>
                    </div>
                  </div>
                </div>

                {newRoom.isPrivate && (
                  <div className="animate-in slide-in-from-top-4 duration-300">
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">{t.roomPassword}</label>
                    <input 
                      type="password" 
                      required
                      placeholder="Enter room password"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 outline-none focus:border-red-600 transition-all font-bold text-sm shadow-inner"
                      value={newRoom.password}
                      onChange={e => setNewRoom({...newRoom, password: e.target.value})}
                    />
                  </div>
                )}

                <div className="pt-6 flex gap-3">
                  <button type="submit" className="flex-1 bg-red-600 hover:bg-red-700 py-5 rounded-2xl font-black uppercase text-xs shadow-xl shadow-red-900/40 transition-all active:scale-95 text-white">
                    {lang === 'ar' ? 'إنشاء الغرفة الآن' : 'Launch Room'}
                  </button>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-white/5 hover:bg-white/10 py-5 rounded-2xl font-black uppercase text-xs transition-all text-gray-500">
                    {t.cancel}
                  </button>
                </div>
              </form>
           </div>
        </div>
      )}

      {/* Password Prompt Modal */}
      {passwordPromptRoom && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl">
          <div className="absolute inset-0" onClick={() => setPasswordPromptRoom(null)}></div>
          <div className="relative glass-effect w-full max-w-sm p-8 rounded-[2.5rem] border border-white/10 shadow-2xl animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-yellow-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-yellow-500/20">
              <svg className="h-8 w-8 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            </div>
            <h3 className="text-xl font-black mb-1 text-center uppercase tracking-tight">{t.privateRoom}</h3>
            <p className="text-[10px] text-gray-500 font-bold mb-8 text-center uppercase tracking-widest">{passwordPromptRoom.title}</p>

            <form onSubmit={handleVerifyPassword} className="space-y-6">
              <div>
                <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">{t.enterPassword}</label>
                <input 
                  type="password" 
                  autoFocus
                  required
                  placeholder="••••••••"
                  className={`w-full bg-white/5 border ${passwordError ? 'border-red-600' : 'border-white/10'} rounded-2xl p-4 text-center text-xl font-black tracking-widest outline-none focus:border-red-600 transition-all`}
                  value={enteredPassword}
                  onChange={e => { setEnteredPassword(e.target.value); setPasswordError(false); }}
                />
                {passwordError && <p className="text-red-500 text-[9px] font-black uppercase text-center mt-2">{t.wrongPassword}</p>}
              </div>
              <button type="submit" className="w-full bg-red-600 py-4 rounded-xl font-black uppercase text-xs text-white shadow-lg shadow-red-900/40 active:scale-95 transition-all">
                {t.enterRoom}
              </button>
              <button type="button" onClick={() => setPasswordPromptRoom(null)} className="w-full text-gray-500 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">
                {t.cancel}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
