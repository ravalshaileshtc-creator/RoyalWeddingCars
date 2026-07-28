import { useEffect, useRef, useState } from 'react';
import { type DBState, registerOwnerCar } from '../services/db';

interface KDSProps {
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

  // Types / Segments
  "Rolls-Royce": { GUJ: "રોલ્સ-રોયસ", HIN: "रोल्स-रॉयस" },
  "Mercedes Maybach": { GUJ: "મર્સિડીઝ માયબેક", HIN: "मर्सिडीज मायबाक" },
  "Vintage": { GUJ: "વિન્ટેજ ક્લાસિક", HIN: "विंटेज क्लासिक" },
  "BMW 7 Series": { GUJ: "બીએમડબલ્યુ ૭ સીરીઝ", HIN: "बीएमडब्ल्यू 7 सीरीज" },
  "Audi A8": { GUJ: "ઓડી એ૮", HIN: "ऑडी ए8" },
  "Jaguar": { GUJ: "જેગુઆર", HIN: "जगुआर" },
  "Range Rover": { GUJ: "રેન્જ રોવર", HIN: "रेंज रोवर" },
  "Toyota Fortuner": { GUJ: "ટોયોટા ફોર્ચ્યુનર", HIN: "टोयोटा फॉर्च्यूनर" },
  "Mahindra Thar": { GUJ: "મહિન્દ્રા થાર", HIN: "महिंद्रा थार" },
  "Vintage Open Cars": { GUJ: "વિન્ટેજ ઓપન કાર", HIN: "विंटेज ओपन कार" },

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
    let result = match[currentLang];
    if (text.includes('(3D Custom Paint)')) {
      result += currentLang === 'GUJ' ? ' (૩ડી કસ્ટમ પેન્ટ)' : ' (3D कस्टम पेंट)';
    } else if (text.includes('(Custom Lacquer Paint)')) {
      result += currentLang === 'GUJ' ? ' (કસ્ટમ લેકર પેન્ટ)' : ' (कस्टम लैकर पेंट)';
    }
    return result;
  }
  return text;
};

