import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const PORT = process.env.PORT || 3000;

// Initialize mock database state for wedding car rental
let dbState = {
  cars: [
    {
      id: 'car-rr-phantom',
      name: 'Rolls-Royce Phantom VIII',
      type: 'Rolls-Royce',
      image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800',
      pricePer8Hours: 75000,
      specs: {
        engine: '6.75L twin-turbo V12',
        seating: '4 Seats (Rear Suite)',
        color: 'Royal Maroon & Gold Dual Tone',
        features: ['Starlight Headliner', 'Rear Champagne Fridge', 'Plush Lambswool Carpets', 'Flower Garlands Included']
      },
      ownerId: 'owner-vip-transit',
      ownerName: 'Gujarat Royal Transports',
      status: 'Available',
      rating: 4.9,
      district: 'Ahmedabad'
    },
    {
      id: 'car-merc-maybach',
      name: 'Mercedes-Maybach S-Class',
      type: 'Mercedes Maybach',
      image: 'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1616422285623-13ff0162193c?w=800',
      pricePer8Hours: 55000,
      specs: {
        engine: '4.0L V8 Biturbo with EQ Boost',
        seating: '4 Seats (First Class Cabin)',
        color: 'Obsidian Black Metallic',
        features: ['Executive Reclining Seats', 'Hot Stone Massage', 'Burmester 4D Sound', 'Signature Wedding Decor']
      },
      ownerId: 'owner-vip-transit',
      ownerName: 'Gujarat Royal Transports',
      status: 'Available',
      rating: 4.8,
      district: 'Surat'
    },
    {
      id: 'car-vintage-bentley',
      name: 'Vintage Bentley Mark VI (1952)',
      type: 'Vintage',
      image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
      pricePer8Hours: 45000,
      specs: {
        engine: '4.6L Straight-Six Heritage Engine',
        seating: '4 Seats (Classic Leather)',
        color: 'Imperial Ivory White',
        features: ['Teak Wood Dashboard', 'Heritage Chrome Grille', 'Classic White-Wall Tires', 'Red Carpet Aisle Entry']
      },
      ownerId: 'owner-heritage-ride',
      ownerName: 'Kathiawar Classic Motors',
      status: 'Available',
      rating: 5.0,
      district: 'Rajkot'
    },
    {
      id: 'car-bmw-7',
      name: 'BMW 7 Series LCI',
      type: 'BMW 7 Series',
      image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800',
      pricePer8Hours: 40000,
      specs: {
        engine: '3.0L Turbo Inline-6',
        seating: '5 Seats (Luxury Lounge)',
        color: 'Mineral White Metallic',
        features: ['Sky Lounge Panoramic Roof', 'Ambient Lighting', 'Rear Theater Screen', 'Premium Satin Ribbons']
      },
      ownerId: 'owner-express-rentals',
      ownerName: 'Vardhaman Luxury Fleet',
      status: 'Available',
      rating: 4.7,
      district: 'Vadodara'
    },
    {
      id: 'car-audi-a8',
      name: 'Audi A8 L Horch Edition',
      type: 'Audi A8',
      image: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800',
      pricePer8Hours: 38000,
      specs: {
        engine: '3.0L V6 Turbo TFSI',
        seating: '4 Seats (Lounge Seating)',
        color: 'Sartorial Grey Metallic',
        features: ['Matrix LED Headlights', 'Rear Seat Entertainment', 'Double Glazed Windows', 'Fresh Jasmine Aromatherapy']
      },
      ownerId: 'owner-express-rentals',
      ownerName: 'Vardhaman Luxury Fleet',
      status: 'Available',
      rating: 4.6,
      district: 'Ahmedabad'
    },
    {
      id: 'car-jag-xf',
      name: 'Jaguar XF Luxury Sport',
      type: 'Jaguar',
      image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800',
      pricePer8Hours: 30000,
      specs: {
        engine: '2.0L Turbocharged Petrol',
        seating: '5 Seats (Ebony Leather)',
        color: 'Fuji White',
        features: ['JaguarDrive Selector', 'Meridian Sound System', 'Red Rose Hood Garland', 'Sporty Chrome Exhausts']
      },
      ownerId: 'owner-heritage-ride',
      ownerName: 'Kathiawar Classic Motors',
      status: 'Booked',
      rating: 4.7,
      district: 'Surat'
    },
    {
      id: 'car-range-rover',
      name: 'Range Rover Autobiography LWB',
      type: 'Range Rover',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1616422285623-13ff0162193c?w=800',
      pricePer8Hours: 60000,
      specs: {
        engine: '4.4L Twin-Turbo V8',
        seating: '5 Seats (Semi-Aniline Leather)',
        color: 'Champagne Satin Gold',
        features: ['All-Wheel Drive command', 'Power Gesture Tailgate', 'Cabin Air Purification', 'VIP Escort Package']
      },
      ownerId: 'owner-vip-transit',
      ownerName: 'Gujarat Royal Transports',
      status: 'Available',
      rating: 4.9,
      district: 'Gandhinagar'
    },
    {
      id: 'car-toyota-fortuner',
      name: 'Toyota Fortuner Legender',
      type: 'Toyota Fortuner',
      image: 'https://images.unsplash.com/photo-1621007947382-cc34aa8668c2?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800',
      pricePer8Hours: 20000,
      specs: {
        engine: '2.8L Diesel Turbo',
        seating: '7 Seats (Dual Tone Black-Maroon)',
        color: 'Pearl White with Black Roof',
        features: ['Rugged Styling', 'Sequential Turn Indicators', 'Massive Road Presence', 'Traditional Ribbon Bows']
      },
      ownerId: 'owner-express-rentals',
      ownerName: 'Vardhaman Luxury Fleet',
      status: 'Available',
      rating: 4.5,
      district: 'Bhavnagar'
    },
    {
      id: 'car-thar',
      name: 'Mahindra Thar Convertible 4x4',
      type: 'Mahindra Thar',
      image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800',
      pricePer8Hours: 15000,
      specs: {
        engine: '2.0L mStallion TGDi Petrol',
        seating: '4 Seats (Open Top)',
        color: 'Rocky Beige Metallic',
        features: ['Convertible Open Top', 'Off-road 4WD setup', 'Premium Flower Vine Decor', 'Perfect Bride & Groom Entry']
      },
      ownerId: 'owner-thar-adventure',
      ownerName: 'Saurashtra Adventure Rides',
      status: 'Available',
      rating: 4.8,
      district: 'Anand'
    },
    {
      id: 'car-vintage-open',
      name: 'Vintage Ford Model A Roadster (1930)',
      type: 'Vintage Open Cars',
      image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800',
      interiorImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
      pricePer8Hours: 50000,
      specs: {
        engine: '3.3L Vintage Inline-4',
        seating: '2 Seats (Coupe Rumble Seat)',
        color: 'Royal Crimson Red & Gold',
        features: ['Open-air Roadster Cabin', 'Vintage Brass Bugle Horn', 'Wood Spoke Wheels', 'Ideal for Groom Baraat Entry']
      },
      ownerId: 'owner-heritage-ride',
      ownerName: 'Kathiawar Classic Motors',
      status: 'Available',
      rating: 4.9,
      district: 'Kutch'
    }
  ],
  bookings: [
    {
      id: 'book-1001',
      carId: 'car-jag-xf',
      carName: 'Jaguar XF Luxury Sport',
      customerName: 'Haresh Patel',
      customerPhone: '9876543210',
      weddingDate: '2026-11-20',
      pickupLocation: 'Vastrapur, Ahmedabad',
      destination: 'Karnavati Club, SG Highway, Ahmedabad',
      status: 'PAID',
      amount: 30000,
      upiTransactionId: 'TXN-982173491823',
      receiptUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60',
      timestamp: Date.now() - 3 * 24 * 60 * 60 * 1000
    },
    {
      id: 'book-1002',
      carId: 'car-vintage-bentley',
      carName: 'Vintage Bentley Mark VI (1952)',
      customerName: 'Jignesh Shah',
      customerPhone: '9922334455',
      weddingDate: '2026-12-05',
      pickupLocation: 'Kalawad Road, Rajkot',
      destination: 'Sayaji Palace Grounds, Rajkot',
      status: 'PENDING_APPROVAL',
      amount: 45000,
      upiTransactionId: 'TXN-382910394812',
      receiptUrl: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=100&auto=format&fit=crop&q=60',
      timestamp: Date.now() - 6 * 60 * 60 * 1000
    }
  ],
  districts: [
    { name: 'Ahmedabad', count: 32, type: 'Premium Sedans' },
    { name: 'Surat', count: 18, type: 'Luxury Coupes' },
    { name: 'Rajkot', count: 12, type: 'Vintage Classics' },
    { name: 'Vadodara', count: 15, type: 'VIP Limos' },
    { name: 'Gandhinagar', count: 8, type: 'Modern Sedans' },
    { name: 'Kutch', count: 6, type: 'Heritage Open Cars' },
    { name: 'Bhavnagar', count: 7, type: 'Luxury SUVs' },
    { name: 'Anand', count: 10, type: 'Baraat Convertibles' }
  ],
  settings: {
    brandName: 'Royal Wedding Cars Gujarat',
    upiId: 'royalwedcars@ybl',
    taxPercentage: 0,
    currencySymbol: '₹',
    contactEmail: 'concierge@royalweddingcarsgujarat.com',
    supportPhone: '+91 79 4001 9800'
  },
  owners: [
    {
      id: 'owner-vip-transit',
      name: 'Gujarat Royal Transports',
      phone: '9825012345',
      earnings: 285000,
      activeRentals: 4
    },
    {
      id: 'owner-heritage-ride',
      name: 'Kathiawar Classic Motors',
      phone: '9426098765',
      earnings: 135000,
      activeRentals: 2
    },
    {
      id: 'owner-express-rentals',
      name: 'Vardhaman Luxury Fleet',
      phone: '9909012345',
      earnings: 78000,
      activeRentals: 1
    }
  ]
};

