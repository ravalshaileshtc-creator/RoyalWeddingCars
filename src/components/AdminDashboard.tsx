import { useState } from 'react';
import { type DBState, updateBookingStatus } from '../services/db';

interface AdminDashboardProps {
  dbState: DBState;
  lang: 'EN' | 'GUJ' | 'HIN';
}

// Complete translation mapping for all database catalogs
const TRANS_DICT: Record<string, { GUJ: string; HIN: string }> = {
  // Car Names
  "Rolls-Royce Phantom VIII": { GUJ: "રોલ્સ-રોયસ ફેન્ટમ VIII", HIN: "रोल्स-रॉयस फैंटम VIII" },
  "Mercedes-Maybach S-Class": { GUJ: "મર્સિડીઝ-માયબેક એસ-ક્લાસ", HIN: "मर्सिडीज-मायबाक एस-क्लास" },
  "Vintage Bentley Mark VI (1952)": { GUJ: "વિન્ટેજ બેન્ટલી માર્ક VI (૧૯૫૨)", HIN: "विंटेज बेंटले मार्क VI (1952)" },
  "BMW 7 Series LCI": { GUJ: "બીએમડબલ્યુ ૭ સીરીઝ એલસીઆઈ", HIN: "बीएमडब्ल्यू 7 सीरीज एलसीआई" },
  "Audi A8 L Horch Edition": { GUJ: "ઓડી એ૮ એલ હોર્ચ એડિશન", HIN: "ऑडी ए8 एल हॉर्च एडिशन" },
  "Jaguar XF Luxury Sport": { GUJ: "જેગુઆર એક્સએફ લક્ઝરી સ્પોર્ટ", HIN: "जगुआर एक्सएफ लक्जरी स्पोर्ट" },
  "Range Rover Autobiography LWB": { GUJ: "રેન્જ રોવર ઓટોબાયોગ્રાફી એલડબલ્યુબી", HIN: "रेंज रोवर ऑटोबायोग्राफी एलडब्ल्यूबी" },
  "Toyota Fortuner Legender": { GUJ: "ટોયોટા ફોર્ચ્યુનર લેજેન્ડર", HIN: "टोयोटा फॉर्च्यूनर लेजेंडर" },
  "Mahindra Thar Convertible 4x4": { GUJ: "મહિન્દ્રા થાર કન્વર્ટિબલ ૪x૪", HIN: "महिंद्रा थार कन्वर्टिबल 4x4" },
  "Vintage Ford Model A Roadster (1930)": { GUJ: "વિન્ટેજ ફોર્ડ મોડલ એ રોડસ્ટર (૧૯૩૦)", HIN: "विंटेज फोर्ड मॉडल ए रोडस्टर (1930)" },

  // Districts
  "Ahmedabad": { GUJ: "અમદાવાદ", HIN: "अहमदाबाद" },
  "Surat": { GUJ: "સુરત", HIN: "सूरत" },
  "Rajkot": { GUJ: "રાજકોટ", HIN: "राजकोट" },
  "Vadodara": { GUJ: "વડોદરા", HIN: "वडोदरा" },
  "Gandhinagar": { GUJ: "ગાંધીનગર", HIN: "गांधीनगर" },
  "Kutch": { GUJ: "કચ્છ", HIN: "कच्छ" },
  "Bhavnagar": { GUJ: "ભાવનગર", HIN: "भावनगर" },
  "Anand": { GUJ: "આણંદ", HIN: "आनंद" }
};

const translateText = (text: string, currentLang: 'EN' | 'GUJ' | 'HIN') => {
  if (currentLang === 'EN' || !text) return text;
  const cleanKey = text.replace(/ \(3D Custom Paint\)/g, '').replace(/ \(Custom Lacquer Paint\)/g, '').trim();
  const match = TRANS_DICT[cleanKey];
  if (match && match[currentLang]) {
    return match[currentLang];
  }
  return text;
};

