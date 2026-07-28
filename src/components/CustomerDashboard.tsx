import { useEffect, useRef, useState } from 'react';
import { type DBState, type Car, placeBooking, uploadPaymentReceipt } from '../services/db';
import confetti from 'canvas-confetti';

interface CustomerDashboardProps {
  dbState: DBState;
  lang: 'EN' | 'GUJ' | 'HIN';
  initialOpenWizard?: boolean;
  onOpenBooking: () => void;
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
  "Anand": { GUJ: "આણંદ", HIN: "आनंद" },

  // Engines
  "6.75L twin-turbo V12": { GUJ: "૬.૭૫ લિટર ટ્વિન-ટર્બો V12", HIN: "6.75 लीटर ट्विन-टर्बो V12" },
  "4.0L V8 Biturbo with EQ Boost": { GUJ: "૪.૦ લિટર V8 બિટર્બો ઈક્યુ બૂસ્ટ સાથે", HIN: "4.0 लीटर V8 बिटर्बो ईक्यू बूस्ट के साथ" },
  "4.6L Straight-Six Heritage Engine": { GUJ: "૪.૬ લિટર સ્ટ્રેટ-સિક્સ હેરિટેજ એન્જિન", HIN: "4.6 लीटर स्ट्रेट-सिक्स हेरिटेज इंजन" },
  "3.0L Turbo Inline-6": { GUJ: "૩.૦ લિટર ટર્બો ઇનલાઇન-૬", HIN: "3.0 लीटर टर्बो इनलाइन-6" },
  "3.0L V6 Turbo TFSI": { GUJ: "૩.૦ લિટર V6 ટર્બો TFSI", HIN: "3.0 लीटर V6 टर्बो TFSI" },
  "2.0L Turbocharged Petrol": { GUJ: "૨.૦ લિટર ટર્બોચાર્જ્ડ પેટ્રોલ", HIN: "2.0 लीटर टर्बोचार्ज्ड पेट्रोल" },
  "4.4L Twin-Turbo V8": { GUJ: "૪.૪ લિટર ટ્વિન-ટર્બો V8", HIN: "4.4 लीटर ट्विन-टर्बो V8" },
  "2.8L Diesel Turbo": { GUJ: "૨.૮ લિટર ડીઝલ ટર્બો", HIN: "2.8 लीटर डीजल टर्बो" },
  "2.0L mStallion TGDi Petrol": { GUJ: "૨.૦ લિટર એમસ્ટેલિયન જીડીઆઈ પેટ્રોલ", HIN: "2.0 लीटर एमस्टैलियन जीडीआई पेट्रोल" },
  "3.3L Vintage Inline-4": { GUJ: "૩.૩ લિટર વિન્ટેજ ઇનલાઇન-૪", HIN: "3.3 लीटर विंटेज इनलाइन-4" },

  // Seating
  "4 Seats (Rear Suite)": { GUJ: "૪ બેઠકો (શાહી રીઅર સ્યુટ)", HIN: "4 सीटें (शाही रियर सुइट)" },
  "4 Seats (First Class Cabin)": { GUJ: "૪ બેઠકો (ફર્સ્ટ ક્લાસ કેબિન)", HIN: "4 सीटें (फर्स्ट क्लास केबिन)" },
  "4 Seats (Classic Leather)": { GUJ: "૪ બેઠકો (ક્લાસિક લેધર)", HIN: "4 सीटें (क्लासिक लेदर)" },
  "5 Seats (Luxury Lounge)": { GUJ: "૫ બેઠકો (લક્ઝરી લાઉન્જ)", HIN: "5 सीटें (लक्जरी लाउंज)" },
  "4 Seats (Lounge Seating)": { GUJ: "૪ બેઠકો (લાઉન્જ સોફા)", HIN: "4 सीटें (लाउंज सोफा)" },
  "5 Seats (Ebony Leather)": { GUJ: "૫ બેઠકો (એબોની લેધર)", HIN: "5 सीटें (एबोनी लेदर)" },
  "5 Seats (Semi-Aniline Leather)": { GUJ: "૫ બેઠકો (સેમી-એનિલિન લેધર)", HIN: "5 सीटें (सेमी-एनीलिन लेदर)" },
  "7 Seats (Dual Tone Black-Maroon)": { GUJ: "૭ બેઠકો (બ્લેક-મરૂન)", HIN: "7 सीटें (ब्लैक-मरून)" },
  "4 Seats (Open Top)": { GUJ: "૪ બેઠકો (ઓપન ટોપ)", HIN: "4 सीटें (Open Top)" },
  "2 Seats (Coupe Rumble Seat)": { GUJ: "૨ બેઠકો (શાહી ઓપન સિટ)", HIN: "2 सीटें (शाही ओपन सीट)" },

  // Colors
  "Royal Maroon & Gold Dual Tone": { GUJ: "શાહી મરૂન અને ગોલ્ડ ડ્યુઅલ ટોન", HIN: "शाही मरून और गोल्ड डुअल टोन" },
  "Obsidian Black Metallic": { GUJ: "ઓબ્સિડિયન બ્લેક મેટાલિક", HIN: "ऑब्सीडियन ब्लैक मेटैलिक" },
  "Imperial Ivory White": { GUJ: "શાહી હાથીદાંત સફેદ", HIN: "शाही हाथीदांत सफेद" },
  "Mineral White Metallic": { GUJ: "મિનરલ વ્હાઇટ મેટાલિક", HIN: "मिनरल व्हाइट मेटैलिक" },
  "Sartorial Grey Metallic": { GUJ: "શાહી ગ્રે મેટાલિક", HIN: "शाही ग्रे मेटैलिक" },
  "Fuji White": { GUJ: "ફુજી વ્હાઇટ ક્લાસિક", HIN: "फुजी व्हाइट क्लासिक" },
  "Champagne Satin Gold": { GUJ: "શાહી શેમ્પેન સેટીન ગોલ્ડ", HIN: "शाही शैंपेन सैटिन गोल्ड" },
  "Pearl White with Black Roof": { GUJ: "મોતી સફેદ (કાળા રૂફ સાથે)", HIN: "मोती सफेद (काली छत के साथ)" },
  "Rocky Beige Metallic": { GUJ: "રોકી બેજ મેટાલિક", HIN: "रॉकी बेज मेटैलिक" },
  "Royal Crimson Red & Gold": { GUJ: "શાહી લાલ અને સોનેરી ટ્રીમ", HIN: "शाही लाल और सुनहरी ट्रिम" },

  // Owners
  "Gujarat Royal Transports": { GUJ: "ગુજરાત રોયલ ટ્રાન્સપોર્ટ્સ", HIN: "गुजरात रॉयल ट्रांसपोर्ट्स" },
  "Kathiawar Classic Motors": { GUJ: "કાઠિયાવાડ ક્લાસિક મોટર્સ", HIN: "काठियावाड़ क्लासिक मोटर्स" },
  "Vardhaman Luxury Fleet": { GUJ: "વર્ધમાન લક્ઝરી ફ્લીટ", HIN: "वर्धमान लक्जरी फ्लीट" },
  "Saurashtra Adventure Rides": { GUJ: "સૌરાષ્ટ્ર એડવેન્ચર રાઇડ્સ", HIN: "सौराष्ट्र एडवेंचर राइड्स" },

