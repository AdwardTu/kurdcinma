
import React, { useState } from 'react';
import { AccountProduct } from '../types';
import { OWNER_PHONE, SOCIAL_HANDLE } from '../constants';
import { Language, translations } from '../translations';

const NETFLIX_PRODUCTS: AccountProduct[] = [
  { id: 'vip1', name: 'VIP Membership', price: 0, description: 'No ads, exclusive royal badge, and priority support.', platform: 'vip', duration: 'Lifetime', badge: 'King Status' },
  { id: 'n1', name: 'Netflix Premium (1M)', price: 0, description: '4K Ultra HD, 4 Screens, Private Profile.', platform: 'netflix', duration: '1 Month', badge: 'Bestseller' },
  { id: 'n2', name: 'Netflix Premium (1Y)', price: 0, description: 'Annual plan with full guarantee and support.', platform: 'netflix', duration: '1 Year', badge: 'Value Pack' },
];

// يمكنك تغيير الكلمة السرية "KURD" لأي كلمة أخرى لحماية الأكواد
const SECRET_KEY = "KURD";

interface StoreProps {
  onVipPurchase: (days?: number) => void;
  isVip: boolean;
  lang: Language;
}

const Store: React.FC<StoreProps> = ({ onVipPurchase, isVip, lang }) => {
  const [selectedProduct, setSelectedProduct] = useState<AccountProduct | null>(null);
  const [showRedeem, setShowRedeem] = useState(false);
  const [redeemInput, setRedeemInput] = useState('');
  const t = translations[lang];

  const handleRedeem = () => {
    const code = redeemInput.trim().toUpperCase();
    
    // منطق التحقق من الأكواد
    if (code === `MONTH-${SECRET_KEY}`) {
      onVipPurchase(30); // شهر
      alert(lang === 'ar' ? 'تم تفعيل VIP لمدة شهر! 👑' : 'VIP Activated for 1 Month! 👑');
      setShowRedeem(false);
    } 
    else if (code === `YEAR-${SECRET_KEY}`) {
      onVipPurchase(365); // سنة
      alert(lang === 'ar' ? 'تم تفعيل VIP لمدة سنة! 👑' : 'VIP Activated for 1 Year! 👑');
      setShowRedeem(false);
    }
    else if (code === `LIFE-${SECRET_KEY}`) {
      onVipPurchase(); // مدى الحياة
      alert(t.vipActivated);
      setShowRedeem(false);
    }
    else {
      alert(t.invalidCode);
    }
    setRedeemInput('');
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto" dir={t.dir}>
      <div className="text-center mb-8 sm:mb-12">
        <h2 className="text-2xl sm:text-4xl font-black mb-3 tracking-tight uppercase">
          {t.storeTitle}
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto font-medium text-xs sm:text-sm px-4">
          {lang === 'ar' 
            ? 'متجر حسابات نتفليكس الرسمي. جميع الحسابات أصلية وبضمان كامل. تواصل معنا لمعرفة السعر.' 
            : 'Official Netflix Store. All accounts are premium with full guarantee. Contact us for prices.'}
        </p>
        
        <button 
          onClick={() => setShowRedeem(true)}
          className="mt-6 text-[10px] font-black uppercase text-red-500 hover:text-white transition-colors border-b border-red-500/30 pb-1"
        >
          {t.haveCode}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {NETFLIX_PRODUCTS.map(product => {
          const isVipOption = product.platform === 'vip';
          const alreadyVip = isVipOption && isVip;

          return (
            <div key={product.id} className={`glass-effect rounded-[2rem] overflow-hidden border ${isVipOption ? 'border-yellow-600/40 shadow-xl' : 'border-white/5'} flex flex-col hover:border-red-600/30 transition-all duration-300 group`}>
              <div className={`h-28 sm:h-36 ${isVipOption ? 'bg-gradient-to-br from-yellow-600 to-amber-800' : 'bg-red-600'} flex items-center justify-center relative overflow-hidden`}>
                <div className="absolute inset-0 opacity-10 flex items-center justify-center text-9xl font-black">{isVipOption ? 'V' : 'N'}</div>
                <span className="text-5xl sm:text-7xl z-10 drop-shadow-2xl scale-100 group-hover:scale-110 transition-transform duration-500">
                  {isVipOption ? '👑' : '🔴'}
                </span>
                {product.badge && (
                  <span className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[8px] font-black text-white uppercase border border-white/10 tracking-widest">
                    {product.badge}
                  </span>
                )}
              </div>
              
              <div className="p-6 sm:p-8 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-black uppercase truncate pr-2">{product.name}</h3>
                  <span className={`text-[9px] font-black uppercase text-gray-500`}>{product.duration}</span>
                </div>
                <p className="text-gray-500 text-xs sm:text-sm mb-6 flex-1 font-medium">{product.description}</p>
                
                <div className="mb-4">
                   <p className="text-[10px] font-black uppercase text-red-500 mb-1">
                     {lang === 'ar' ? 'السعر: تواصل معنا' : 'Price: Contact Us'}
                   </p>
                </div>

                <button 
                  onClick={() => setSelectedProduct(product)}
                  disabled={alreadyVip}
                  className={`w-full font-black py-4 rounded-xl transition-all active:scale-95 uppercase tracking-widest text-[10px] sm:text-xs ${
                    alreadyVip 
                      ? 'bg-green-600/10 text-green-500 border border-green-500/20' 
                      : isVipOption 
                        ? 'bg-yellow-600 text-black shadow-lg shadow-yellow-900/20' 
                        : 'bg-red-600 text-white shadow-lg shadow-red-900/20'
                  }`}
                >
                  {alreadyVip ? t.alreadyVip : t.buyNow}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showRedeem && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
           <div className="absolute inset-0" onClick={() => setShowRedeem(false)}></div>
           <div className="relative glass-effect w-full max-w-xs p-8 rounded-[2.5rem] border border-white/10 shadow-2xl animate-in zoom-in duration-300">
              <div className="w-16 h-16 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-yellow-500">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
              </div>
              <h3 className="text-xl font-black mb-2 text-center uppercase tracking-tight">{t.redeem}</h3>
              <p className="text-[10px] text-gray-500 font-bold mb-6 text-center uppercase">{lang === 'ar' ? 'أدخل الكود الزمني (MONTH- / YEAR-)' : 'Enter time code (MONTH- / YEAR-)'}</p>
              
              <div className="space-y-4">
                <input 
                  type="text" 
                  autoFocus
                  placeholder="EX: MONTH-KURD"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-center font-black outline-none focus:border-red-600 uppercase tracking-widest"
                  value={redeemInput}
                  onChange={e => setRedeemInput(e.target.value)}
                />
                <button 
                  onClick={handleRedeem}
                  className="w-full bg-yellow-600 py-4 rounded-xl font-black uppercase text-[10px] text-black shadow-lg shadow-yellow-900/20"
                >
                  {t.redeem}
                </button>
                <button 
                  onClick={() => setShowRedeem(false)}
                  className="w-full bg-white/5 py-4 rounded-xl font-black uppercase text-[10px] text-gray-500"
                >
                  {t.cancel}
                </button>
              </div>
           </div>
        </div>
      )}

      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/95 backdrop-blur-md">
          <div className="absolute inset-0" onClick={() => setSelectedProduct(null)}></div>
          <div className="relative glass-effect w-full max-w-md p-6 sm:p-10 rounded-[2.5rem] border border-white/10 shadow-2xl animate-in zoom-in duration-300">
            <div className="text-center">
              <div className="w-20 h-20 bg-red-600/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              
              <h3 className="text-2xl font-black mb-1 uppercase">{t.paymentTitle}</h3>
              <p className="text-gray-500 text-[10px] font-bold mb-6 uppercase tracking-widest">{t.paymentSub}</p>

              <div className="bg-white/5 p-6 rounded-3xl border border-white/5 text-left mb-6">
                 <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/5">
                    <span className="text-[10px] font-black text-gray-500 uppercase">{selectedProduct.name}</span>
                    <span className="text-[10px] font-black text-red-500 uppercase">{lang === 'ar' ? 'يرجى التواصل' : 'Contact us'}</span>
                 </div>
                 
                 <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500 border border-green-500/10">
                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                      </div>
                      <div>
                        <p className="text-[8px] text-gray-500 font-black uppercase tracking-tighter">{t.contactFIB}</p>
                        <p className="text-sm font-black text-white">{OWNER_PHONE}</p>
                      </div>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <a href={`https://instagram.com/${SOCIAL_HANDLE}`} target="_blank" className="flex items-center justify-center gap-2 bg-gradient-to-tr from-purple-600 to-pink-500 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-pink-900/20">
                  <span>Instagram</span>
                </a>
                <a href={`https://snapchat.com/add/${SOCIAL_HANDLE}`} target="_blank" className="flex items-center justify-center gap-2 bg-yellow-400 py-4 rounded-2xl text-[10px] font-black uppercase text-black tracking-widest shadow-lg shadow-yellow-900/20">
                  <span>Snapchat</span>
                </a>
              </div>

              <a 
                href={`https://wa.me/964${OWNER_PHONE.substring(1)}?text=Hello,%20I%20want%20to%20buy%20${encodeURIComponent(selectedProduct.name)}`}
                target="_blank"
                className="w-full bg-green-600 py-4 rounded-2xl font-black uppercase text-[10px] mb-4 flex items-center justify-center gap-3 active:scale-95 transition-all text-white shadow-lg shadow-green-900/30"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.431 5.63 1.432h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                {t.contactWhatsApp}
              </a>

              <button onClick={() => setSelectedProduct(null)} className="w-full text-gray-500 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">{t.cancel}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Store;
