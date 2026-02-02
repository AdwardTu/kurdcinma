
import React, { useState, useEffect, useRef } from 'react';
import { ChatRoom, User, Message } from '../types';
import { Language, translations } from '../translations';

interface RoomViewProps {
  room: ChatRoom;
  user: User;
  onBack: () => void;
  lang: Language;
  onUpdateUser: (user: User) => void;
  onUpdateRoom: (room: ChatRoom) => void;
}

interface RoomMember {
  id: string;
  name: string;
  avatar: string;
  isSpeaking: boolean;
  isMutedByMod: boolean;
  isMicEnabled: boolean;
}

const RoomView: React.FC<RoomViewProps> = ({ room, user, onBack, lang, onUpdateUser, onUpdateRoom }) => {
  const t = translations[lang];
  const isOwner = user.id === room.creatorId;
  const isAdmin = room.adminIds.includes(user.id);
  const isMod = isOwner || isAdmin;

  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 'welcome-msg', 
      userId: 'system', 
      userName: 'System', 
      text: lang === 'ar' ? `مرحباً بك في غرفة "${room.title}"` : `Welcome to "${room.title}"`, 
      timestamp: new Date(), 
      isSystem: true 
    }
  ]);
  
  const [inputText, setInputText] = useState('');
  const [isMicEnabled, setIsMicEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedMember, setSelectedMember] = useState<RoomMember | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [invitedFriends, setInvitedFriends] = useState<string[]>([]);
  
  const [members, setMembers] = useState<RoomMember[]>([
    { id: user.id, name: user.name, avatar: user.avatar, isSpeaking: false, isMutedByMod: false, isMicEnabled: false },
    { id: 'm1', name: 'Ahmed', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed', isSpeaking: true, isMutedByMod: false, isMicEnabled: true },
    { id: 'm2', name: 'Sara', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sara', isSpeaking: false, isMutedByMod: false, isMicEnabled: true },
    { id: 'm3', name: 'Zana', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zana', isSpeaking: false, isMutedByMod: false, isMicEnabled: false },
    { id: 'm4', name: 'Omed', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Omed', isSpeaking: false, isMutedByMod: false, isMicEnabled: true },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user.isVip) {
      const arrivalMsg: Message = {
        id: `vip-alert-${Date.now()}`,
        userId: 'system',
        userName: 'System',
        text: t.vipArrival.replace('{name}', user.name),
        timestamp: new Date(),
        isSystem: true
      };
      setMessages(prev => [...prev, arrivalMsg]);
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    let interval: any;
    if (isMicEnabled) {
      interval = setInterval(() => {
        setIsSpeaking(Math.random() > 0.5);
      }, 1000);
    } else {
      setIsSpeaking(false);
    }
    return () => clearInterval(interval);
  }, [isMicEnabled]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      text: inputText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');
  };

  const toggleMuteUser = (memberId: string) => {
    if (!isMod) return;
    setMembers(prev => prev.map(m => 
      m.id === memberId ? { ...m, isMutedByMod: !m.isMutedByMod, isMicEnabled: !m.isMutedByMod ? false : m.isMicEnabled } : m
    ));
    setSelectedMember(null);
  };

  const handleKickUser = (memberId: string) => {
    if (!isOwner) return;
    if (!window.confirm(t.kickConfirm)) return;
    
    setMembers(prev => prev.filter(m => m.id !== memberId));
    setMessages(prev => [...prev, {
      id: `kick-${Date.now()}`,
      userId: 'system',
      userName: 'System',
      text: lang === 'ar' ? `تم طرد مستخدم بواسطة المالك` : `A user was kicked by owner`,
      timestamp: new Date(),
      isSystem: true
    }]);
    setSelectedMember(null);
  };

  const handleInviteFriend = (friendId: string) => {
    if (invitedFriends.includes(friendId)) return;
    setInvitedFriends(prev => [...prev, friendId]);
    // Simulate real-time logic
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] relative overflow-hidden">
      {room.image && (
        <div className="absolute inset-0 z-0 opacity-10">
          <img src={room.image} className="w-full h-full object-cover blur-3xl" alt="" />
        </div>
      )}

      {/* Header */}
      <header className="p-3 border-b border-white/5 flex items-center justify-between glass-effect z-30">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-2 bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors">
            <svg className={`h-4 w-4 ${t.dir === 'rtl' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div className="flex items-center gap-2">
            {room.image && <img src={room.image} className="w-7 h-7 rounded-lg object-cover border border-white/10" alt="" />}
            <div className="min-w-0">
              <h3 className="font-black text-xs truncate max-w-[120px]">{room.title}</h3>
              <p className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">{t.live}</p>
            </div>
          </div>
        </div>
        
        <button 
          onClick={() => setShowInviteModal(true)}
          className="p-2 bg-red-600/10 border border-red-500/20 text-red-500 rounded-xl active:scale-95 transition-all shadow-lg"
          title={t.inviteFriends}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
        </button>
      </header>

      {/* Horizontal Speakers Bar */}
      <div className="p-3 border-b border-white/5 bg-black/40 backdrop-blur-xl z-20 flex gap-4 overflow-x-auto no-scrollbar scroll-smooth">
        {members.map(m => (
          <button 
            key={m.id} 
            onClick={() => setSelectedMember(m)}
            className="flex flex-col items-center gap-1 flex-shrink-0 group relative"
          >
            <div className="relative">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${m.isSpeaking ? 'border-red-600 scale-105 shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'border-white/10 opacity-70 group-hover:opacity-100'}`}>
                <img src={m.avatar} className="w-full h-full object-cover" alt="" />
              </div>
              {m.isSpeaking && (
                <div className="absolute -inset-1 rounded-2xl border-2 border-red-500 animate-ping opacity-30"></div>
              )}
              <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-black flex items-center justify-center ${m.isMicEnabled ? 'bg-green-500' : 'bg-red-500'}`}>
                <svg className="h-1.5 w-1.5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  {m.isMicEnabled ? <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/> : <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.17l5.98 6zm-1.1 4.5l-1.34-1.34C12.36 14.15 12.18 14 12 14c-1.66 0-3-1.34-3-3h-2c0 2.42 1.72 4.44 4 4.89V19h2v-3.03c.18-.04.35-.11.5-.18z"/>}
                </svg>
              </div>
            </div>
            <span className={`text-[8px] font-black uppercase truncate max-w-[48px] ${m.isSpeaking ? 'text-red-500' : 'text-gray-500'}`}>{m.name}</span>
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-hidden relative z-10">
        <div ref={scrollRef} className="h-full overflow-y-auto p-4 space-y-4 no-scrollbar">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.isSystem ? 'justify-center' : (msg.userId === user.id ? 'justify-end' : 'justify-start')} animate-in slide-in-from-bottom-2`}>
              {msg.isSystem ? (
                <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-500 text-[8px] font-black uppercase">
                  {msg.text}
                </div>
              ) : (
                <div className={`max-w-[85%] p-3 rounded-2xl shadow-xl ${msg.userId === user.id ? 'bg-red-600 text-white rounded-br-none' : 'bg-white/5 text-gray-200 rounded-bl-none border border-white/5'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[8px] font-black uppercase ${msg.userId === user.id ? 'text-white/70' : 'text-red-500'}`}>
                      {msg.userName} {msg.userId === room.creatorId ? `• ${t.roomOwner}` : (room.adminIds.includes(msg.userId) ? `• ${t.admin}` : '')}
                    </span>
                    <span className="text-[7px] opacity-40 font-bold">{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-xs font-medium leading-relaxed whitespace-pre-line">{msg.text}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Member Control Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedMember(null)}></div>
          <div className="relative glass-effect w-full max-w-sm p-6 rounded-t-[2.5rem] sm:rounded-[2.5rem] animate-in slide-in-from-bottom-10 duration-300 border-t sm:border border-white/10">
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-[2rem] overflow-hidden border-2 border-red-600 mb-4">
                <img src={selectedMember.avatar} className="w-full h-full object-cover" alt="" />
              </div>
              <h4 className="text-xl font-black">{selectedMember.name}</h4>
              <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{selectedMember.id === room.creatorId ? t.roomOwner : t.members}</p>
            </div>

            <div className="space-y-3">
              {isMod && selectedMember.id !== user.id && (
                <button 
                  onClick={() => toggleMuteUser(selectedMember.id)}
                  className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center gap-3 font-black uppercase text-[10px] tracking-widest hover:bg-white/10 transition-all"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                  {selectedMember.isMutedByMod ? t.unmute : t.mute}
                </button>
              )}
              {isOwner && selectedMember.id !== user.id && (
                <button 
                  onClick={() => handleKickUser(selectedMember.id)}
                  className="w-full py-4 rounded-2xl bg-red-600/10 border border-red-600/20 text-red-500 flex items-center justify-center gap-3 font-black uppercase text-[10px] tracking-widest hover:bg-red-600 hover:text-white transition-all"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                  {t.kick}
                </button>
              )}
              <button 
                onClick={() => setSelectedMember(null)}
                className="w-full py-4 rounded-2xl bg-white/5 text-gray-500 font-black uppercase text-[10px] tracking-widest"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite Friends Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setShowInviteModal(false)}></div>
          <div className="relative glass-effect w-full max-w-md p-6 sm:p-8 rounded-[2.5rem] animate-in zoom-in duration-300 border border-white/10 shadow-2xl flex flex-col max-h-[80vh]">
            <div className="text-center mb-6">
               <h3 className="text-2xl font-black uppercase tracking-tight">{t.inviteFriends}</h3>
               <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">{lang === 'ar' ? 'ادعُ أصدقاءك للانضمام للغرفة' : 'Invite your friends to join the room'}</p>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 px-2">
               {(user.friendIds || []).length > 0 ? (
                 (user.friendIds || []).map((fid) => {
                   const isInvited = invitedFriends.includes(fid);
                   return (
                     <div key={fid} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 transition-all group">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-red-950 flex items-center justify-center text-white font-black text-xs border border-white/10">
                             {fid.split('-')[1]?.charAt(0) || 'U'}
                           </div>
                           <div className="min-w-0">
                              <p className="text-xs font-black truncate max-w-[120px]">{fid}</p>
                              <span className="text-[8px] font-black text-green-500 uppercase tracking-widest">{t.online}</span>
                           </div>
                        </div>
                        <button 
                          onClick={() => handleInviteFriend(fid)}
                          disabled={isInvited}
                          className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${isInvited ? 'bg-green-600/10 text-green-500 border border-green-500/20' : 'bg-red-600 text-white hover:bg-red-700 shadow-lg active:scale-95'}`}
                        >
                           {isInvited ? t.invited : t.sendInvite}
                        </button>
                     </div>
                   )
                 })
               ) : (
                 <div className="text-center py-10 opacity-30 flex flex-col items-center">
                    <svg className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    <p className="text-[10px] font-black uppercase tracking-widest">{lang === 'ar' ? 'لا يوجد أصدقاء للدعوة' : 'No friends found'}</p>
                 </div>
               )}
            </div>

            <button 
              onClick={() => setShowInviteModal(false)}
              className="w-full mt-6 py-4 bg-white/5 rounded-2xl font-black uppercase text-[10px] tracking-widest text-gray-500 hover:text-white transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {/* Footer / Input Area */}
      <footer className="p-3 glass-effect border-t border-white/5 bg-black/60 backdrop-blur-xl z-20">
        <div className="max-w-4xl mx-auto flex gap-2 items-center">
          <button 
            onClick={() => setIsMicEnabled(!isMicEnabled)}
            className={`p-4 rounded-2xl flex items-center justify-center transition-all active:scale-90 ${isMicEnabled ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]' : 'bg-white/5 text-gray-500 border border-white/10'}`}
          >
            {isMicEnabled ? (
               <svg className={`h-6 w-6 ${isSpeaking ? 'animate-pulse' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4" />
               </svg>
            ) : (
               <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.17l5.98 6zm-1.1 4.5l-1.34-1.34C12.36 14.15 12.18 14 12 14c-1.66 0-3-1.34-3-3h-2c0 2.42 1.72 4.44 4 4.89V19h2v-3.03c.18-.04.35-.11.5-.18z" />
               </svg>
            )}
          </button>

          <form onSubmit={handleSend} className="flex-1 flex gap-2">
            <input 
              type="text" 
              placeholder={t.msgPlaceholder} 
              className="flex-1 bg-white/5 border border-white/10 rounded-2xl py-4 px-5 outline-none focus:border-red-600 text-[11px] sm:text-sm font-bold shadow-inner"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
            />
            <button type="submit" className="bg-red-600 text-white p-4 rounded-2xl active:scale-90 transition-all shadow-lg shadow-red-900/40">
              <svg className={`h-6 w-6 ${t.dir === 'rtl' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
};

export default RoomView;