// SSE Client list
let sseClients: any[] = [];

// Send update to all SSE clients
function broadcastUpdate() {
  const payload = JSON.stringify(dbState);
  sseClients.forEach(client => {
    client.res.write(`data: ${payload}\n\n`);
  });
}

const app = express();

app.use(cors());
app.use(express.json());

// Real-time synchronization SSE connection
app.get('/api/sync/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  res.write(`data: ${JSON.stringify(dbState)}\n\n`);
  
  const client = { id: Date.now(), res };
  sseClients.push(client);
  
  req.on('close', () => {
    sseClients = sseClients.filter(c => c.id !== client.id);
  });
});

// API to update db state
app.post('/api/sync/update', (req, res) => {
  const { cars, bookings, districts, settings, owners } = req.body;
  
  if (cars) dbState.cars = cars;
  if (bookings) dbState.bookings = bookings;
  if (districts) dbState.districts = districts;
  if (settings) dbState.settings = settings;
  if (owners) dbState.owners = owners;
  
  broadcastUpdate();
  res.json({ success: true });
});

// Google Gemini AI chat draft booking declaration
const draftBookingDeclaration = {
  name: 'draftBooking',
  description: 'Draft a wedding car booking reservation for the customer. Use this when the customer specifies which luxury vehicle they wish to rent, and provides booking details (name, date, pickup, destination).',
  parameters: {
    type: 'OBJECT',
    properties: {
      carName: {
        type: 'STRING',
        description: 'The exact name or brand of the vehicle requested (e.g. "Rolls-Royce Phantom VIII", "Vintage Bentley Mark VI (1952)", "Mercedes-Maybach S-Class", "Mahindra Thar Convertible 4x4").'
      },
      customerName: {
        type: 'STRING',
        description: 'Name of the primary customer booking the transit.'
      },
      weddingDate: {
        type: 'STRING',
        description: 'The calendar date of the wedding (e.g. YYYY-MM-DD).'
      },
      pickupLocation: {
        type: 'STRING',
        description: 'The startup pickup location in Gujarat (city or specific address).'
      },
      destination: {
        type: 'STRING',
        description: 'The destination wedding hall or venue in Gujarat.'
      }
    },
    required: ['carName', 'customerName', 'weddingDate', 'pickupLocation', 'destination']
  }
};

