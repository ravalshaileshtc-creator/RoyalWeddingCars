import { useState, useEffect } from 'react';
import { initSync, getDBState, type DBState } from './services/db';
import CustomerDashboard from './components/CustomerDashboard';
import KDS from './components/KDS'; // Owner Portal
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [dbState, setDbState] = useState<DBState | null>(null);
  const [currentLang, setCurrentLang] = useState<'EN' | 'GUJ' | 'HIN'>('EN');
  const [activeTab, setActiveTab] = useState<'home' | 'booking' | 'profile' | 'owner' | 'admin'>('home');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: '👑 Pranam! Welcome to Royal Wedding Cars Gujarat. I am your Royal Concierge. How may I assist you in finding the perfect chariot for your wedding celebrations? ✨' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // Sync with SSE on mount
  useEffect(() => {
    initSync((state) => {
      setDbState({ ...state });
    });
    // Set initial state
    setDbState({ ...getDBState() });

    // Handle initial route path if any
    const path = window.location.pathname;
    if (path === '/owner') {
      setActiveTab('owner');
    } else if (path === '/admin') {
      setActiveTab('admin');
    }
  }, []);

  const navigateTo = (tab: 'home' | 'booking' | 'profile' | 'owner' | 'admin') => {
    setActiveTab(tab);
    let newPath = '/';
    if (tab === 'owner') newPath = '/owner';
    else if (tab === 'admin') newPath = '/admin';
    
    window.history.pushState({}, '', `${window.location.origin}${newPath}`);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: chatHistory
        })
      });
      const data = await response.json();
      if (data.reply) {
        setChatHistory(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        setChatHistory(prev => [...prev, { role: 'assistant', content: 'My apologies, but my connection momentarily wavered. How else may I assist you?' }]);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setChatHistory(prev => [...prev, { role: 'assistant', content: 'I apologize, my communication link is experiencing difficulties. Please try again, or consult our booking coordinator.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Translations object
  const translations = {
    EN: {
      brand: 'ROYAL GUJARAT',
      slogan: 'The Pinnacle of Celebrations',
      home: 'Showroom',
      booking: 'Booking',
      profile: 'Profile',
      owner: 'Owner Portal',
      admin: 'Admin Panel',
      backToCustomer: 'Customer View',
      chatHeader: 'Royal Concierge',
      chatPlaceholder: 'Ask about luxury cars, prices, availability...',
      callSupport: 'Support Hotline: +91 79 4001 9800',
      footerStaff: 'Staff Console',
      footerOwner: 'Partner Portal',
      footerCopy: '© 2026 Royal Wedding Cars Gujarat. All Rights Reserved. Escrow Secured.',
    },
    GUJ: {
      brand: 'રોયલ ગુજરાત',
      slogan: 'ઉત્સવોનું શિખર',
      home: 'શોરૂમ',
      booking: 'બુકિંગ',
      profile: 'પ્રોફાઇલ',
      owner: 'ઓનર પોર્ટલ',
      admin: 'એડમિન પેનલ',
      backToCustomer: 'ગ્રાહક શોરૂમ',
      chatHeader: 'રોયલ દ્વારપાળ',
      chatPlaceholder: 'લક્ઝરી કાર, કિંમતો, ઉપલબ્ધતા વિશે પૂછો...',
      callSupport: 'સપોર્ટ હોટલાઇન: +91 79 4001 9800',
      footerStaff: 'સ્ટાફ લોગિન',
      footerOwner: 'વાહન ભાગીદાર',
      footerCopy: '© ૨૦૨૬ રોયલ વેડિંગ કાર્સ ગુજરાત. સર્વાધિકાર સુરક્ષિત. એસ્ક્રો પ્રમાણિત.',
    },
    HIN: {
      brand: 'रॉयल गुजरात',
      slogan: 'उत्सवों का शिखर',
      home: 'शोरूम',
      booking: 'बुकिंग',
      profile: 'प्रोफाइल',
      owner: 'ओनर पोर्टल',
      admin: 'एडमिन पैनल',
      backToCustomer: 'ग्राहक शोरूम',
      chatHeader: 'रॉयल दरबान',
      chatPlaceholder: 'लक्जरी कारों, कीमतों, उपलब्धता के बारे में पूछें...',
      callSupport: 'सपोर्ट हेल्पलाइन: +91 79 4001 9800',
      footerStaff: 'स्टाफ लॉगिन',
      footerOwner: 'वाहन भागीदार',
      footerCopy: '© 2026 रॉयल वेडिंग कार्स गुजरात. सर्वाधिकार सुरक्षित. एस्क्रो प्रमाणित.',
    }
  };

  const t = translations[currentLang];

  if (!dbState) {
    return (
      <div className="min-h-screen bg-[#07080a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-[#F59E0B] animate-spin"></div>
          <p className="text-[#F59E0B] font-serif tracking-widest text-sm uppercase animate-pulse">Entering Royal Palace...</p>
        </div>
      </div>
    );
  }

  const isStaffMode = activeTab === 'owner' || activeTab === 'admin';

  return (
    <div className="min-h-screen bg-[#07080a] text-slate-200 flex flex-col font-sans select-none overflow-x-hidden relative">
      
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-b from-[#F59E0B]/5 to-transparent rounded-full filter blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-10 left-0 w-[400px] h-[400px] bg-gradient-to-t from-[#B45309]/5 to-transparent rounded-full filter blur-[120px] pointer-events-none z-0"></div>

      {/* Top Application Bar */}
      <header className="fixed top-0 w-full h-20 z-50 bg-[#07080a]/90 backdrop-blur-xl border-b border-[#F59E0B]/10 flex justify-between items-center px-6 md:px-12">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigateTo('home')}>
          <span className="material-symbols-outlined text-[#F59E0B] text-3xl font-extralight animate-pulse">
            star
          </span>
          <div className="flex flex-col">
            <h1 className="font-display text-xl md:text-2xl font-black tracking-widest text-[#F59E0B] leading-none uppercase">
              {t.brand}
            </h1>
            <span className="text-[9px] uppercase tracking-[0.25em] text-slate-400 font-sans mt-0.5">
              {t.slogan}
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 z-10">
          {isStaffMode ? (
            <>
              <button 
                onClick={() => navigateTo('home')} 
                className="bg-slate-900 border border-[#F59E0B]/20 hover:border-[#F59E0B] text-[#F59E0B] font-sans font-bold text-xs uppercase tracking-widest px-4 py-2 rounded-full transition-all flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-xs">arrow_back</span> {t.backToCustomer}
              </button>
              <span className="text-slate-700">|</span>
              <span className="text-slate-300 font-serif text-sm tracking-wider font-bold capitalize">
                {activeTab === 'owner' ? t.owner : t.admin}
              </span>
            </>
          ) : (
            <>
              <button 
                onClick={() => navigateTo('home')} 
                className={`font-sans font-bold text-xs uppercase tracking-widest transition-all ${activeTab === 'home' ? 'text-[#F59E0B]' : 'text-slate-400 hover:text-[#F59E0B]'}`}
              >
                {t.home}
              </button>
              <button 
                onClick={() => navigateTo('booking')} 
                className={`font-sans font-bold text-xs uppercase tracking-widest transition-all ${activeTab === 'booking' ? 'text-[#F59E0B]' : 'text-slate-400 hover:text-[#F59E0B]'}`}
              >
                {t.booking}
              </button>
            </>
          )}
        </nav>

        {/* Language Selector */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:block text-right">
            <p className="text-[10px] text-slate-400 tracking-wider font-sans">{t.callSupport}</p>
          </div>
          <div className="relative">
            <select 
              value={currentLang} 
              onChange={(e) => setCurrentLang(e.target.value as 'EN' | 'GUJ' | 'HIN')}
              className="bg-slate-900 border border-[#F59E0B]/20 text-[#F59E0B] font-bold text-xs px-3.5 py-1.5 rounded-full cursor-pointer focus:outline-none focus:border-[#F59E0B] transition-all"
            >
              <option value="EN">EN</option>
              <option value="GUJ">ગુજરાતી</option>
              <option value="HIN">हिंदी</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pt-20 pb-20 md:pb-0 z-10">
        {activeTab === 'home' && (
          <CustomerDashboard 
            dbState={dbState} 
            lang={currentLang} 
            onOpenBooking={() => navigateTo('booking')} 
          />
        )}
        {activeTab === 'booking' && (
          <CustomerDashboard 
            dbState={dbState} 
            lang={currentLang} 
            initialOpenWizard={true}
            onOpenBooking={() => {}} 
          />
        )}
        {activeTab === 'profile' && (
          <div className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center max-w-lg mx-auto">
            <div className="w-20 h-20 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B] mb-6">
              <span className="material-symbols-outlined text-4xl">account_circle</span>
            </div>
            <h2 className="text-3xl font-serif text-[#F59E0B] mb-2">Guest Profile</h2>
            <p className="text-slate-400 text-sm mb-6">Verify and track your active reservations, digital receipts, and VIP status privileges.</p>
            <div className="glass-card p-6 w-full rounded-2xl text-left border-l-4 border-l-[#F59E0B]">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-sans">Active Phone</p>
              <p className="text-lg font-bold mt-1 text-slate-100">+91 99999 99999</p>
              
              <div className="h-[1px] bg-slate-800 my-4"></div>
              
              <p className="text-xs text-slate-500 uppercase tracking-widest font-sans">Privilege Tier</p>
              <p className="text-md font-bold mt-1 text-[#F59E0B] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">stars</span> Royal Maharaja Platinum
              </p>
            </div>
          </div>
        )}
        {activeTab === 'owner' && (
          <KDS dbState={dbState} lang={currentLang} />
        )}
        {activeTab === 'admin' && (
          <AdminDashboard dbState={dbState} lang={currentLang} />
        )}
      </main>

      {/* Subtle Corporate Footer for Admin/Owner routing link */}
      {!isStaffMode && (
        <footer className="w-full bg-[#050608]/90 border-t border-slate-900 py-12 px-6 text-center z-10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-slate-500">
            <p className="font-sans">{t.footerCopy}</p>
            <div className="flex gap-6 font-bold tracking-wider uppercase">
              <button 
                onClick={() => navigateTo('owner')}
                className="hover:text-[#F59E0B] transition-colors"
              >
                💼 {t.footerOwner}
              </button>
              <button 
                onClick={() => navigateTo('admin')}
                className="hover:text-[#F59E0B] transition-colors"
              >
                🛡️ {t.footerStaff}
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Floating AI Chat Bot Drawer */}
      <div className={`fixed bottom-24 right-6 z-50 flex flex-col items-end transition-all ${chatOpen ? 'w-80 sm:w-96' : 'w-14'}`}>
        {chatOpen ? (
          <div className="w-full h-[450px] glass-card rounded-3xl overflow-hidden flex flex-col border border-[#F59E0B]/30 shadow-2xl relative">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#F59E0B]/2 to-transparent pointer-events-none"></div>
            
            {/* Header */}
            <div className="bg-slate-950/80 px-4 py-3 flex justify-between items-center border-b border-[#F59E0B]/20">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
                  <span className="material-symbols-outlined text-sm animate-spin">cyclone</span>
                </div>
                <div>
                  <h3 className="font-serif text-[#F59E0B] text-sm font-bold tracking-wider">{t.chatHeader}</h3>
                  <p className="text-[8px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span> Live AI Concierge
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setChatOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5 bg-slate-950/20">
              {chatHistory.map((chat, idx) => (
                <div 
                  key={idx}
                  className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                    chat.role === 'user' 
                      ? 'bg-gradient-to-tr from-[#B45309] to-[#F59E0B] text-white rounded-tr-none'
                      : 'bg-slate-900 border border-[#F59E0B]/10 text-slate-200 rounded-tl-none font-serif'
                  }`}>
                    {chat.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-900 border border-[#F59E0B]/10 text-slate-400 rounded-2xl rounded-tl-none px-4 py-2.5 text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-3 bg-slate-950/80 border-t border-[#F59E0B]/15 flex items-center gap-2">
              <input 
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={t.chatPlaceholder}
                className="flex-1 bg-slate-900/60 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
              />
              <button 
                type="submit"
                disabled={chatLoading}
                className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#B45309] to-[#F59E0B] flex items-center justify-center text-white hover:brightness-110 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-sm">send</span>
              </button>
            </form>
          </div>
        ) : (
          <button 
            onClick={() => setChatOpen(true)}
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#B45309] to-[#F59E0B] text-white flex items-center justify-center shadow-xl hover:brightness-110 active:scale-95 transition-all border border-[#F59E0B]/30 hover:rotate-12 duration-300"
          >
            <span className="material-symbols-outlined text-2xl font-light">chat</span>
          </button>
        )}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 w-full h-20 z-50 bg-[#07080a]/95 backdrop-blur-xl border-t border-[#F59E0B]/10 flex justify-around items-center px-2 md:hidden">
        {isStaffMode ? (
          <button 
            onClick={() => navigateTo('home')} 
            className="flex flex-col items-center gap-1 py-1.5 transition-all active:scale-90 text-[#F59E0B] font-bold"
          >
            <span className="material-symbols-outlined text-2xl">arrow_back</span>
            <span className="text-[10px] font-sans uppercase tracking-wider">{t.backToCustomer}</span>
          </button>
        ) : (
          <>
            <button 
              onClick={() => navigateTo('home')} 
              className={`flex flex-col items-center gap-1 py-1.5 transition-all active:scale-90 ${activeTab === 'home' ? 'text-[#F59E0B]' : 'text-slate-500'}`}
            >
              <span className="material-symbols-outlined text-2xl font-light">directions_car</span>
              <span className="text-[10px] font-sans uppercase font-bold tracking-wider">{t.home}</span>
            </button>

            <button 
              onClick={() => navigateTo('booking')} 
              className={`flex flex-col items-center gap-1 py-1.5 transition-all active:scale-90 ${activeTab === 'booking' ? 'text-[#F59E0B]' : 'text-slate-500'}`}
            >
              <span className="material-symbols-outlined text-2xl font-light">calendar_month</span>
              <span className="text-[10px] font-sans uppercase font-bold tracking-wider">{t.booking}</span>
            </button>

            <button 
              onClick={() => navigateTo('profile')} 
              className={`flex flex-col items-center gap-1 py-1.5 transition-all active:scale-90 ${activeTab === 'profile' ? 'text-[#F59E0B]' : 'text-slate-500'}`}
            >
              <span className="material-symbols-outlined text-2xl font-light">person</span>
              <span className="text-[10px] font-sans uppercase font-bold tracking-wider">{t.profile}</span>
            </button>
          </>
        )}
      </nav>
    </div>
  );
}