  // Features
  "Starlight Headliner": { GUJ: "સ્ટારલાઇટ છત (રૂફ)", HIN: "स्टारलाइट छत (रूफ)" },
  "Rear Champagne Fridge": { GUJ: "રેફ્રિજરેટર સેટ (પાછળ)", HIN: "रेफ्रिजरेटर सेट (पीछे)" },
  "Plush Lambswool Carpets": { GUJ: "રેશમી ઉનના શાહી ગાલીચા", HIN: "रेशमी ऊनी कालीन" },
  "Flower Garlands Included": { GUJ: "તાજા ફૂલોની ડેકોરેશન સામેલ", HIN: "ताजे फूलों की सजावट शामिल" },
  "Executive Reclining Seats": { GUJ: "રીકલાઈનીંગ સોફા સીટો", HIN: "रिक्लाइनिंग सोफा सीटें" },
  "Hot Stone Massage": { GUJ: "હોટ સ્ટોન મસાજ સિસ્ટમ", HIN: "हॉट स्टोन मसाज सिस्टम" },
  "Burmester 4D Sound": { GUJ: "બર્મિસ્ટર 4D સાઉન્ડ સિસ્ટમ", HIN: "बर्मिस्टर 4D साउंड सिस्टम" },
  "Signature Wedding Decor": { GUJ: "શાહી લગ્ન સજાવટ ટ્રીમ", HIN: "शाही विवाह सजावट ट्रिम" },
  "Teak Wood Dashboard": { GUJ: "સાગના લાકડાનું ડેશબોર્ડ", HIN: "सागौन की लकड़ी का डैशबोर्ड" },
  "Heritage Chrome Grille": { GUJ: "હેરિટેજ ક્રોમ ફ્રન્ટ ગ્રિલ", HIN: "हेरिटेज क्रोम फ्रंट ग्रिल" },
  "Classic White-Wall Tires": { GUJ: "હેરિટેજ વ્હાઇટ-વોલ ટાયર", HIN: "हेरिटेज व्हाइट-वॉल टायर" },
  "Red Carpet Aisle Entry": { GUJ: "લાલ જાજમ વેલકમ એન્ટ્રી", HIN: "लाल कालीन वेलकम एंट्री" },
  "Sky Lounge Panoramic Roof": { GUJ: "સ્કાય લાઉન્જ કાચનું રૂફ", HIN: "स्काई लाउंज कांच की छत" },
  "Ambient Lighting": { GUJ: "શાહી રંગબેરંગી લાઈટ્સ", HIN: "शाही रंग-बिरंगी लाइट्स" },
  "Rear Theater Screen": { GUJ: "પાછળ મોટી ટીવી સ્ક્રીન", HIN: "पीछे बड़ी टीवी स्क्रीन" },
  "Premium Satin Ribbons": { GUJ: "પ્રીમિયમ સેટીન રીબન ડેકોર", HIN: "प्रीमियम सैटिन रिबन डेकोर" },
  "Matrix LED Headlights": { GUJ: "મેટ્રિક્સ એલઇડી હેડલાઇટ્સ", HIN: "मैट्रिक्स एलईडी हेडलाइट्स" },
  "Rear Seat Entertainment": { GUJ: "પાછળ એન્ટરટેઈનમેન્ટ ટીવી", HIN: "पीछे एंटरटेनमेंट टीवी" },
  "Double Glazed Windows": { GUJ: "ડબલ અવાજરોધક ગ્લાસ વિન્ડો", HIN: "डबल ध्वनिरोधी ग्लास विंडो" },
  "Fresh Jasmine Aromatherapy": { GUJ: "તાજા મોગરાની સુગંધિત કેબિન", HIN: "ताजे मोगरे की सुगंधित केबिन" },
  "JaguarDrive Selector": { GUJ: "જેગુઆર ડ્રાઇવ ગિયર રોટર", HIN: "जगुआर ड्राइव गियर रोटर" },
  "Meridian Sound System": { GUJ: "મેરિડિયન પ્રીમિયમ સાઉન્ડ", HIN: "मेरिडियन प्रीमियम साउंड" },
  "Red Rose Hood Garland": { GUJ: "લાલ ગુલાબનો મોટો હાર", HIN: "लाल गुलाब का बड़ा हार" },
  "Sporty Chrome Exhausts": { GUJ: "સ્પોર્ટી ડબલ ક્રોમ સાયલેન્સર", HIN: "स्पोर्टी डबल क्रोम साइलेंसर" },
  "All-Wheel Drive command": { GUJ: "ફોર-વ્હીલ ડ્રાઇવ ઓફરોડ", HIN: "फोर-व्हील ड्राइव ऑफरोड" },
  "Power Gesture Tailgate": { GUJ: "ઓટોમેટિક સેન્સર ડેકી", HIN: "ऑटोमैटिक सेंसर डिक्की" },
  "Cabin Air Purification": { GUJ: "ઓટો એર પ્યુરિફાયર ફિલ્ટર", HIN: "ऑटो एयर प्यूरिफायर फ़िल्टर" },
  "VIP Escort Package": { GUJ: "વીઆઈપી સેક્યુરિટી એસ્કોર્ટ", HIN: "VIP सिक्योरिटी एस्कॉर्ट" },
  "Rugged Styling": { GUJ: "મજબૂત રફ એન્ડ ટફ બોડી", HIN: "मजबूत रफ एंड टफ बॉडी" },
  "Sequential Turn Indicators": { GUJ: "એલઇડી ઇન્ડિકેટર લાઇટ્સ", HIN: "एलईडी इंडिकेटर लाइट्स" },
  "Massive Road Presence": { GUJ: "જબરદસ્ત રોડ પ્રેઝન્સ", HIN: "जबरदस्त रोड प्रेजेंस" },
  "Traditional Ribbon Bows": { GUJ: "પરંપરાગત રીબન ફ્લાવર ડેકોર", HIN: "पारंपरिक रिबन फ्लावर डेकोर" },
  "Convertible Open Top": { GUJ: "કન્વર્ટિબલ ઓપન રૂફ સવારી", HIN: "कन्वर्टिबल ओपन रूफ सवारी" },
  "Off-road 4WD setup": { GUJ: "પાવરફુલ 4x4 ઓફરોડિંગ", HIN: "पावरफुल 4x4 ऑफरोडिंग" },
  "Premium Flower Vine Decor": { GUJ: "વેલાઓની સુંદર સજાવટ", HIN: "बेलों की सुंदर सजावट" },
  "Perfect Bride & Groom Entry": { GUJ: "વર-કન્યાના પ્રવેશ માટે શ્રેષ્ઠ", HIN: "वर-वधू के प्रवेश के लिए सर्वश्रेष्ठ" },
  "Open-air Roadster Cabin": { GUJ: "ખુલ્લી શાહી ક્લાસિક કેબિન", HIN: "खुली शाही क्लासिक केबिन" },
  "Vintage Brass Bugle Horn": { GUJ: "પિત્તળનો શાહી હોર્ન", HIN: "पीतल का शाही हॉर्न" },
  "Wood Spoke Wheels": { GUJ: "લાકડાના ક્લાસિક વ્હીલ્સ", HIN: "लकड़ी के क्लासिक व्हील्स" },
  "Ideal for Groom Baraat Entry": { GUJ: "વરઘોડામાં એન્ટ્રી માટે ઉત્તમ", HIN: "बारात में एंट्री के लिए उत्तम" }
};

