import { useEffect, useRef, useState } from 'react';
import { type DBState, type Car, placeBooking, uploadPaymentReceipt } from '../services/db';
import confetti from 'canvas-confetti';

interface CustomerDashboardProps {
  dbState: DBState;
  lang: 'EN' | 'GUJ' | 'HIN';
  initialOpenWizard?: boolean;
  onOpenBooking: () => void;
}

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
      routeLine: 'Route Line Generated on Gujarat Map'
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
      routeLine: 'ગુજરાત મેપ પર રૂટ લાઇન તૈયાર છે'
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
      mapTitle: 'शाही नेटवर्क कवरेज',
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
      routeLine: 'गुजरात मानचित्र पर मार्ग रेखा तैयार है'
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
      { name: 'Ahmedabad', x: 0.4, z: 0.1, count: 32 },
      { name: 'Surat', x: 0.9, z: 1.2, count: 18 },
      { name: 'Rajkot', x: -0.8, z: 0.3, count: 12 },
      { name: 'Vadodara', x: 0.8, z: 0.5, count: 15 },
      { name: 'Gandhinagar', x: 0.5, z: -0.2, count: 8 },
      { name: 'Kutch', x: -1.6, z: -0.6, count: 6 },
      { name: 'Bhavnagar', x: -0.1, z: 0.8, count: 7 },
      { name: 'Anand', x: 0.6, z: 0.3, count: 10 }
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
                alt={car.name}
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
                <h4 className="font-serif font-bold text-slate-100 text-sm truncate">{car.name}</h4>
                <p className="text-slate-400 text-xs mt-0.5 font-sans">{car.type} • {car.district}</p>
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
              alt={selectedCar.name}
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
              <h4 className="font-serif text-lg font-bold text-slate-100">{selectedCar.name}</h4>
              <p className="text-slate-400 text-xs mt-0.5 font-sans">
                {selectedCar.specs.engine} • {selectedCar.specs.seating} • {selectedCar.specs.color}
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
            <p className="text-base font-bold text-slate-200 mt-1 font-serif">{selectedCar.specs.engine}</p>
          </div>
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.specsSeating}</p>
            <p className="text-base font-bold text-slate-200 mt-1 font-serif">{selectedCar.specs.seating}</p>
          </div>
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">{t.specsColor}</p>
            <p className="text-base font-bold text-slate-200 mt-1 font-serif">{selectedCar.specs.color}</p>
          </div>
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-[#F59E0B]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-sans">Fleet Owner Partner</p>
            <p className="text-base font-bold text-slate-200 mt-1 font-serif">{selectedCar.ownerName}</p>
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
                ✨ {feat}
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
                <h5 className="font-serif text-[#F59E0B] font-bold text-sm">{dist.name}</h5>
                <p className="text-xs text-slate-400 mt-0.5">{dist.count} Cars ({dist.type})</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3D Map Canvas Box */}
        <div className="lg:col-span-7 glass-card rounded-3xl overflow-hidden h-[450px] border border-[#F59E0B]/15 relative">
          <div ref={mapCanvasContainer} className="w-full h-full bg-slate-950/20"></div>

          <div className="absolute bottom-4 left-4 z-10 glass-card p-4 rounded-xl border border-[#F59E0B]/20">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans">Selected District</p>
            <p className="text-base font-serif font-bold text-slate-100 mt-0.5">{activeDistrict}</p>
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

          <div className="flex flex-col items-center text-center p-6 glass-card rounded-2xl border-slate-900">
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
                  Reserving: {selectedCar.name} (₹{selectedCar.pricePer8Hours} total)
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
                    <p className="text-sm font-bold text-[#F59E0B] mt-0.5">{selectedCar.name}</p>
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
                        <option key={d.name} value={d.name}>{d.name}</option>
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
                        <option key={d.name} value={d.name}>{d.name}</option>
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
