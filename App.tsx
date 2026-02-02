
import React, { useState, useEffect } from 'react';
import { User, ChatRoom } from './types';
import { Language, translations } from './translations';
import Login from './components/Auth';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Store from './components/Store';
import RoomView from './components/RoomView';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'home' | 'store' | 'room'>('home');
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [lang, setLang] = useState<Language>('ar');
  const [rooms, setRooms] = useState<ChatRoom[]>([]);

  const t = translations[lang];

  useEffect(() => {
    const savedUser = localStorage.getItem('cine_user');
    if (savedUser) setUser(JSON.parse(savedUser));

    const savedLang = localStorage.getItem('cine_lang') as Language;
    if (savedLang) setLang(savedLang);

    const savedRooms = localStorage.getItem('cine_rooms');
    if (savedRooms) {
      setRooms(JSON.parse(savedRooms).map((r: any) => ({ ...r, lastActivity: new Date(r.lastActivity) })));
    }
  }, []);

  const handleUpdateRooms = (updatedRooms: ChatRoom[]) => {
    setRooms(updatedRooms);
    localStorage.setItem('cine_rooms', JSON.stringify(updatedRooms));
  };

  const handleUpdateRoom = (updatedRoom: ChatRoom) => {
    const updatedRooms = rooms.map(r => r.id === updatedRoom.id ? updatedRoom : r);
    handleUpdateRooms(updatedRooms);
    setActiveRoom(updatedRoom);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('cine_user', JSON.stringify(updatedUser));
  };

  if (!user) {
    return <Login onLogin={handleUpdateUser} lang={lang} setLang={setLang} />;
  }

  return (
    <div className={`h-screen bg-[#0a0a0a] text-white flex flex-col overflow-hidden ${t.dir === 'rtl' ? 'rtl' : 'ltr'}`} dir={t.dir}>
      <Navbar 
        user={user} 
        onNavigate={setView} 
        onLogout={() => { setUser(null); localStorage.removeItem('cine_user'); }} 
        onUpdateUser={handleUpdateUser}
        currentView={view}
        lang={lang}
        setLang={setLang}
        onDeleteAccount={() => { setUser(null); localStorage.clear(); }}
      />
      
      <main className="flex-1 overflow-y-auto no-scrollbar relative pb-20 sm:pb-0">
        <div className="max-w-7xl mx-auto w-full px-4 py-6">
           {view === 'home' && (
              <Dashboard 
                onRoomSelect={(room) => { setActiveRoom(room); setView('room'); }} 
                user={user} 
                lang={lang} 
                rooms={rooms} 
                onUpdateRooms={handleUpdateRooms} 
              />
            )}
            
            {view === 'store' && (
              <Store onVipPurchase={() => handleUpdateUser({...user, isVip: true})} isVip={user.isVip} lang={lang} />
            )}
            
            {view === 'room' && activeRoom && (
              <RoomView 
                room={activeRoom} 
                user={user} 
                onBack={() => setView('home')}
                lang={lang}
                onUpdateUser={handleUpdateUser}
                onUpdateRoom={handleUpdateRoom}
              />
            )}
        </div>
      </main>

      {/* Mobile Nav */}
      {view !== 'room' && (
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-2xl border-t border-white/5 z-50 flex items-center justify-around sm:hidden">
          <button onClick={() => setView('home')} className={`flex flex-col items-center gap-1 ${view === 'home' ? 'text-red-600' : 'text-gray-500'}`}>
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
            <span className="text-[10px] font-bold uppercase">{t.navHome}</span>
          </button>
          <button onClick={() => setView('store')} className={`flex flex-col items-center gap-1 ${view === 'store' ? 'text-red-600' : 'text-gray-500'}`}>
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20 7h-4V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2z"/></svg>
            <span className="text-[10px] font-bold uppercase">{t.navStore}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