export const translateText = (text: string, currentLang: 'EN' | 'GUJ' | 'HIN') => {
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

export default function CustomerDashboard({ dbState, lang, initialOpenWizard = false }: CustomerDashboardProps) {
  const [selectedCar, setSelectedCar] = useState<Car>(dbState.cars[0]);
  const [showWizard, setShowWizard] = useState(initialOpenWizard);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);

  // Showroom View Mode: 'exterior' | 'interior'
  const [viewMode, setViewMode] = useState<'exterior' | 'interior'>('exterior');

  // Booking Wizard States
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [pickupDist, setPickupDist] = useState('Ahmedabad');
  const [pickupAddr, setPickupAddr] = useState('');
  const [venueDist, setVenueDist] = useState('Ahmedabad');
  const [venueAddr, setVenueAddr] = useState('');
  
  // Payment states
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);
  const [paymentDone, setPaymentDone] = useState(false);
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);

  // District highlight state
  const [activeDistrict, setActiveDistrict] = useState<string>('Ahmedabad');

  // DOM Refs for Three.js Backgrounds
  const heroCanvasContainer = useRef<HTMLDivElement>(null);
  const showroomCanvasContainer = useRef<HTMLDivElement>(null);
  const mapCanvasContainer = useRef<HTMLDivElement>(null);

  // Translations
  const t = {
    EN: {
      heroSub: 'THE PINNACLE OF CELEBRATIONS',
      heroTitle: 'Royal Wedding Cars',
      heroExplore: 'EXPLORE FLEET',
      selectDist: 'Pickup District',
      selectVenueDist: 'Venue District',
      showroomTitle: 'Luxury Showroom',
      showroomSub: 'Curated selection of Gujarat\'s most prestigious vehicles',
      rentBtn: 'BOOK WEDDING CHARIOT',
      available: 'Available',
      booked: 'Reserved',
      viewSpecs: 'VIEW SPECIFICATIONS',
      specsEngine: 'Engine Power',
      specsSeating: 'Seating Capacity',
      specsColor: 'Royal Colorway',
      featuresTitle: 'Signature Trim Details',
      exteriorBtn: 'Exterior Cam',
      interiorBtn: 'Cabin Cam',
      mapTitle: 'Royal Network Coverage',
      mapSub: 'Serving brides and grooms across 33 districts of Gujarat',
      step1: 'Step 1: Transit Route Details',
      step2: 'Step 2: Royal Hologram UPI Checkout',
      fullName: 'Groom / Bride Full Name',
      phone: 'Contact Mobile Number',
      date: 'Auspicious Wedding Date',
      pickupDetails: 'Pickup Location details',
      venueDetails: 'Wedding Venue Hall details',
      nextPayment: 'PROCEED TO ROYAL CHECKOUT',
      paymentSub: 'Scan QR code using UPI App. Upload receipt screenshot to secure reservation.',
      confirmPay: 'SUBMIT PAYMENT RECEIPT',
      dragReceipt: 'Drag and drop receipt image here, or click to browse',
      verificationShield: 'Platform Escrow Guarantee',
      successTitle: 'Royal Booking Requested!',
      successSub: 'Your reservation is sent to the fleet owner. Admin will verify your payment receipt shortly.',
      closeBtn: 'Close Workspace',
      routeLine: 'Route Line Generated on Gujarat Map',
      ownerPartner: 'Fleet Owner Partner'
    },
    GUJ: {
      heroSub: 'ઉત્સવોનું સર્વોચ્ચ શિખર',
      heroTitle: 'રોયલ વેડિંગ કાર્સ',
      heroExplore: 'ફ્લીટની શોધ કરો',
      selectDist: 'પિકઅપ જિલ્લો',
      selectVenueDist: 'વેડિંગ હોલ જિલ્લો',
      showroomTitle: 'લક્ઝરી શોરૂમ',
      showroomSub: 'ગુજરાતના સૌથી પ્રતિષ્ઠિત વાહનોની ક્યુરેટેડ પસંદગી',
      rentBtn: 'શાહી બુકિંગ કરો',
      available: 'ઉપલબ્ધ',
      booked: 'આરક્ષિત',
      viewSpecs: 'સ્પષ્ટીકરણો જુઓ',
      specsEngine: 'એન્જિન પાવર',
      specsSeating: 'બેઠક ક્ષમતા',
      specsColor: 'શાહી કલરવે',
      featuresTitle: 'ખાસ વિશેષતાઓ',
      exteriorBtn: 'બાહ્ય કેમેરા',
      interiorBtn: 'કેબિન કૅમેરા',
      mapTitle: 'રોયલ નેટવર્ક કવરેજ',
      mapSub: 'ગુજરાતના તમામ ૩૩ જિલ્લાઓમાં સેવા ઉપલબ્ધ છે',
      step1: 'પગલું ૧: પરિવહન વિગતો',
      step2: 'પગલું ૨: રોયલ હોલોગ્રામ યુપીઆઈ ચેકઆઉટ',
      fullName: 'વર / કન્યાનું આખું નામ',
      phone: 'સંપર્ક મોબાઈલ નંબર',
      date: 'લગ્નની શુભ તારીખ',
      pickupDetails: 'પિકઅપ સરનામું',
      venueDetails: 'લગ્ન મંડપ / હોલ સરનામું',
      nextPayment: 'પેમેન્ટ માટે આગળ વધો',
      paymentSub: 'કોઈપણ યુપીઆઈ એપ વડે ક્યુઆર કોડ સ્કેન કરો અને પાવતી અપલોડ કરો.',
      confirmPay: 'ચુકવણી પાવતી સબમિટ કરો',
      dragReceipt: 'પાવતીનો ફોટો અહીં ડ્રોપ કરો, અથવા બ્રાઉઝ કરો',
      verificationShield: 'પ્લેટફોર્મ સુરક્ષા ખાતરી',
      successTitle: 'શાહી બુકિંગ વિનંતી મોકલાઈ!',
      successSub: 'તમારી વિનંતી ઓનરને મોકલવામાં આવી છે. એડમિન ટૂંક સમયમાં પાવતીની ચકાસણી કરશે.',
      closeBtn: 'બંધ કરો',
      routeLine: 'ગુજરાત મેપ પર રૂટ લાઇન તૈયાર છે',
      ownerPartner: 'ભાગીદાર ઓનર'
    },
    HIN: {
      heroSub: 'उत्सवों का सर्वोच्च शिखर',
      heroTitle: 'रॉयल वेडिंग कार्स',
      heroExplore: 'फ्लीट का पता लगाएं',
      selectDist: 'पिकअप जिला',
      selectVenueDist: 'वेडिंग हॉल जिला',
      showroomTitle: 'लक्जरी शोरूम',
      showroomSub: 'गुजरात के सबसे प्रतिष्ठित वाहनों का विशेष संग्रह',
      rentBtn: 'शाही बुकिंग करें',
      available: 'उपलब्ध',
      booked: 'आरक्षित',
      viewSpecs: 'विशिष्टताएँ देखें',
      specsEngine: 'इंजन क्षमता',
      specsSeating: 'बैठक क्षमता',
      specsColor: 'शाही रंग',
      featuresTitle: 'विशेष सजावट सुविधाएँ',
      exteriorBtn: 'बाहरी कैमरा',
      interiorBtn: 'केबिन कैमरा',
      mapTitle: 'शाही नेटवर्क केंटर',
      mapSub: 'गुजरात के सभी 33 जिलों में दुल्हा-दुल्हनों के लिए शाही सेवाएं',
      step1: 'चरण 1: मार्ग विवरण',
      step2: 'चरण 2: रॉयल होलोग्राम यूपीआई चेकआउट',
      fullName: 'वर / वधू का पूरा नाम',
      phone: 'संपर्क मोबाइल नंबर',
      date: 'शादी की शुभ तिथि',
      pickupDetails: 'पिकअप पता विवरण',
      venueDetails: 'शादी मण्डप / हॉल का पता',
      nextPayment: 'भुगतान के लिए आगे बढ़ें',
      paymentSub: 'यूपीआई ऐप से क्यूआर कोड स्कैन करें और रसीद अपलोड करें।',
      confirmPay: 'भुगतान रसीद जमा करें',
      dragReceipt: 'रसीद की फोटो यहाँ ड्रैग करें, या ब्राउज़ करें',
      verificationShield: 'प्लेटफॉर्म सुरक्षा गारंटी',
      successTitle: 'शाही बुकिंग का अनुरोध भेजा गया!',
      successSub: 'आपका अनुरोध ओनर को भेज दिया गया है। एडमिन जल्द ही रसीद का सत्यापन करेंगे।',
      closeBtn: 'बंद करें',
      routeLine: 'गुजरात मानचित्र पर मार्ग रेखा तैयार है',
      ownerPartner: 'भागीदार मालिक'
    }
  }[lang];

  // 1. THREE.JS HERO PALACE SCENE (Background particle field and golden pillars)
  useEffect(() => {
    if (!heroCanvasContainer.current) return;
    const THREE = (window as any).THREE;
    if (!THREE) return;

    const container = heroCanvasContainer.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    container.appendChild(renderer.domElement);

    // Warm ambient and point lights for wedding vibe
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const goldSpot = new THREE.SpotLight(0xF59E0B, 2, 40);
    goldSpot.position.set(0, 12, 5);
    scene.add(goldSpot);

    // Ground reflective floor mesh
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ color: 0x050608, metalness: 0.9, roughness: 0.1 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Palace entryway structures in background
    const palaceGroup = new THREE.Group();
    const pillarGeo = new THREE.CylinderGeometry(0.2, 0.25, 6, 12);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xD97706, metalness: 0.9, roughness: 0.2 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, metalness: 0.1, roughness: 0.6 });

    const pillars = [[-5, 0, -4], [-2, 0, -6], [2, 0, -6], [5, 0, -4]];
    pillars.forEach(([x, y, z]) => {
      const p = new THREE.Mesh(pillarGeo, ivoryMat);
      p.position.set(x, y + 3, z);
      palaceGroup.add(p);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.8), goldMat);
      cap.position.set(x, 6, z);
      palaceGroup.add(cap);
    });
    scene.add(palaceGroup);

    // Luminous Wedding Sparkle Particles
    const particleCount = 250;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20;
      positions[i + 1] = Math.random() * 9;
      positions[i + 2] = (Math.random() - 0.5) * 15;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.08,
      color: 0xF59E0B,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    camera.position.set(0, 4, 10);
    camera.lookAt(0, 1.8, 0);

    let angle = 0;
    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      angle += 0.0025;

      // Slow cinematic camera orbit
      camera.position.x = 9 * Math.sin(angle * 0.5);
      camera.position.z = 9 * Math.cos(angle * 0.5);
      camera.position.y = 3 + Math.sin(angle) * 0.8;
      camera.lookAt(0, 1.8, -1);

      // Drift golden dust particles
      const pos = particleGeo.attributes.position.array as Float32Array;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= 0.012; // slowly drift down
        if (pos[i] < 0) pos[i] = 9; // reset to top
      }
      particleGeo.attributes.position.needsUpdate = true;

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

  // 2. THREE.JS SHOWROOM ATMOSPHERE (Golden dust particle field in background of car picture)
  useEffect(() => {
    if (!showroomCanvasContainer.current) return;
    const THREE = (window as any).THREE;
    if (!THREE) return;

    const container = showroomCanvasContainer.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Subtle yellow spot lights
    const l1 = new THREE.PointLight(0xF59E0B, 1.2, 30);
    l1.position.set(-2, 3, 2);
    scene.add(l1);

    // Golden dust matrix
    const count = 120;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for(let i=0; i<count*3; i+=3) {
      pos[i] = (Math.random() - 0.5) * 8;
      pos[i+1] = (Math.random() - 0.5) * 5;
      pos[i+2] = (Math.random() - 0.5) * 6;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.09,
      color: 0xF59E0B,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    camera.position.z = 5;

    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      points.rotation.y += 0.002;
      points.rotation.x += 0.001;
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
  }, [selectedCar]);

  // 3. THREE.JS 3D GUJARAT MAP SCENE (Luminous Vector grid)
  useEffect(() => {
    if (!mapCanvasContainer.current) return;
    const THREE = (window as any).THREE;
    if (!THREE) return;

    const container = mapCanvasContainer.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const pointLight = new THREE.PointLight(0xF59E0B, 1.2, 50);
    pointLight.position.set(0, 5, 0);
    scene.add(pointLight);

    const mapGridGroup = new THREE.Group();

    // Create a dynamic 2D canvas texture drawing a high-tech glowing map of Gujarat
    const mapCanvas = document.createElement('canvas');
    mapCanvas.width = 512;
    mapCanvas.height = 512;
    const mapCtx = mapCanvas.getContext('2d')!;

    // Clear background
    mapCtx.fillStyle = '#06070a';
    mapCtx.fillRect(0, 0, 512, 512);

    // Draw tech background radar lines
    mapCtx.strokeStyle = 'rgba(245, 158, 11, 0.05)';
    mapCtx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      mapCtx.beginPath(); mapCtx.moveTo(i, 0); mapCtx.lineTo(i, 512); mapCtx.stroke();
      mapCtx.beginPath(); mapCtx.moveTo(0, i); mapCtx.lineTo(512, i); mapCtx.stroke();
    }
    
    // Draw radar circles
    mapCtx.beginPath();
    mapCtx.arc(256, 256, 210, 0, Math.PI * 2);
    mapCtx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
    mapCtx.stroke();

    // Draw stylized geographical contour of Gujarat state
    mapCtx.beginPath();
    mapCtx.moveTo(60, 200);   // Kutch west
    mapCtx.lineTo(140, 160);  // Kutch north
    mapCtx.lineTo(210, 190);  // Rann inlet
    mapCtx.lineTo(280, 140);  // North border
    mapCtx.lineTo(360, 110);  // Rajasthan border
    mapCtx.lineTo(410, 140);  // Sabarkantha
    mapCtx.lineTo(450, 220);  // Dahod
    mapCtx.lineTo(460, 310);  // East/Narmada
    mapCtx.lineTo(420, 450);  // South/Valsad
    mapCtx.lineTo(390, 410);  // Navsari
    mapCtx.lineTo(370, 330);  // Gulf of Khambhat east
    mapCtx.lineTo(330, 310);  // Gulf head
    mapCtx.lineTo(320, 360);  // Gulf west
    mapCtx.lineTo(280, 420);  // Saurashtra south (Diu)
    mapCtx.lineTo(160, 400);  // Saurashtra west (Dwarka)
    mapCtx.lineTo(170, 270);  // Morbi
    mapCtx.lineTo(220, 240);  // Little Rann
    mapCtx.closePath();

    // Fill with warm glowing radial gradient
    const mapGrad = mapCtx.createRadialGradient(256, 256, 10, 256, 256, 230);
    mapGrad.addColorStop(0, 'rgba(245, 158, 11, 0.15)');
    mapGrad.addColorStop(0.5, 'rgba(180, 83, 9, 0.05)');
    mapGrad.addColorStop(1, 'rgba(6, 7, 10, 0.9)');
    mapCtx.fillStyle = mapGrad;
    mapCtx.fill();

    // Draw glowing border
    mapCtx.shadowColor = '#F59E0B';
    mapCtx.shadowBlur = 10;
    mapCtx.strokeStyle = '#F59E0B';
    mapCtx.lineWidth = 3;
    mapCtx.stroke();

    // Reset shadow
    mapCtx.shadowBlur = 0;

    // Draw district labels inside texture
    mapCtx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    mapCtx.font = '10px monospace';
    mapCtx.fillText('STATE REGION: IN-GJ', 20, 30);
    mapCtx.fillText('VIP CONCIERGE RADAR', 350, 30);

    const mapTexture = new THREE.CanvasTexture(mapCanvas);

    // Apply texture to plane geometry
    const gridGeometry = new THREE.PlaneGeometry(6, 5);
    const gridMaterial = new THREE.MeshStandardMaterial({ 
      map: mapTexture,
      roughness: 0.15, 
      metalness: 0.85 
    });
    const mapMesh = new THREE.Mesh(gridGeometry, gridMaterial);
    mapMesh.rotation.x = -Math.PI / 2;
    mapGridGroup.add(mapMesh);

    const districtPins = [
      { name: 'Ahmedabad', x: 0.4, z: -0.2, count: 32 },
      { name: 'Surat', x: 1.0, z: 0.9, count: 18 },
      { name: 'Rajkot', x: -0.8, z: 0.4, count: 12 },
      { name: 'Vadodara', x: 0.8, z: 0.2, count: 15 },
      { name: 'Gandhinagar', x: 0.6, z: -0.4, count: 8 },
      { name: 'Kutch', x: -1.6, z: -0.6, count: 6 },
      { name: 'Bhavnagar', x: 0.0, z: 0.8, count: 7 },
      { name: 'Anand', x: 0.6, z: 0.0, count: 10 }
    ];

    const pinGeo = new THREE.ConeGeometry(0.12, 0.32, 16);
    const normalPinMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, metalness: 0.8, roughness: 0.1 });
    const activePinMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, metalness: 0.9 });

    const pinMeshes: any[] = [];

    districtPins.forEach(pin => {
      const isAct = pin.name === activeDistrict;
      const mesh = new THREE.Mesh(pinGeo, isAct ? activePinMat : normalPinMat);
      mesh.position.set(pin.x, 0.25, pin.z);
      mesh.rotation.x = Math.PI;
      mapGridGroup.add(mesh);
      pinMeshes.push({ mesh, info: pin });
      
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.22, 16),
        new THREE.MeshBasicMaterial({ color: isAct ? 0xef4444 : 0xF59E0B, side: THREE.DoubleSide })
      );
      ring.position.set(pin.x, 0.02, pin.z);
      ring.rotation.x = Math.PI / 2;
      mapGridGroup.add(ring);
    });

    scene.add(mapGridGroup);

    const pPin = districtPins.find(p => p.name === pickupDist);
    const vPin = districtPins.find(p => p.name === venueDist);

    if (pPin && vPin && showWizard) {
      const startPoint = new THREE.Vector3(pPin.x, 0.05, pPin.z);
      const endPoint = new THREE.Vector3(vPin.x, 0.05, vPin.z);
      const midPoint = new THREE.Vector3().addVectors(startPoint, endPoint).multiplyScalar(0.5);
      midPoint.y += 0.8;

      const curve = new THREE.QuadraticBezierCurve3(startPoint, midPoint, endPoint);
      const points = curve.getPoints(30);
      const pathGeo = new THREE.BufferGeometry().setFromPoints(points);
      
      const pathMat = new THREE.LineBasicMaterial({ color: 0xF59E0B, linewidth: 2 });
      const pathLine = new THREE.Line(pathGeo, pathMat);
      scene.add(pathLine);

      const packetGeo = new THREE.SphereGeometry(0.06, 8, 8);
      const packetMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const packet = new THREE.Mesh(packetGeo, packetMat);
      scene.add(packet);

      let tVal = 0;
      const animateRoute = () => {
        tVal += 0.015;
        if (tVal > 1) tVal = 0;
        const pos = curve.getPointAt(tVal);
        packet.position.copy(pos);
      };
      (scene as any).updateRoute = animateRoute;
    }

    camera.position.set(0, 3.2, 4.5);
    camera.lookAt(0, 0, 0);

    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);
      mapGridGroup.rotation.y = Math.sin(Date.now() * 0.0003) * 0.06;

      pinMeshes.forEach(item => {
        if (item.info.name === activeDistrict) {
          item.mesh.position.y = 0.35 + Math.sin(Date.now() * 0.008) * 0.08;
        } else {
          item.mesh.position.y = 0.25;
        }
      });

      if ((scene as any).updateRoute) {
        (scene as any).updateRoute();
      }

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
  }, [activeDistrict, pickupDist, venueDist, showWizard]);

  const handleRentCarTrigger = (car: Car) => {
    setSelectedCar(car);
    setWizardStep(1);
    setShowWizard(true);
  };

  const handleNextStep = () => {
    if (!clientName.trim() || !clientPhone.trim() || !weddingDate.trim()) {
      alert('Please fill in client name, contact phone, and wedding date.');
      return;
    }
    setWizardStep(2);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setReceiptFile(file);
      setReceiptPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setReceiptFile(file);
      setReceiptPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleConfirmPayment = async () => {
    if (!receiptFile) {
      alert('Please drag & drop or select your UPI transaction payment receipt screenshot.');
      return;
    }
    
    try {
      const book = await placeBooking({
        carId: selectedCar.id,
        carName: selectedCar.name,
        customerName: clientName,
        customerPhone: clientPhone,
        weddingDate: weddingDate,
        pickupLocation: `${pickupAddr}, ${pickupDist}`,
        destination: `${venueAddr}, ${venueDist}`,
        amount: selectedCar.pricePer8Hours
      });

      const fakeUrl = receiptPreviewUrl || 'https://images.unsplash.com/photo-1557683316-973673baf926?w=400';
      await uploadPaymentReceipt(book.id, `TXN-${Math.floor(Math.random() * 900000000 + 100000000)}`, fakeUrl);

      setActiveBookingId(book.id);
      setPaymentDone(true);

      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#FFF', '#B45309']
      });
    } catch (err) {
      console.error(err);
      alert('Could not submit booking details.');
    }
  };

  const handleCloseWizard = () => {
    setShowWizard(false);
    setWizardStep(1);
    setClientName('');
    setClientPhone('');
    setWeddingDate('');
    setPickupAddr('');
    setVenueAddr('');
    setReceiptFile(null);
    setReceiptPreviewUrl(null);
    setPaymentDone(false);
    setActiveBookingId(null);
  };

  return (
    <div className="flex flex-col gap-12 pb-24">
      
      {/* 3D HERO BANNER CONTAINER */}
      <section className="relative h-[80vh] w-full flex items-center justify-center overflow-hidden">
        <div ref={heroCanvasContainer} className="absolute inset-0 w-full h-full bg-[#0a0c12]/80 z-0"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#07080a]/30 via-[#07080a]/60 to-[#07080a] pointer-events-none z-10"></div>

        {/* Photorealistic floating hero car image */}
        <div className="absolute bottom-4 w-full flex justify-center z-25 pointer-events-none transition-all duration-700 select-none">
          <img 
            src="https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1000" 
            alt="Royal Wedding Rolls Royce"
            className="w-full max-w-4xl object-contain drop-shadow-[0_20px_50px_rgba(245,158,11,0.25)] mask-gradient transform translate-y-12"
          />
        </div>

        <div className="relative z-30 text-center max-w-4xl px-6 flex flex-col items-center">
          <span className="text-[#F59E0B] font-sans font-bold text-xs tracking-[0.4em] uppercase mb-4 block animate-pulse">
            {t.heroSub}
          </span>
          <h2 className="text-4xl sm:text-6xl md:text-8xl font-serif gold-gradient-text leading-none tracking-tight font-black mb-16 drop-shadow-lg">
            {t.heroTitle}
          </h2>

          <div className="flex gap-4">
            <a 
              href="#showroom-section"
              className="bg-gradient-to-tr from-[#B45309] to-[#F59E0B] hover:brightness-110 text-white font-sans font-bold text-xs uppercase tracking-widest px-8 py-4 rounded-full transition-all shadow-xl active:scale-95 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">explore</span> {t.heroExplore}
            </a>
          </div>
        </div>
      </section>

      {/* SHOWROOM SECTION */}
      <section id="showroom-section" className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-24">
        <div className="lg:col-span-12 mb-4">
          <span className="text-[#F59E0B] text-xs font-bold uppercase tracking-widest font-sans">
            Groom Fleet Gujarat
          </span>
          <h3 className="text-3xl md:text-5xl font-serif text-slate-100 mt-1">
            {t.showroomTitle}
          </h3>
          <p className="text-slate-400 text-sm mt-2">
            {t.showroomSub}
          </p>
        </div>

        {/* Fleet Selector list */}
        <div className="lg:col-span-5 flex flex-col gap-4 max-h-[600px] overflow-y-auto pr-2 no-scrollbar">
          {dbState.cars.map((car) => (
            <div 
              key={car.id}
              onClick={() => {
                setSelectedCar(car);
                setViewMode('exterior');
              }}
              className={`p-4 rounded-2xl cursor-pointer border transition-all duration-300 flex items-center gap-4 ${
                selectedCar.id === car.id 
                  ? 'bg-[#F59E0B]/10 border-[#F59E0B] shadow-[0_0_20px_rgba(245,158,11,0.08)]' 
                  : 'bg-slate-900/40 border-slate-800/80 hover:border-[#F59E0B]/30'
              }`}
            >
              <img 
                src={car.image} 
                alt={translateText(car.name, lang)}
                className="w-20 h-20 rounded-xl object-cover border border-slate-800"
              />
              <div className="flex-1 min-w-0">
                <span className={`inline-block text-[9px] uppercase tracking-wider font-sans px-2.5 py-0.5 rounded-full mb-1 border ${
                  car.status === 'Available' 
                    ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' 
                    : 'text-amber-400 bg-amber-400/10 border-amber-400/20'
                }`}>
                  {car.status === 'Available' ? t.available : t.booked}
                </span>
                <h4 className="font-serif font-bold text-slate-100 text-sm truncate">{translateText(car.name, lang)}</h4>
                <p className="text-slate-400 text-xs mt-0.5 font-sans">{translateText(car.type, lang)} • {translateText(car.district, lang)}</p>
              </div>
              <div className="text-right">
                <p className="text-[#F59E0B] font-display font-bold text-base">₹{(car.pricePer8Hours/1000)}k</p>
                <p className="text-[10px] text-slate-500 font-sans">/ 8 Hours</p>
              </div>
            </div>
          ))}
        </div>

        {/* Photorealistic Showcase Container with Three.js particle overlay */}
        <div className="lg:col-span-7 glass-card rounded-3xl overflow-hidden flex flex-col relative h-[550px] border border-[#F59E0B]/15">
          
          {/* Luminous Particle Background */}
          <div ref={showroomCanvasContainer} className="absolute inset-0 w-full h-full bg-slate-950/40 z-0"></div>

          {/* High Fidelity Photorealistic Vehicle Image Container */}
          <div className="absolute inset-0 z-10 flex items-center justify-center p-8">
            <img 
              src={viewMode === 'exterior' ? selectedCar.image : selectedCar.interiorImage} 
              alt={translateText(selectedCar.name, lang)}
              className="w-full h-full object-cover rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.6)] border border-[#F59E0B]/10 transition-all duration-500 transform hover:scale-[1.02]"
            />
          </div>

          <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
            <span className="text-xs uppercase tracking-widest text-[#F59E0B] font-serif bg-slate-900/90 border border-[#F59E0B]/20 px-3 py-1 rounded-full">
              HD SHOWCASE
            </span>
          </div>

          <div className="absolute top-4 right-4 z-20 flex gap-2">
            <button 
              onClick={() => setViewMode('exterior')}
              className={`px-3 py-1.5 rounded-xl border text-[10px] uppercase font-bold tracking-wider font-sans transition-all active:scale-95 ${
                viewMode === 'exterior' 
                  ? 'bg-gradient-to-tr from-[#B45309] to-[#F59E0B] text-white border-transparent' 
                  : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t.exteriorBtn}
            </button>
            
            <button 
              onClick={() => setViewMode('interior')}
              className={`px-3 py-1.5 rounded-xl border text-[10px] uppercase font-bold tracking-wider font-sans transition-all active:scale-95 ${
                viewMode === 'interior' 
                  ? 'bg-gradient-to-tr from-[#B45309] to-[#F59E0B] text-white border-transparent' 
                  : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t.interiorBtn}
            </button>
          </div>

          <div className="absolute bottom-0 left-0 w-full z-20 bg-slate-950/90 border-t border-[#F59E0B]/10 p-5 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <h4 className="font-serif text-lg font-bold text-slate-100">{translateText(selectedCar.name, lang)}</h4>
              <p className="text-slate-400 text-xs mt-0.5 font-sans">
                {translateText(selectedCar.specs.engine, lang)} • {translateText(selectedCar.specs.seating, lang)} • {translateText(selectedCar.specs.color, lang)}
              </p>
            </div>
            
            <button 
              onClick={() => handleRentCarTrigger(selectedCar)}
              className="w-full md:w-auto bg-gradient-to-tr from-[#B45309] to-[#F59E0B] hover:brightness-110 text-white font-sans font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-full transition-all active:scale-95 shadow-lg"
            >
              {t.rentBtn}
            </button>
          </div>
        </div>

        {/* Specifications detail cards */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.specsEngine}</p>
            <p className="text-base font-bold text-slate-200 mt-1 font-serif">{translateText(selectedCar.specs.engine, lang)}</p>
          </div>
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.specsSeating}</p>
            <p className="text-base font-bold text-slate-200 mt-1 font-serif">{translateText(selectedCar.specs.seating, lang)}</p>
          </div>
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.specsColor}</p>
            <p className="text-base font-bold text-slate-200 mt-1 font-serif">{translateText(selectedCar.specs.color, lang)}</p>
          </div>
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.ownerPartner}</p>
            <p className="text-base font-bold text-slate-200 mt-1 font-serif">{translateText(selectedCar.ownerName, lang)}</p>
          </div>
        </div>

        {/* Features Tags list */}
        <div className="lg:col-span-12 glass-card p-6 rounded-3xl mt-4">
          <h4 className="text-xs uppercase tracking-widest text-[#F59E0B] font-bold font-sans mb-4">
            {t.featuresTitle}
          </h4>
          <div className="flex flex-wrap gap-2.5">
            {selectedCar.specs.features.map((feat, idx) => (
              <span 
                key={idx}
                className="bg-slate-950/60 border border-[#F59E0B]/10 rounded-full px-4 py-1.5 text-xs text-slate-300 font-sans"
              >
                ✨ {translateText(feat, lang)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* GUJARAT MAP PRESENTATION SECTION */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mt-12">
        <div className="lg:col-span-5">
          <span className="text-[#F59E0B] text-xs font-bold uppercase tracking-widest font-sans">
            Coverage Map
          </span>
          <h3 className="text-3xl md:text-5xl font-serif text-slate-100 mt-1">
            {t.mapTitle}
          </h3>
          <p className="text-slate-400 text-sm mt-3">
            {t.mapSub}
          </p>

          <div className="grid grid-cols-2 gap-4 mt-8">
            {dbState.districts.slice(0, 4).map((dist) => (
              <div 
                key={dist.name}
                onClick={() => setActiveDistrict(dist.name)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  activeDistrict === dist.name 
                    ? 'bg-[#F59E0B]/10 border-[#F59E0B]' 
                    : 'bg-slate-900/40 border-slate-800'
                }`}
              >
                <h5 className="font-serif text-[#F59E0B] font-bold text-sm">{translateText(dist.name, lang)}</h5>
                <p className="text-xs text-slate-400 mt-0.5">{dist.count} Cars ({translateText(dist.type, lang)})</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3D Map Canvas Box */}
        <div className="lg:col-span-7 glass-card rounded-3xl overflow-hidden h-[450px] border border-[#F59E0B]/15 relative">
          <div ref={mapCanvasContainer} className="w-full h-full bg-slate-950/20"></div>

          <div className="absolute bottom-4 left-4 z-10 glass-card p-4 rounded-xl border border-[#F59E0B]/20">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans">Selected District</p>
            <p className="text-base font-serif font-bold text-slate-100 mt-0.5">{translateText(activeDistrict, lang)}</p>
            <p className="text-xs text-[#F59E0B] mt-1">
              Active Hub with {dbState.districts.find(d => d.name === activeDistrict)?.count || 5} luxury vehicles
            </p>
          </div>
        </div>
      </section>

      {/* CORE LUXURY ASSURANCES */}
      <section className="bg-slate-950/60 border-y border-slate-900 py-16 mt-12 w-full">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center text-center p-6 glass-card rounded-2xl border border-slate-900">
            <div className="w-14 h-14 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B] mb-5">
              <span className="material-symbols-outlined text-2xl font-light">verified_user</span>
            </div>
            <h4 className="text-lg font-serif text-slate-100 font-bold mb-2">Verified Owners</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              All vehicles on our platform are checked by mechanics and verified for insurance, fitness, and luxury standards.
            </p>
          </div>

          <div className="flex flex-col items-center text-center p-6 glass-card rounded-2xl border border-slate-900">
            <div className="w-14 h-14 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B] mb-5">
              <span className="material-symbols-outlined text-2xl font-light">account_balance_wallet</span>
            </div>
            <h4 className="text-lg font-serif text-slate-100 font-bold mb-2">Secure Escrow UPI</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Secure payments are held in escrow until the trip completion, ensuring total safety against cancellations.
            </p>
          </div>

          <div className="flex flex-col items-center text-center p-6 glass-card rounded-2xl border border-slate-900">
            <div className="w-14 h-14 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B] mb-5">
              <span className="material-symbols-outlined text-2xl font-light">support_agent</span>
            </div>
            <h4 className="text-lg font-serif text-slate-100 font-bold mb-2">24/7 Concierge</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Dedicated coordinators assist the chauffeur network and keep alignment with your wedding transit timeline.
            </p>
          </div>
        </div>
      </section>

      {/* BOOKING EXPERIENCE WIZARD */}
      {showWizard && (
        <div className="fixed inset-0 z-50 bg-[#07080a]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-[#F59E0B]/30 rounded-3xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#F59E0B]/1 to-transparent pointer-events-none"></div>

            {/* Header */}
            <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-slate-800">
              <div>
                <h4 className="font-serif text-[#F59E0B] text-lg font-bold">
                  {wizardStep === 1 ? t.step1 : t.step2}
                </h4>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans mt-0.5">
                  Reserving: {translateText(selectedCar.name, lang)} (₹{selectedCar.pricePer8Hours} total)
                </p>
              </div>
              <button 
                onClick={handleCloseWizard}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {paymentDone ? (
                <div className="text-center py-12 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center text-emerald-400 mb-6 animate-bounce">
                    <span className="material-symbols-outlined text-4xl">check_circle</span>
                  </div>
                  <h3 className="font-serif text-slate-100 text-2xl font-bold">{t.successTitle}</h3>
                  <p className="text-slate-400 text-sm mt-3 max-w-md">
                    {t.successSub}
                  </p>
                  
                  <div className="glass-card p-5 rounded-2xl border-l-4 border-l-emerald-400 text-left mt-8 w-full max-w-md">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">Booking Reference ID</p>
                    <p className="text-base font-bold text-slate-100 mt-0.5">{activeBookingId}</p>
                    <div className="h-[1px] bg-slate-800 my-3"></div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">Vehicle Reserved</p>
                    <p className="text-sm font-bold text-[#F59E0B] mt-0.5">{translateText(selectedCar.name, lang)}</p>
                  </div>

                  <button 
                    onClick={handleCloseWizard}
                    className="mt-8 bg-slate-800 hover:bg-slate-700 text-white font-sans font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-full transition-all"
                  >
                    {t.closeBtn}
                  </button>
                </div>
              ) : wizardStep === 1 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.fullName}</label>
                    <input 
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Hareshbhai Patel"
                      className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.phone}</label>
                    <input 
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.date}</label>
                    <input 
                      type="date"
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.selectDist}</label>
                    <select 
                      value={pickupDist}
                      onChange={(e) => setPickupDist(e.target.value)}
                      className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none cursor-pointer"
                    >
                      {dbState.districts.map(d => (
                        <option key={d.name} value={d.name}>{translateText(d.name, lang)}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.pickupDetails}</label>
                    <input 
                      type="text"
                      value={pickupAddr}
                      onChange={(e) => setPickupAddr(e.target.value)}
                      placeholder="Groom / Bride pickup home address"
                      className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.selectVenueDist}</label>
                    <select 
                      value={venueDist}
                      onChange={(e) => setVenueDist(e.target.value)}
                      className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none cursor-pointer"
                    >
                      {dbState.districts.map(d => (
                        <option key={d.name} value={d.name}>{translateText(d.name, lang)}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">{t.venueDetails}</label>
                    <input 
                      type="text"
                      value={venueAddr}
                      onChange={(e) => setVenueAddr(e.target.value)}
                      placeholder="Marriage venue, banquet hall or temple"
                      className="bg-slate-950 border border-slate-800 focus:border-[#F59E0B] rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none transition-all"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-6">
                  <p className="text-xs text-slate-400 text-center max-w-lg">
                    {t.paymentSub}
                  </p>

                  <div className="w-48 h-48 bg-slate-950 border border-[#F59E0B]/30 rounded-3xl p-3 relative flex items-center justify-center hologram-effect shadow-[0_0_30px_rgba(245,158,11,0.15)]">
                    <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#F59E0B]"></div>
                    <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#F59E0B]"></div>
                    <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#F59E0B]"></div>
                    <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#F59E0B]"></div>

                    <div className="w-36 h-36 bg-white p-2 rounded-xl flex flex-col justify-between">
                      <div className="grid grid-cols-3 gap-1 h-full w-full">
                        <div className="bg-slate-950 rounded"></div>
                        <div className="bg-slate-300 rounded"></div>
                        <div className="bg-slate-950 rounded"></div>
                        <div className="bg-slate-300 rounded"></div>
                        <div className="bg-slate-950 rounded"></div>
                        <div className="bg-slate-300 rounded"></div>
                        <div className="bg-slate-950 rounded"></div>
                        <div className="bg-slate-300 rounded"></div>
                        <div className="bg-slate-950 rounded"></div>
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">Payment Address</p>
                    <p className="text-sm font-bold text-[#F59E0B] mt-0.5">{dbState.settings.upiId}</p>
                    <p className="text-xs text-slate-300 mt-1 font-semibold">Amount to Pay: ₹{selectedCar.pricePer8Hours.toLocaleString()}</p>
                  </div>

                  <div 
                    onDragOver={handleDragOver}
                    onDrop={handleFileDrop}
                    className="w-full max-w-md border-2 border-dashed border-slate-800 hover:border-[#F59E0B]/50 rounded-2xl p-6 text-center bg-slate-950/40 cursor-pointer transition-colors relative"
                  >
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <span className="material-symbols-outlined text-[#F59E0B] text-3xl font-light">cloud_upload</span>
                    <p className="text-xs text-slate-400 mt-2 font-sans">{t.dragReceipt}</p>
                    
                    {receiptFile && (
                      <div className="mt-4 flex items-center justify-center gap-2 bg-[#F59E0B]/5 border border-[#F59E0B]/20 rounded-xl px-3 py-1.5 max-w-xs mx-auto">
                        <span className="material-symbols-outlined text-xs text-emerald-400">check</span>
                        <p className="text-[11px] text-slate-300 truncate font-semibold">{receiptFile.name}</p>
                      </div>
                    )}
                  </div>

                  {/* Refund Policy Card */}
                  <div className="w-full max-w-md bg-slate-950/80 border border-[#F59E0B]/20 rounded-2xl p-4 text-left flex flex-col gap-3 mt-4">
                    <div className="flex items-center gap-2 border-b border-slate-900 pb-2">
                      <span className="material-symbols-outlined text-[#F59E0B] text-base">policy</span>
                      <h5 className="font-serif text-[#F59E0B] text-xs font-bold uppercase tracking-wider">Refund Rules / રીફંડ અને રદ કરવાના નિયમો</h5>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10px] leading-relaxed">
                      {/* English Rules */}
                      <div className="flex flex-col gap-1.5 border-r border-slate-900/60 pr-3">
                        <span className="text-[#F59E0B] font-bold uppercase tracking-wider font-sans">English Terms:</span>
                        <p>1. **Cancellation**: 100% refund if cancelled 15+ days prior to wedding. 50% refund if cancelled 7-14 days prior. No refund within 7 days.</p>
                        <p>2. **Escrow Guarantee**: Payments are held in secure escrow. Settle-out occurs only after successful service delivery.</p>
                        <p>3. **Breakdown Cover**: In case of mechanical breakdown, a replacement car of equal/higher segment is provided, or a 100% full refund.</p>
                      </div>

                      {/* Gujarati Rules */}
                      <div className="flex flex-col gap-1.5 pl-1">
                        <span className="text-[#F59E0B] font-bold uppercase tracking-wider font-sans">ગુજરાતી નિયમો:</span>
                        <p>૧. **બુકિંગ રદ કરવા પર**: લગ્નના ૧૫ દિવસ પહેલા રદ કરવા પર ૧૦૦% રીફંડ. ૭-૧૪ દિવસ પહેલા ૫૦% રીફંડ. ૭ દિવસની અંદર રદ કરવા પર કોઈ રીફંડ મળશે નહીં.</p>
                        <p>૨. **એસ્ક્રો ગેરંટી**: ચુકવણી પ્લેટફોર્મના એસ્ક્રો ખાતામાં સુરક્ષિત રહે છે. પ્રસંગ પૂર્ણ થયા બાદ જ પૈસા માલિકને ટ્રાન્સફર થશે.</p>
                        <p>૩. **ગાડી બ્રેકડાઉન**: મુસાફરી દરમિયાન ટેકનિકલ ખામી સર્જાય તો સમાન શ્રેણીની બીજી ગાડી અથવા ૧૦૦% પૂરેપૂરું વળતર મળશે.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            {!paymentDone && (
              <div className="bg-slate-950/80 px-6 py-4 border-t border-slate-800 flex justify-between items-center">
                <button 
                  onClick={() => {
                    if (wizardStep === 2) setWizardStep(1);
                    else handleCloseWizard();
                  }}
                  className="bg-slate-900 border border-slate-800 hover:text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider font-sans transition-all active:scale-95"
                >
                  {wizardStep === 2 ? 'Back' : 'Cancel'}
                </button>

                <button 
                  onClick={wizardStep === 1 ? handleNextStep : handleConfirmPayment}
                  className="bg-gradient-to-tr from-[#B45309] to-[#F59E0B] hover:brightness-110 text-white font-sans font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-full transition-all active:scale-95 shadow-lg"
                >
                  {wizardStep === 1 ? t.nextPayment : t.confirmPay}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
