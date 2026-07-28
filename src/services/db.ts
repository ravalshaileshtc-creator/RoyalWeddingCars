// Royal Wedding Cars Gujarat - Database State & Synchronization Service

export interface Car {
  id: string;
  name: string;
  type: string; // e.g., 'Rolls-Royce', 'Maybach', 'Vintage', 'SUV'
  image: string;
  interiorImage: string;
  pricePer8Hours: number;
  specs: {
    engine: string;
    seating: string;
    color: string;
    features: string[];
  };
  ownerId: string;
  ownerName: string;
  status: 'Available' | 'Booked';
  rating: number;
  district: string; // Ahmedabad, Surat, Rajkot, etc.
}

export interface Booking {
  id: string;
  carId: string;
  carName: string;
  customerName: string;
  customerPhone: string;
  weddingDate: string;
  pickupLocation: string;
  destination: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'PAID' | 'REJECTED' | 'COMPLETED';
  amount: number;
  upiTransactionId?: string;
  receiptUrl?: string;
  timestamp: number;
}

export interface DistrictFleet {
  name: string;
  count: number;
  type: string;
}

export interface OwnerStats {
  id: string;
  name: string;
  phone: string;
  earnings: number;
  activeRentals: number;
}

export interface Settings {
  brandName: string;
  upiId: string;
  taxPercentage: number;
  currencySymbol: string;
  contactEmail: string;
  supportPhone: string;
}

export interface DBState {
  cars: Car[];
  bookings: Booking[];
  districts: DistrictFleet[];
  settings: Settings;
  owners: OwnerStats[];
}

// Initial mock state to seed the system
let localState: DBState = {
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

// SSE Client & Sync Logic
let onUpdateCallback: ((state: DBState) => void) | null = null;
let eventSource: EventSource | null = null;

export const initSync = (callback?: (state: DBState) => void) => {
  if (callback) {
    onUpdateCallback = callback;
  }
  
  if (eventSource) {
    eventSource.close();
  }

  // Connect to SSE server sync api
  eventSource = new EventSource('/api/sync/events');
  
  eventSource.onmessage = (event) => {
    try {
      const serverState = JSON.parse(event.data);
      if (serverState && (serverState.cars || serverState.bookings)) {
        localState = {
          ...localState,
          ...serverState
        };
        if (onUpdateCallback) {
          onUpdateCallback(localState);
        }
      }
    } catch (e) {
      console.error('SSE sync parse error:', e);
    }
  };

  eventSource.onerror = (err) => {
    console.warn('SSE connection disconnected. Operating in offline simulation mode.', err);
    if (onUpdateCallback) {
      onUpdateCallback(localState);
    }
  };
};

export const getDBState = (): DBState => {
  return localState;
};

// Update local state and sync back to Express server
export const updateDBState = async (newState: Partial<DBState>) => {
  localState = {
    ...localState,
    ...newState
  };

  if (onUpdateCallback) {
    onUpdateCallback(localState);
  }

  try {
    const res = await fetch('/api/sync/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(localState)
    });
    if (!res.ok) {
      console.error('Failed to sync state to server.');
    }
  } catch (err) {
    console.warn('Network sync failed. Saved to local browser context.', err);
  }
};

// Business Logic APIs
export const placeBooking = async (bookingData: Omit<Booking, 'id' | 'status' | 'timestamp'>) => {
  const newBooking: Booking = {
    ...bookingData,
    id: `book-${Date.now().toString().slice(-4)}`,
    status: 'PENDING_APPROVAL',
    timestamp: Date.now()
  };

  const updatedBookings = [newBooking, ...localState.bookings];
  
  const updatedCars = localState.cars.map(c => {
    if (c.id === bookingData.carId) {
      return { ...c, status: 'Booked' as const };
    }
    return c;
  });

  await updateDBState({
    bookings: updatedBookings,
    cars: updatedCars
  });

  return newBooking;
};

export const updateBookingStatus = async (bookingId: string, status: Booking['status']) => {
  const updatedBookings = localState.bookings.map(b => {
    if (b.id === bookingId) {
      return { ...b, status };
    }
    return b;
  });

  let updatedCars = localState.cars;
  const booking = localState.bookings.find(b => b.id === bookingId);
  if (booking && (status === 'REJECTED' || status === 'COMPLETED')) {
    updatedCars = localState.cars.map(c => {
      if (c.id === booking.carId) {
        return { ...c, status: 'Available' as const };
      }
      return c;
    });
  }

  await updateDBState({
    bookings: updatedBookings,
    cars: updatedCars
  });
};

export const uploadPaymentReceipt = async (bookingId: string, upiTxnId: string, receiptUrl: string) => {
  const updatedBookings = localState.bookings.map(b => {
    if (b.id === bookingId) {
      return { 
        ...b, 
        upiTransactionId: upiTxnId, 
        receiptUrl, 
        status: 'PAID' as const 
      };
    }
    return b;
  });

  await updateDBState({
    bookings: updatedBookings
  });
};

export const registerOwnerCar = async (carData: Omit<Car, 'id' | 'rating' | 'status'>) => {
  const newCar: Car = {
    ...carData,
    id: `car-custom-${Date.now().toString().slice(-4)}`,
    rating: 5.0,
    status: 'Available'
  };

  const updatedCars = [...localState.cars, newCar];
  
  const updatedOwners = localState.owners.map(o => {
    if (o.id === carData.ownerId) {
      return { ...o, activeRentals: o.activeRentals + 1 };
    }
    return o;
  });

  await updateDBState({
    cars: updatedCars,
    owners: updatedOwners
  });

  return newCar;
};
