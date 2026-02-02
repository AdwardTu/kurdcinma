
import React, { useState, useEffect } from 'react';

interface GoogleAdProps {
  slot: string;
  format?: 'horizontal' | 'vertical' | 'rectangle';
  className?: string;
  label?: string;
}

const GoogleAd: React.FC<GoogleAdProps> = ({ slot, format = 'horizontal', className = '', label = 'Advertisement' }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const getFormatClasses = () => {
    switch (format) {
      case 'horizontal': return 'w-full h-24 md:h-32';
      case 'vertical': return 'w-full h-[600px]';
      case 'rectangle': return 'w-full aspect-square md:aspect-video';
      default: return 'w-full h-32';
    }
  };

  const getAdContent = () => {
    switch (slot) {
      case 'home-top':
        return {
          title: 'Premium Streaming Accounts',
          desc: 'Get Netflix, Disney+, and OSN+ at 70% discount. Limited time offer!',
          img: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=400&auto=format&fit=crop',
          cta: 'Shop Now'
        };
      case 'sidebar':
        return {
          title: 'Upcoming Blockbusters',
          desc: 'Check the schedule for the biggest movies coming this summer.',
          img: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=400&auto=format&fit=crop',
          cta: 'View List'
        };
      default:
        return {
          title: 'Upgrade to VIP Member',
          desc: 'Remove all ads and get exclusive badges in every room.',
          img: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=400&auto=format&fit=crop',
          cta: 'Upgrade Now'
        };
    }
  };

  const content = getAdContent();

  return (
    <div 
      className={`relative overflow-hidden rounded-xl border border-white/10 glass-effect group ${getFormatClasses()} ${className}`}
      aria-label={label}
    >
      {/* Ad Tag */}
      <div className="absolute top-0 right-0 bg-white/10 text-gray-500 text-[9px] font-bold px-1.5 py-0.5 rounded-bl-md z-20 backdrop-blur-md uppercase tracking-tighter">
        {label}
      </div>

      {!isLoaded ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 animate-pulse-slow">
           <div className="w-10 h-10 bg-white/10 rounded-full"></div>
           <div className="w-24 h-2 bg-white/10 rounded"></div>
        </div>
      ) : (
        <div className="absolute inset-0 flex animate-in fade-in duration-700">
          <div className="absolute inset-0">
             <img src={content.img} alt="" className="w-full h-full object-cover opacity-20 grayscale group-hover:grayscale-0 transition-all duration-700" />
             <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
          </div>
          
          <div className="relative z-10 p-4 flex flex-col justify-center h-full w-full">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex-shrink-0 bg-red-600/20 border border-red-600/30 rounded-lg flex items-center justify-center text-xl">
                  🎬
                </div>
                <div className="flex-1 min-w-0">
                   <h4 className="font-bold text-white text-sm md:text-base truncate">{content.title}</h4>
                   <p className="text-xs text-gray-400 line-clamp-1">{content.desc}</p>
                </div>
                <button className="bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all shadow-lg shadow-red-900/40">
                  {content.cta}
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Google "i" info icon simulation */}
      <div className="absolute bottom-1 right-1 opacity-20 hover:opacity-100 transition-opacity">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
      </div>
    </div>
  );
};

export default GoogleAd;