function executeDraftBooking(args: any) {
  const { carName, customerName, weddingDate, pickupLocation, destination } = args;
  
  const matchedCar = dbState.cars.find(c => 
    c.name.toLowerCase() === carName.toLowerCase() || 
    c.name.toLowerCase().includes(carName.toLowerCase())
  );

  if (!matchedCar) {
    return { success: false, error: `Luxury vehicle "${carName}" was not found in our active fleet.` };
  }

  if (matchedCar.status === 'Booked') {
    return { success: false, error: `"${matchedCar.name}" is already booked on our calendar. Please select another classic.` };
  }

  const baseFare = matchedCar.pricePer8Hours;
  const newBooking = {
    id: `book-${Date.now().toString().slice(-4)}`,
    carId: matchedCar.id,
    carName: matchedCar.name,
    customerName,
    customerPhone: '9999999999',
    weddingDate,
    pickupLocation,
    destination,
    status: 'PENDING_APPROVAL' as const,
    amount: baseFare,
    timestamp: Date.now()
  };

  dbState.bookings.unshift(newBooking);
  
  dbState.cars = dbState.cars.map(c => {
    if (c.id === matchedCar.id) {
      return { ...c, status: 'Booked' as const };
    }
    return c;
  });

  broadcastUpdate();
  return { success: true, bookingId: newBooking.id, amount: baseFare };
}