export default function AdminDashboard({ dbState, lang }: AdminDashboardProps) {
  const [selectedReceiptUrl, setSelectedReceiptUrl] = useState<string | null>(null);

  const totalVolume = dbState.bookings
    .filter(b => b.status === 'PAID' || b.status === 'COMPLETED')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const pendingCount = dbState.bookings.filter(b => b.status === 'PENDING_APPROVAL').length;
  const activeBookingsCount = dbState.bookings.filter(b => b.status === 'PAID').length;
  const totalFleetSize = dbState.cars.length;

  const handleApprove = async (bookingId: string) => {
    try {
      await updateBookingStatus(bookingId, 'PAID');
    } catch (err) {
      console.error(err);
      alert('Could not approve reservation.');
    }
  };

  const handleReject = async (bookingId: string) => {
    try {
      await updateBookingStatus(bookingId, 'REJECTED');
    } catch (err) {
      console.error(err);
      alert('Could not reject reservation.');
    }
  };

  const translateLocation = (locStr: string, currentLang: 'EN' | 'GUJ' | 'HIN') => {
    if (currentLang === 'EN') return locStr;
    const parts = locStr.split(',');
    if (parts.length > 1) {
      const addr = parts[0];
      const dist = parts[1].trim();
      return `${addr}, ${translateText(dist, currentLang)}`;
    }
    return locStr;
  };

  const t = {
    EN: {
      title: 'Admin Command Center',
      sub: 'Monitor network fleet, verify bank transaction receipts, and settle escrow payouts',
      revenue: 'Gross Booking Volume',
      pending: 'Pending Verification',
      active: 'Paid Reservations',
      fleet: 'Total Fleet Capacity',
      approvalsTitle: 'Pending Payment Approvals',
      actionsCol: 'Verify Actions',
      receiptCol: 'UPI Receipt',
      approveBtn: 'Approve Payment',
      rejectBtn: 'Reject',
      historyTitle: 'Active Network Ledger',
      idCol: 'ID',
      clientCol: 'Groom/Bride',
      carCol: 'Chariot',
      dateCol: 'Wedding Date',
      routeCol: 'Transit Route',
      payoutCol: 'Revenue Settle',
      statusCol: 'Escrow Status'
    },
    GUJ: {
      title: 'એડમિન કમાન્ડ સેન્ટર',
      sub: 'નેટવર્ક વાહનોનું નિરીક્ષણ કરો, બેંક ટ્રાન્ઝેક્શન પાવતી ચકાસો અને ચૂકવણીઓ કરો',
      revenue: 'કુલ બુકિંગ વોલ્યુમ',
      pending: 'બાકી ચકાસણી',
      active: 'ચૂકવેલ બુકિંગ્સ',
      fleet: 'કુલ વાહનોની ક્ષમતા',
      approvalsTitle: 'બાકી પેમેન્ટ ચકાસણીઓ',
      actionsCol: 'ચકાસણી પગલાં',
      receiptCol: 'પાવતી જુઓ',
      approveBtn: 'મંજૂર કરો',
      rejectBtn: 'અસ્વીકાર',
      historyTitle: 'સક્રિય નેટવર્ક ખાતાવહી',
      idCol: 'આઈડી',
      clientCol: 'ગ્રાહક',
      carCol: 'શાહી વાહન',
      dateCol: 'લગ્નની તારીખ',
      routeCol: 'મુસાફરી માર્ગ',
      payoutCol: 'આવક ચૂકવણી',
      statusCol: 'એસ્કો સ્ટેટસ'
    },
    HIN: {
      title: 'एडमिन कमांड सेंटर',
      sub: 'नेटवर्क फ्लीट की निगरानी करें, बैंक रसीद सत्यापित करें और भुगतान तय करें',
      revenue: 'कुल बुकिंग मूल्य',
      pending: 'सत्यापन लंबित',
      active: 'भुगतान किए गए बुकिंग',
      fleet: 'कुल फ्लीट क्षमता',
      approvalsTitle: 'लंबित भुगतान सत्यापन',
      actionsCol: 'सत्यापन विकल्प',
      receiptCol: 'यूपीआई रसीद',
      approveBtn: 'स्वीकार करें',
      rejectBtn: 'अस्वीकार',
      historyTitle: 'सक्रिय नेटवर्क बहीखाता',
      idCol: 'आईडी',
      clientCol: 'ग्राहक विवरण',
      carCol: 'शाही रथ',
      dateCol: 'विवाह तिथि',
      routeCol: 'मार्ग विवरण',
      payoutCol: 'राजस्व निपटान',
      statusCol: 'Escrow स्थिति'
    }
  }[lang];

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 flex flex-col gap-12">
      
      <div>
        <span className="text-[#F59E0B] text-xs font-bold uppercase tracking-widest font-sans">
          Superuser Terminal
        </span>
        <h2 className="text-3xl md:text-5xl font-serif text-slate-100 mt-1">
          {t.title}
        </h2>
        <p className="text-slate-400 text-sm mt-2">
          {t.sub}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B] flex flex-col justify-between h-32">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.revenue}</p>
          <h3 className="text-2xl font-serif font-black text-[#F59E0B] mt-2">
            ₹{totalVolume.toLocaleString()}
          </h3>
          <p className="text-[9px] text-slate-400 font-sans mt-2">Held securely in Escrow</p>
        </div>

        <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B] flex flex-col justify-between h-32">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.pending}</p>
          <h3 className="text-2xl font-serif font-black text-slate-100 mt-2">
            {pendingCount} Requests
          </h3>
          <p className="text-[9px] text-amber-400 font-sans mt-2 flex items-center gap-1 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span> Requires action
          </p>
        </div>

        <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B] flex flex-col justify-between h-32">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.active}</p>
          <h3 className="text-2xl font-serif font-black text-slate-100 mt-2">
            {activeBookingsCount} Rentals
          </h3>
          <p className="text-[9px] text-emerald-400 font-sans mt-2">Guaranteed bookings</p>
        </div>

        <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B] flex flex-col justify-between h-32">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.fleet}</p>
          <h3 className="text-2xl font-serif font-black text-slate-100 mt-2">
            {totalFleetSize} Vehicles
          </h3>
          <p className="text-[9px] text-slate-400 font-sans mt-2">Across 33 Gujarat hubs</p>
        </div>
      </div>

      <div className="glass-card p-6 rounded-3xl border border-[#F59E0B]/15">
        <h4 className="text-lg font-serif font-bold text-[#F59E0B] mb-6">{t.approvalsTitle}</h4>
        
        {dbState.bookings.filter(b => b.status === 'PENDING_APPROVAL').length === 0 ? (
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-slate-600 text-4xl font-light">verified</span>
            <p className="text-xs text-slate-500 mt-2 font-sans">No pending payment approvals. All clean!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-widest text-[9px] pb-3">
                  <th className="pb-3">Client details</th>
                  <th className="pb-3">Vehicle</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">{t.receiptCol}</th>
                  <th className="pb-3 text-right">{t.actionsCol}</th>
                </tr>
              </thead>
              <tbody>
                {dbState.bookings.filter(b => b.status === 'PENDING_APPROVAL').map(book => (
                  <tr key={book.id} className="border-b border-slate-850 hover:bg-slate-900/10">
                    <td className="py-4">
                      <p className="font-semibold text-slate-200">{book.customerName}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{book.customerPhone}</p>
                    </td>
                    <td className="py-4 font-serif font-bold text-[#F59E0B]">{translateText(book.carName, lang)}</td>
                    <td className="py-4 text-slate-400">{book.weddingDate}</td>
                    <td className="py-4">
                      {book.receiptUrl ? (
                        <button 
                          onClick={() => setSelectedReceiptUrl(book.receiptUrl || null)}
                          className="bg-slate-900 border border-slate-800 hover:border-[#F59E0B] text-[#F59E0B] text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                        >
                          <span className="material-symbols-outlined text-xs">receipt_long</span> View Receipt
                        </button>
                      ) : (
                        <span className="text-slate-600 text-[10px] uppercase font-bold">No receipt uploaded</span>
                      )}
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleReject(book.id)}
                          className="border border-rose-900/40 hover:bg-rose-500/10 text-rose-400 px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-wider transition-all"
                        >
                          {t.rejectBtn}
                        </button>
                        <button 
                          onClick={() => handleApprove(book.id)}
                          className="bg-gradient-to-tr from-[#B45309] to-[#F59E0B] hover:brightness-110 text-white px-3.5 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-wider transition-all"
                        >
                          {t.approveBtn}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="glass-card p-6 rounded-3xl border border-[#F59E0B]/15">
        <h4 className="text-lg font-serif font-bold text-slate-100 mb-6">{t.historyTitle}</h4>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-widest text-[9px] pb-3">
                <th className="pb-3">{t.idCol}</th>
                <th className="pb-3">{t.clientCol}</th>
                <th className="pb-3">{t.carCol}</th>
                <th className="pb-3">{t.dateCol}</th>
                <th className="pb-3">{t.routeCol}</th>
                <th className="pb-3">{t.statusCol}</th>
                <th className="pb-3 text-right">{t.payoutCol}</th>
              </tr>
            </thead>
            <tbody>
              {dbState.bookings.map(book => (
                <tr key={book.id} className="border-b border-slate-850 hover:bg-slate-900/10">
                  <td className="py-4 font-mono text-[10px] text-slate-500">{book.id}</td>
                  <td className="py-4">
                    <p className="font-semibold text-slate-300">{book.customerName}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{book.customerPhone}</p>
                  </td>
                  <td className="py-4 font-serif font-bold text-[#F59E0B]">{translateText(book.carName, lang)}</td>
                  <td className="py-4 text-slate-400">{book.weddingDate}</td>
                  <td className="py-4 text-slate-400 truncate max-w-[150px]">
                    <p className="font-semibold text-slate-300">{translateLocation(book.pickupLocation, lang).split(',')[0]}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">➡️ {translateLocation(book.destination, lang).split(',')[0]}</p>
                  </td>
                  <td className="py-4">
                    <span className={`inline-block text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      book.status === 'PAID' 
                        ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' 
                        : book.status === 'APPROVED'
                        ? 'text-sky-400 bg-sky-400/10 border-sky-400/20'
                        : book.status === 'REJECTED'
                        ? 'text-rose-400 bg-rose-400/10 border-rose-400/20'
                        : 'text-amber-400 bg-amber-400/10 border-amber-400/20'
                    }`}>
                      {book.status}
                    </span>
                  </td>
                  <td className="py-4 text-right font-bold text-slate-200">
                    ₹{book.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedReceiptUrl && (
        <div 
          className="fixed inset-0 z-50 bg-[#07080a]/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setSelectedReceiptUrl(null)}
        >
          <div className="w-full max-w-md bg-slate-900 border border-[#F59E0B]/30 rounded-3xl p-6 shadow-2xl relative flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h5 className="font-serif text-[#F59E0B] font-bold">UPI Payment Receipt Slip</h5>
              <button 
                onClick={() => setSelectedReceiptUrl(null)}
                className="text-slate-400 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <img 
              src={selectedReceiptUrl} 
              alt="Payment Slip"
              className="w-full max-h-[60vh] object-contain rounded-xl border border-slate-800"
            />
            <p className="text-[10px] text-center text-slate-500 font-sans">Click anywhere outside to exit review</p>
          </div>
        </div>
      )}
    </div>
  );
}