export default function KDS({ dbState, lang }: KDSProps) {
  const [activeOwnerId] = useState('owner-vip-transit'); // Simulating Gujarat Royal Transports owner
  const ownerCars = dbState.cars.filter(c => c.ownerId === activeOwnerId);
  const ownerStats = dbState.owners.find(o => o.id === activeOwnerId) || {
    id: activeOwnerId,
    name: 'Gujarat Royal Transports',
    phone: '9825012345',
    earnings: 285000,
    activeRentals: 4
  };

  // State to list a new vehicle
  const [newCarName, setNewCarName] = useState('');
  const [newCarType, setNewCarType] = useState('Rolls-Royce');
  const [newCarPrice, setNewCarPrice] = useState(35000);
  const [newCarEngine, setNewCarEngine] = useState('3.0L twin-turbo V6');
  const [newCarSeating, setNewCarSeating] = useState('5 Seats');
  const [newCarColor, setNewCarColor] = useState('Royal Crimson Red');
  const [newCarColorHex, setNewCarColorHex] = useState('#85144b'); // Crimson
  const [newCarFeatures, setNewCarFeatures] = useState<string[]>(['Fresh Jasmine Flowers']);
  const [newCarDistrict, setNewCarDistrict] = useState('Ahmedabad');

  const [registerSuccess, setRegisterSuccess] = useState(false);

  // Ref for the 3D Particles builder background
  const builderCanvasRef = useRef<HTMLDivElement>(null);

  // Translations
  const t = {
    EN: {
      title: 'Partner Dashboard',
      sub: 'Manage your royal fleet listings, calendar, and digital payouts',
      totalEarnings: 'Total Earnings',
      activeRentals: 'Active Fleet Count',
      avgRating: 'Average Fleet Rating',
      myFleet: 'My Registered Vehicles',
      calendarTitle: 'Booking Rental Calendar',
      dateCol: 'Date',
      carCol: 'Vehicle',
      clientCol: 'Client Name',
      statusCol: 'Escrow Status',
      amountCol: 'Payout',
      registerTitle: 'List a New Chariot',
      registerSub: 'Create vehicle profile. Customize aesthetics in real-time.',
      carName: 'Vehicle Commercial Name',
      carType: 'Luxury Segment',
      rate: 'Tariff (8 Hrs block)',
      specsEngine: 'Engine Specifications',
      specsSeating: 'Seating Capacity',
      colorName: 'Royal Color Option Name',
      colorSelect: '3D Chassis Color Shade',
      district: 'Primary District Hub',
      featurePlaceholder: 'Add custom detail (e.g. Starlight Canopy)',
      addFeature: 'Add Trim Option',
      submitBtn: 'REGISTER CAR TO FLEET',
    },
    GUJ: {
      title: 'ઓનર ડેશબોર્ડ',
      sub: 'તમારા શાહી વાહનો, ભાડાનું કેલેન્ડર અને ચુકવણીઓનું સંચાલન કરો',
      totalEarnings: 'કુલ કમાણી',
      activeRentals: 'સક્રિય વાહનો',
      avgRating: 'સરેરાશ રેટિંગ',
      myFleet: 'મારા રજીસ્ટર થયેલા વાહનો',
      calendarTitle: 'ભાડાનું બુકિંગ કેલેન્ડર',
      dateCol: 'તારીખ',
      carCol: 'વાહન',
      clientCol: 'ગ્રાહક',
      statusCol: 'સ્થિતિ',
      amountCol: 'ચુકવણી',
      registerTitle: 'શાહી વાહન રજીસ્ટર કરો',
      registerSub: 'વાહનની વિગતો ભરો. ૩ડી કસ્ટમાઇઝ પ્રિવ્યુ તરત જ અપડેટ થશે.',
      carName: 'વાહનનું વ્યાવસાયિક નામ',
      carType: 'લક્ઝરી કેટેગરી',
      rate: 'ભાડું (૮ કલાક)',
      specsEngine: 'એન્જિન સ્પષ્ટીકરણો',
      specsSeating: 'બેઠક ક્ષમતા',
      colorName: 'શાહી કલરવે નામ',
      colorSelect: '૩ડી ચેસીસ કલર ટોન',
      district: 'મુખ્ય ઓપરેશન હબ',
      featurePlaceholder: 'નવી સુવિધા ઉમેરો (દા.ત. સ્ટારલાઇટ રૂફ)',
      addFeature: 'સુવિધા ઉમેરો',
      submitBtn: 'વાહન રજીસ્ટર કરો',
    },
    HIN: {
      title: 'पार्टनर डैशबोर्ड',
      sub: 'अपने वाहनों के प्रोफाइल, किराये का कैलेंडर और आय का प्रबंधन करें',
      totalEarnings: 'कुल आय',
      activeRentals: 'सक्रिय वाहन फ्लीट',
      avgRating: 'औसत रेटिंग',
      myFleet: 'मेरे पंजीकृत वाहन',
      calendarTitle: 'बुकिंग किराया कैलेंडर',
      dateCol: 'तिथि',
      carCol: 'वाहन',
      clientCol: 'ग्राहक का नाम',
      statusCol: 'एस्क्रो स्थिति',
      amountCol: 'भुगतान विवरण',
      registerTitle: 'नया वाहन पंजीकृत करें',
      registerSub: 'नया वाहन जोड़ें। 3D कस्टमाइज़र वास्तविक समय में अपडेट होता है।',
      carName: 'वाहन का नाम',
      carType: 'लक्जरी श्रेणी',
      rate: 'किराया शुल्क (8 घंटे)',
      specsEngine: 'इंजन विशिष्टताएँ',
      specsSeating: 'बैठक क्षमता',
      colorName: 'शाही रंग का नाम',
      colorSelect: '3D चेसिस रंग टोन',
      district: 'मुख्य संचालन हब',
      featurePlaceholder: 'नई सुविधा जोड़ें (जैसे स्टारलाइट रूफ)',
      addFeature: 'सुविधा जोड़ें',
      submitBtn: 'फ्लीट में कार पंजीकृत करें',
    }
  }[lang];

  // 3D Particles backdrop scene
  useEffect(() => {
    if (!builderCanvasRef.current) return;
    const THREE = (window as any).THREE;
    if (!THREE) return;

    const container = builderCanvasRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const l1 = new THREE.PointLight(0xF59E0B, 1.2, 50);
    l1.position.set(0, 4, 0);
    scene.add(l1);

    // Glowing orbital rings representing mechanical scan
    const ringGroup = new THREE.Group();
    const ringGeo = new THREE.RingGeometry(1.5, 1.6, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xF59E0B, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 2;
    ringGroup.add(ring1);

    const ring2 = ring1.clone();
    ring2.scale.set(1.2, 1.2, 1.2);
    ring2.position.y = -0.2;
    ringGroup.add(ring2);

    scene.add(ringGroup);

    camera.position.set(0, 2.5, 4);
    camera.lookAt(0, 0, 0);

    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      ringGroup.rotation.y += 0.01;
      ring1.position.y = Math.sin(Date.now() * 0.002) * 0.15;
      renderer.render(scene, camera);
    };
    animate();

    const handleRes = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleRes);

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener('resize', handleRes);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleAddFeature = (text: string) => {
    if (!text.trim()) return;
    setNewCarFeatures(prev => [...prev, text.trim()]);
  };

  const handleRegisterCar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCarName.trim()) {
      alert('Please fill in a vehicle name.');
      return;
    }

    try {
      await registerOwnerCar({
        name: newCarName,
        type: newCarType,
        image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
        interiorImage: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800',
        pricePer8Hours: newCarPrice,
        specs: {
          engine: newCarEngine,
          seating: newCarSeating,
          color: `${newCarColor} (Custom Lacquer Paint)`,
          features: newCarFeatures
        },
        ownerId: activeOwnerId,
        ownerName: ownerStats.name,
        district: newCarDistrict
      });

      setRegisterSuccess(true);
      setTimeout(() => {
        setRegisterSuccess(false);
      }, 3000);

      setNewCarName('');
      setNewCarFeatures(['Fresh Jasmine Flowers']);
    } catch (err) {
      console.error(err);
      alert('Failed to register vehicle profile.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 flex flex-col gap-12">
      
      <div>
        <span className="text-[#F59E0B] text-xs font-bold uppercase tracking-widest font-sans">
          Transit Partnership
        </span>
        <h2 className="text-3xl md:text-5xl font-serif text-slate-100 mt-1">
          {t.title}
        </h2>
        <p className="text-slate-400 text-sm mt-2">
          {t.sub}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl border-l-4 border-l-[#F59E0B] flex flex-col justify-between h-36">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.totalEarnings}</p>
          <h3 className="text-3xl font-serif font-black text-slate-100 mt-2">
            ₹{ownerStats.earnings.toLocaleString()}
          </h3>
          <p className="text-[10px] text-emerald-400 font-sans mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">trending_up</span> Syncing to Bank Account
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl border-l-4 border-l-[#F59E0B] flex flex-col justify-between h-36">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.activeRentals}</p>
          <h3 className="text-3xl font-serif font-black text-[#F59E0B] mt-2">
            {ownerCars.length} Cars
          </h3>
          <p className="text-[10px] text-slate-400 font-sans mt-2">
            Operating in {new Set(ownerCars.map(c => c.district)).size} Gujarat Hubs
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl border-l-4 border-l-[#F59E0B] flex flex-col justify-between h-36">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.avgRating}</p>
          <h3 className="text-3xl font-serif font-black text-slate-100 mt-2">
            4.9 / 5.0
          </h3>
          <p className="text-[10px] text-amber-400 font-sans mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">star</span> High client satisfaction
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Fleet Listings */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <h4 className="text-lg font-serif font-bold text-slate-100">{t.myFleet}</h4>
          <div className="flex flex-col gap-4 max-h-[550px] overflow-y-auto pr-2 no-scrollbar">
            {ownerCars.map(car => (
              <div 
                key={car.id}
                className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 flex items-center gap-4 hover:border-[#F59E0B]/30 transition-colors"
              >
                <img 
                  src={car.image} 
                  alt={translateText(car.name, lang)}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-800"
                />
                <div className="flex-1 min-w-0">
                  <h5 className="font-serif font-bold text-slate-200 text-sm truncate">{translateText(car.name, lang)}</h5>
                  <p className="text-slate-400 text-xs mt-0.5">{translateText(car.type, lang)} • {translateText(car.district, lang)}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">ID: {car.id}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-block text-[9px] uppercase tracking-wider font-sans px-2 py-0.5 rounded-full border mb-1.5 ${
                    car.status === 'Available' 
                      ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' 
                      : 'text-amber-400 bg-amber-400/10 border-amber-400/20'
                  }`}>
                    {car.status === 'Available' ? 'Ready' : 'Rented'}
                  </span>
                  <p className="text-[#F59E0B] font-display font-bold text-sm">₹{car.pricePer8Hours.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3D Color Configurator & Form */}
        <div className="lg:col-span-6 glass-card p-6 rounded-3xl border border-[#F59E0B]/15 relative">
          
          {registerSuccess && (
            <div className="absolute inset-0 bg-slate-950/90 z-20 flex flex-col items-center justify-center text-center p-6 rounded-3xl">
              <span className="material-symbols-outlined text-4xl text-emerald-400 animate-bounce">check_circle</span>
              <h5 className="font-serif text-slate-100 text-lg font-bold mt-4">Vehicle Registered Successfully!</h5>
              <p className="text-slate-400 text-xs mt-2">Added to active platform fleet and available for bookings.</p>
            </div>
          )}

          <div className="mb-4">
            <h4 className="text-lg font-serif font-bold text-[#F59E0B]">{t.registerTitle}</h4>
            <p className="text-slate-400 text-xs mt-0.5">{t.registerSub}</p>
          </div>

          <form onSubmit={handleRegisterCar} className="flex flex-col gap-4">
            
            {/* High Fidelity Configurator Box */}
            <div className="h-48 bg-slate-950/60 border border-slate-800 rounded-2xl relative overflow-hidden flex items-center justify-center">
              
              {/* Three.js scanning backdrop */}
              <div ref={builderCanvasRef} className="absolute inset-0 w-full h-full z-0 opacity-40"></div>
              
              {/* Real-time colorized premium car graphic overlay */}
              <div className="relative z-10 w-full max-w-[280px] h-32 flex items-center justify-center">
                <img 
                  src="https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=500" 
                  alt="Customizer Chariot"
                  className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(245,158,11,0.2)] transition-all duration-300"
                  style={{
                    filter: `drop-shadow(0 4px 6px ${newCarColorHex})`
                  }}
                />
                
                {/* Real-time custom lacquer tint indicator badge */}
                <div 
                  className="absolute bottom-1 px-3 py-1 rounded-full text-[9px] font-bold font-sans tracking-widest text-white shadow-md transition-all duration-300"
                  style={{ backgroundColor: newCarColorHex }}
                >
                  {newCarColor.toUpperCase()}
                </div>
              </div>

              <div className="absolute top-2 left-2 pointer-events-none">
                <span className="text-[9px] uppercase tracking-widest text-[#F59E0B] bg-slate-900 border border-[#F59E0B]/20 px-2 py-0.5 rounded-full">
                  Real-time Stylist
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.carName}</label>
                <input 
                  type="text"
                  value={newCarName}
                  onChange={(e) => setNewCarName(e.target.value)}
                  placeholder="e.g. Vintage Austin (1940)"
                  className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.carType}</label>
                <select 
                  value={newCarType}
                  onChange={(e) => setNewCarType(e.target.value)}
                  className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="Rolls-Royce">Rolls-Royce</option>
                  <option value="Mercedes Maybach">Mercedes Maybach</option>
                  <option value="BMW 7 Series">BMW 7 Series</option>
                  <option value="Vintage">Vintage Classic</option>
                  <option value="SUV">Luxury SUV</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.rate}</label>
                <input 
                  type="number"
                  value={newCarPrice}
                  onChange={(e) => setNewCarPrice(parseInt(e.target.value) || 0)}
                  className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.district}</label>
                <select 
                  value={newCarDistrict}
                  onChange={(e) => setNewCarDistrict(e.target.value)}
                  className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none cursor-pointer"
                >
                  {dbState.districts.map(d => (
                    <option key={d.name} value={d.name}>{translateText(d.name, lang)}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.colorName}</label>
                <input 
                  type="text"
                  value={newCarColor}
                  onChange={(e) => setNewCarColor(e.target.value)}
                  className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.colorSelect}</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="color"
                    value={newCarColorHex}
                    onChange={(e) => setNewCarColorHex(e.target.value)}
                    className="w-10 h-8 bg-transparent border-0 cursor-pointer focus:outline-none"
                  />
                  <span className="text-xs font-mono text-slate-400 uppercase">{newCarColorHex}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.specsEngine}</label>
                <input 
                  type="text"
                  value={newCarEngine}
                  onChange={(e) => setNewCarEngine(e.target.value)}
                  placeholder="e.g. 6.75L V12"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none transition-all"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.specsSeating}</label>
                <input 
                  type="text"
                  value={newCarSeating}
                  onChange={(e) => setNewCarSeating(e.target.value)}
                  placeholder="e.g. 4 Seats"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.addFeature}</label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  id="owner-builder-feature-input"
                  placeholder={t.featurePlaceholder}
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const target = e.target as HTMLInputElement;
                      handleAddFeature(target.value);
                      target.value = '';
                    }
                  }}
                />
                <button 
                  type="button"
                  onClick={() => {
                    const inputEl = document.getElementById('owner-builder-feature-input') as HTMLInputElement;
                    if (inputEl) {
                      handleAddFeature(inputEl.value);
                      inputEl.value = '';
                    }
                  }}
                  className="bg-slate-900 border border-slate-800 text-slate-400 hover:text-white px-3 rounded-xl text-xs"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {newCarFeatures.map((feat, idx) => (
                  <span key={idx} className="bg-slate-900 border border-slate-800 rounded-full px-2.5 py-0.5 text-[10px] text-[#F59E0B]">
                    {translateText(feat, lang)}
                  </span>
                ))}
              </div>
            </div>

            <button 
              type="submit"
              className="w-full mt-4 bg-gradient-to-tr from-[#B45309] to-[#F59E0B] hover:brightness-110 text-white font-sans font-bold text-xs uppercase tracking-widest py-3 rounded-xl transition-all active:scale-95 shadow-lg"
            >
              {t.submitBtn}
            </button>
          </form>
        </div>
      </div>

      {/* Booking Calendar */}
      <div className="glass-card p-6 rounded-3xl border border-[#F59E0B]/15">
        <h4 className="text-lg font-serif font-bold text-slate-100 mb-6">{t.calendarTitle}</h4>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-widest text-[9px] pb-3">
                <th className="pb-3">{t.dateCol}</th>
                <th className="pb-3">{t.carCol}</th>
                <th className="pb-3">{t.clientCol}</th>
                <th className="pb-3">{t.statusCol}</th>
                <th className="pb-3">{t.amountCol}</th>
              </tr>
            </thead>
            <tbody>
              {dbState.bookings.filter(b => ownerCars.some(oc => oc.id === b.carId)).map(book => (
                <tr key={book.id} className="border-b border-slate-850 hover:bg-slate-900/10">
                  <td className="py-4 font-semibold text-slate-300">{book.weddingDate}</td>
                  <td className="py-4 font-serif font-bold text-[#F59E0B]">{translateText(book.carName, lang)}</td>
                  <td className="py-4 text-slate-300">
                    <p className="font-semibold">{book.customerName}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{book.customerPhone}</p>
                  </td>
                  <td className="py-4">
                    <span className={`inline-block text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${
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
                  <td className="py-4 font-bold text-slate-200">₹{book.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