// Google Gemini AI chat endpoint
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;
  
  const fleetContext = dbState.cars
    .map(car => `- **${car.name}** (Type: ${car.type}, Price: ${dbState.settings.currencySymbol}${car.pricePer8Hours} per 8 Hrs, Status: ${car.status}): ${car.specs.engine}, ${car.specs.seating}, Color: ${car.specs.color}. Special Features: ${car.specs.features.join(', ')}`)
    .join('\n');

  const systemPrompt = `You are the warm, highly esteemed, and extremely polite Royal Concierge at "${dbState.settings.brandName}". 
We provide ultra-luxury wedding car rentals across Gujarat (serving Ahmedabad, Surat, Vadodara, Rajkot, Bhavnagar, Anand, Kutch, Gandhinagar).

Here is our elite wedding fleet catalog:
${fleetContext}

Guidelines:
1. Speak with imperial politeness, welcoming the guests and offering recommendations to make their wedding day truly majestic!
2. Answer queries on pricing (all prices in INR), car colors, features, seating configurations, or specific wedding entry options (e.g. recommend the Convertible Vintage Roadster or Mahindra Thar for groom entry, Rolls-Royce or Maybach for bridal pickup).
3. If the customer is interested in reserving a car and provides their details (car name, their name, wedding date, pickup address, wedding hall), invoke the "draftBooking" tool immediately to record their reservation!
4. Be brief, formatted with neat markdown, and use elegant, warm emojis (👑, 🚗, 💐, ✨).`;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('No GEMINI_API_KEY found, using mock concierge response.');
    const userMsg = message.toLowerCase();
    let reply = '';
    
    if (userMsg.includes('hello') || userMsg.includes('hi') || userMsg.includes('hey')) {
      reply = `👑 **Pranam! Welcome to Royal Wedding Cars Gujarat.** 👑\n\nI am your dedicated Wedding Transit Concierge. It is my absolute honor to assist you in selecting the perfect chariot for your wedding celebrations. \n\nWould you prefer a modern masterpiece like the **Rolls-Royce Phantom VIII** 🚗, or does your heart lean towards a timeless vintage beauty like our **1952 Vintage Bentley** 🌟? Let me know how I can elevate your ceremony!`;
    } else if (userMsg.includes('price') || userMsg.includes('cost') || userMsg.includes('rate') || userMsg.includes('rent')) {
      reply = `✨ **Imperial Fleet Rental Tariff (per 8-Hour Block):** ✨\n\n• **Rolls-Royce Phantom VIII**: ₹75,000\n• **Mercedes-Maybach S-Class**: ₹55,000\n• **Vintage Bentley (1952)**: ₹45,000\n• **Range Rover Autobiography**: ₹60,000\n• **Mahindra Thar Convertible**: ₹15,000\n\nAll rentals include professional chauffeur services, fuel, and standard royal floral decorations! Which fleet matches your wedding theme?`;
    } else if (userMsg.includes('vintage') || userMsg.includes('classic') || userMsg.includes('old')) {
      reply = `💐 **Timeless Classics for a Royal Entry** 💐\n\nWe offer two spectacular heritage options:\n1. **Vintage Bentley Mark VI (1952)** in Ivory White (₹45,000) - beautiful for the bride & groom.\n2. **Vintage Ford Model A Roadster (1930)** in Crimson Red & Gold (₹50,000) - an open-air convertible that makes the Groom's *Baraat* entry truly unforgettable!\n\nWould you like me to reserve one of these heritage cars for your date?`;
    } else if (userMsg.includes('book') || userMsg.includes('reserve') || userMsg.includes('rent')) {
      const mockBookingResult = executeDraftBooking({
        carName: 'Rolls-Royce Phantom VIII',
        customerName: 'Guest of Honor',
        weddingDate: '2026-11-22',
        pickupLocation: 'Vastrapur, Ahmedabad',
        destination: 'Royal Palace, Ahmedabad'
      });
      if (mockBookingResult.success) {
        reply = `🚗 **Reservation Drafted via Concierge!** 🚗\n\nI have drafted a booking for the prestigious **Rolls-Royce Phantom VIII** (₹75,000) for **Guest of Honor** on **2026-11-22**. You can view the checkout portal, make the UPI transfer, and upload your receipt to secure your booking instantly!`;
      } else {
        reply = `I would love to help you draft your booking, but: ${mockBookingResult.error}`;
      }
    } else {
      reply = `It would be my absolute pleasure to assist with your wedding transit schedule! We serve all major districts in Gujarat, from Ahmedabad to Kutch. Tell me: are you planning a grand traditional entry, or looking for premium executive transit for VIP guests? 👑`;
    }
    
    setTimeout(() => {
      res.json({ reply });
    }, 800);
    return;
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      tools: [{ functionDeclarations: [draftBookingDeclaration] }]
    });
    
    const contents = history.map((h: any) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }]
    }));
    
    contents.push({
      role: 'user',
      parts: [{ text: `${systemPrompt}\n\nUser request: ${message}` }]
    });

    const result = await model.generateContent({ contents });
    const response = result.response;
    
    const replyText = typeof response.text === 'function' ? response.text() : ((response as any).text || '');
    const functionCalls = typeof response.functionCalls === 'function' ? response.functionCalls() : ((response as any).functionCalls || []);

    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls[0];
      if (call.name === 'draftBooking') {
        const args = call.args as any;
        const bookingResult = executeDraftBooking(args);
        
        if (bookingResult.success) {
          res.json({
            reply: `🚗 **Royal Booking Created!** 🚗\n\nI have successfully drafted a booking for **${args.carName}** for the auspicious date of **${args.weddingDate}**.\n\n- **Client**: ${args.customerName}\n- **Pickup**: ${args.pickupLocation}\n- **Venue**: ${args.destination}\n- **Tariff**: ${dbState.settings.currencySymbol}${bookingResult.amount}\n\nPlease proceed to the Booking wizard to complete your secure UPI payment!`,
            bookingDrafted: true
          });
        } else {
          res.json({
            reply: `⚠️ I attempted to draft a booking, but: ${bookingResult.error}. Please adjust the vehicle name or date!`
          });
        }
        return;
      }
    }

    res.json({ reply: replyText || "My apologies, but my connection momentarily wavered. How else may I assist you with your luxury transportation search?" });
  } catch (error: any) {
    console.error('Gemini AI API Error:', error);
    res.status(500).json({ error: 'Failed to generate wedding car advice.' });
  }
});

// Setup Vite dev server or serve static production bundle
const isProduction = process.env.NODE_ENV === 'production' || fs.existsSync(path.resolve(rootDir, 'dist'));

if (!isProduction) {
  createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  }).then(vite => {
    app.use(vite.middlewares);
  }).catch(err => {
    console.error('Vite dev server failed to start:', err);
  });
} else {
  app.use(express.static(path.resolve(rootDir, 'dist')));
  app.get('*all', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.resolve(rootDir, 'dist/index.html'));
  });
}

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Royal Wedding Cars Gujarat backend server running at http://localhost:${PORT}`);
  });
}

export default app;
