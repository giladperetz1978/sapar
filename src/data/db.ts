export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
}

export interface ProviderPaymentConfig {
  allowPrepay: boolean;
  bitUrl: string;
  payboxUrl: string;
}

export interface ProviderTabletAuth {
  username: string;
  password: string;
}

export interface Provider {
  id: string;
  name: string;
  category: 'hair' | 'nails' | 'eyebrows' | 'cosmetics' | 'laser';
  categoryHebrew: string;
  city: string;
  address: string;
  gps: {
    lat: number;
    lng: number;
  };
  phone: string;
  description: string;
  rating: number;
  reviewsCount: number;
  workingHours: {
    start: string; // e.g. "09:00"
    end: string;   // e.g. "19:00"
  };
  services: Service[];
  themeColor: string; // Hex for branding
  accentColor: string; // Highlight hex
  avatarUrl: string; // Or generated icon
  bannerUrl: string;
  payment: ProviderPaymentConfig;
  tabletAuth: ProviderTabletAuth;
}

export interface Appointment {
  id: string;
  providerId: string;
  clientName: string;
  clientPhone: string;
  serviceName: string;
  price: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  paymentMethod: 'business' | 'bit' | 'paybox';
  prepaymentStatus: 'not_required' | 'pending' | 'completed';
  paymentLinkUsed?: string;
  status: 'active' | 'cancelled';
  createdAt: string;
}

type ProviderWithOptionalSettings = Omit<Provider, 'payment' | 'tabletAuth'> & {
  payment?: Partial<ProviderPaymentConfig>;
  tabletAuth?: Partial<ProviderTabletAuth>;
};

function getDefaultProviderPayment(): ProviderPaymentConfig {
  return {
    allowPrepay: false,
    bitUrl: '',
    payboxUrl: '',
  };
}

function getDefaultTabletAuth(providerId: string): ProviderTabletAuth {
  return {
    username: providerId,
    password: '1234',
  };
}

function normalizeProvider(provider: ProviderWithOptionalSettings): Provider {
  return {
    ...provider,
    payment: {
      ...getDefaultProviderPayment(),
      ...(provider.payment ?? {}),
    },
    tabletAuth: {
      ...getDefaultTabletAuth(provider.id),
      ...(provider.tabletAuth ?? {}),
    },
  };
}

// Initial Mock Data
const INITIAL_PROVIDERS: Provider[] = [
  {
    id: 'barber-salon',
    name: 'מספרת אליקו - אמן השיער',
    category: 'hair',
    categoryHebrew: 'ספרות ועיצוב שיער',
    city: 'תל אביב',
    address: 'דיזנגוף 120, תל אביב',
    gps: { lat: 32.0782, lng: 34.7741 },
    phone: '052-1234567',
    description: 'עיצובי שיער מתקדמים, תספורות גברים ונשים, צבעים וגוונים בטכנולוגיה החדשנית ביותר.',
    rating: 4.9,
    reviewsCount: 124,
    workingHours: { start: '09:00', end: '20:00' },
    themeColor: '#7C3AED', // Violet Royal
    accentColor: '#F59E0B', // Gold Amber
    avatarUrl: '💇‍♂️',
    bannerUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    payment: {
      allowPrepay: true,
      bitUrl: '',
      payboxUrl: '',
    },
    tabletAuth: {
      username: 'barber-salon',
      password: '1234',
    },
    services: [
      { id: 'h1', name: 'תספורת גברים + עיצוב זקן', price: 90, duration: 30 },
      { id: 'h2', name: 'תספורת נשים ופן', price: 180, duration: 45 },
      { id: 'h3', name: 'צבע מלא וטיפול מזין', price: 250, duration: 90 },
      { id: 'h4', name: 'גוונים ועיצוב קצוות', price: 450, duration: 120 },
    ]
  },
  {
    id: 'mani-pedi-lounge',
    name: 'סטודיו אדווה - פדיקור ומניקור',
    category: 'nails',
    categoryHebrew: 'פדיקור מניקור ובניית ציפורניים',
    city: 'ראשון לציון',
    address: 'רוטשילד 45, ראשון לציון',
    gps: { lat: 31.9634, lng: 34.8045 },
    phone: '054-9876543',
    description: 'המומחים שלך לבניית ציפורניים בג׳ל, מניקור רוסי קפדני ופדיקור רפואי ברמה הגבוהה ביותר.',
    rating: 4.8,
    reviewsCount: 89,
    workingHours: { start: '10:00', end: '19:00' },
    themeColor: '#EC4899', // Pink Pearl
    accentColor: '#14B8A6', // Teal
    avatarUrl: '💅',
    bannerUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    payment: {
      allowPrepay: true,
      bitUrl: '',
      payboxUrl: '',
    },
    tabletAuth: {
      username: 'mani-pedi-lounge',
      password: '1234',
    },
    services: [
      { id: 'n1', name: 'מניקור ג׳ל מלא', price: 120, duration: 60 },
      { id: 'n2', name: 'בניית ציפורניים בג׳ל', price: 250, duration: 120 },
      { id: 'n3', name: 'פדיקור רפואי מלא', price: 180, duration: 75 },
      { id: 'n4', name: 'לק ג׳ל ברגליים', price: 100, duration: 40 },
    ]
  },
  {
    id: 'beauty-clinic',
    name: 'קליניקת יסמין - קוסמטיקה ולייזר',
    category: 'cosmetics',
    categoryHebrew: 'קוסמטיקאיות ולייזר',
    city: 'ירושלים',
    address: 'דרך יפו 210, ירושלים',
    gps: { lat: 31.7876, lng: 35.2023 },
    phone: '050-4443322',
    description: 'טיפולי פנים מתקדמים, פילינג, ניקוי עמוק והסרת שיער בלייזר בטכנולוגיית הקירור החדשנית ביותר.',
    rating: 4.7,
    reviewsCount: 154,
    workingHours: { start: '09:00', end: '18:00' },
    themeColor: '#059669', // Emerald Deep
    accentColor: '#F59E0B', // Amber
    avatarUrl: '🧴',
    bannerUrl: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    payment: {
      allowPrepay: true,
      bitUrl: '',
      payboxUrl: '',
    },
    tabletAuth: {
      username: 'beauty-clinic',
      password: '1234',
    },
    services: [
      { id: 'c1', name: 'טיפול פנים קלאסי ומפנק', price: 280, duration: 60 },
      { id: 'c2', name: 'פילינג חומצות לחידוש העור', price: 350, duration: 45 },
      { id: 'c3', name: 'לייזר גוף מלא (נשים)', price: 600, duration: 90 },
      { id: 'c4', name: 'לייזר אזור בודד (פנים/ידיים)', price: 150, duration: 30 },
    ]
  },
  {
    id: 'brows-shapers',
    name: 'האחיות מור - שפם גבות ועיצוב פנים',
    category: 'eyebrows',
    categoryHebrew: 'שפם גבות וטיפוח פנים',
    city: 'נתניה',
    address: 'הרצל 12, נתניה',
    gps: { lat: 32.3278, lng: 34.8568 },
    phone: '053-5556677',
    description: 'מתמחות בעיצוב גבות מותאם אישית למבנה הפנים, הרמת ריסים, ושימוש בחוט ושעווה עדינה.',
    rating: 4.9,
    reviewsCount: 202,
    workingHours: { start: '09:00', end: '19:00' },
    themeColor: '#D97706', // Copper Bronze
    accentColor: '#4F46E5', // Indigo
    avatarUrl: '👁️',
    bannerUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    payment: {
      allowPrepay: true,
      bitUrl: '',
      payboxUrl: '',
    },
    tabletAuth: {
      username: 'brows-shapers',
      password: '1234',
    },
    services: [
      { id: 'e1', name: 'עיצוב גבות מקצועי בחוט ופינצטה', price: 60, duration: 20 },
      { id: 'e2', name: 'עיצוב גבות + שפם', price: 80, duration: 30 },
      { id: 'e3', name: 'צביעת גבות בחינה', price: 50, duration: 15 },
      { id: 'e4', name: 'הרמת ריסים ועיבוי', price: 220, duration: 60 },
    ]
  },
  {
    id: 'laser-pro',
    name: 'טופ לייזר - סניף חיפה',
    category: 'laser',
    categoryHebrew: 'לייזר והסרת שיער',
    city: 'חיפה',
    address: 'שדרות הנשיא 88, חיפה',
    gps: { lat: 32.8130, lng: 34.9896 },
    phone: '04-8223344',
    description: 'מכון רפואי מתקדם להסרת שיער בלייזר לגברים ונשים. תוצאות מובטחות במחירים מדהימים.',
    rating: 4.6,
    reviewsCount: 75,
    workingHours: { start: '10:00', end: '21:00' },
    themeColor: '#0284C7', // Sky Deep Blue
    accentColor: '#E11D48', // Ruby Pink/Red
    avatarUrl: '⚡',
    bannerUrl: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    payment: {
      allowPrepay: true,
      bitUrl: '',
      payboxUrl: '',
    },
    tabletAuth: {
      username: 'laser-pro',
      password: '1234',
    },
    services: [
      { id: 'l1', name: 'הסרת שיער חצי גוף', price: 400, duration: 60 },
      { id: 'l2', name: 'הסרת שיער גוף מלא', price: 750, duration: 120 },
      { id: 'l3', name: 'מפגש לייזר - בית שחי + מפשעות', price: 180, duration: 30 },
    ]
  }
];

const STORAGE_KEYS = {
  PROVIDERS: 'sapar_providers',
  APPOINTMENTS: 'sapar_appointments',
};

// Helper functions for storage
export function getProviders(): Provider[] {
  const data = localStorage.getItem(STORAGE_KEYS.PROVIDERS);
  if (!data) {
    localStorage.setItem(STORAGE_KEYS.PROVIDERS, JSON.stringify(INITIAL_PROVIDERS));
    return INITIAL_PROVIDERS;
  }

  const parsed = JSON.parse(data) as ProviderWithOptionalSettings[];
  const normalized = parsed.map((provider) => normalizeProvider(provider));
  localStorage.setItem(STORAGE_KEYS.PROVIDERS, JSON.stringify(normalized));
  return normalized;
}

export function saveProviders(providers: Provider[]): void {
  localStorage.setItem(STORAGE_KEYS.PROVIDERS, JSON.stringify(providers));
}

export function addProvider(provider: Omit<Provider, 'id' | 'rating' | 'reviewsCount' | 'avatarUrl' | 'bannerUrl' | 'payment' | 'tabletAuth'> & {
  avatarUrl?: string,
  bannerUrl?: string,
  payment?: Partial<ProviderPaymentConfig>,
  tabletAuth?: Partial<ProviderTabletAuth>,
}): Provider {
  const providers = getProviders();
  const id = provider.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-א-ת]/g, '') + '-' + Date.now().toString().slice(-4);
  const newProvider: Provider = {
    ...provider,
    id,
    rating: 5.0,
    reviewsCount: 0,
    avatarUrl: provider.avatarUrl || '✨',
    bannerUrl: provider.bannerUrl || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    payment: {
      ...getDefaultProviderPayment(),
      ...(provider.payment ?? {}),
    },
    tabletAuth: {
      ...getDefaultTabletAuth(id),
      ...(provider.tabletAuth ?? {}),
    },
  };
  providers.push(newProvider);
  saveProviders(providers);
  return newProvider;
}

export function getAppointments(): Appointment[] {
  const data = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
  if (!data) {
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify([]));
    return [];
  }

  const parsed = JSON.parse(data) as Array<Partial<Appointment> & {
    id: string;
    providerId: string;
    clientName: string;
    clientPhone: string;
    serviceName: string;
    price: number;
    date: string;
    time: string;
    status: 'active' | 'cancelled';
    createdAt: string;
  }>;

  const normalized: Appointment[] = parsed.map((appointment) => ({
    ...appointment,
    paymentMethod: appointment.paymentMethod || 'business',
    prepaymentStatus: appointment.prepaymentStatus || 'not_required',
  } as Appointment));

  localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(normalized));
  return normalized;
}

export function saveAppointments(appointments: Appointment[]): void {
  localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
}

export function bookAppointment(appointment: Omit<Appointment, 'id' | 'createdAt' | 'status'>): Appointment {
  const appointments = getAppointments();
  const newAppointment: Appointment = {
    ...appointment,
    paymentMethod: appointment.paymentMethod || 'business',
    prepaymentStatus: appointment.prepaymentStatus || 'not_required',
    id: 'apt-' + Math.random().toString(36).substr(2, 9),
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  appointments.push(newAppointment);
  saveAppointments(appointments);
  return newAppointment;
}

export function updateAppointmentStatus(id: string, status: 'active' | 'cancelled'): void {
  const appointments = getAppointments();
  const index = appointments.findIndex(apt => apt.id === id);
  if (index !== -1) {
    appointments[index].status = status;
    saveAppointments(appointments);
  }
}

export function updateProviderSettings(
  providerId: string,
  updates: {
    payment?: Partial<ProviderPaymentConfig>;
    tabletAuth?: Partial<ProviderTabletAuth>;
  },
): Provider | null {
  const providers = getProviders();
  const index = providers.findIndex((provider) => provider.id === providerId);
  if (index === -1) {
    return null;
  }

  const current = providers[index];
  const updated: Provider = {
    ...current,
    payment: {
      ...current.payment,
      ...(updates.payment ?? {}),
    },
    tabletAuth: {
      ...current.tabletAuth,
      ...(updates.tabletAuth ?? {}),
    },
  };

  providers[index] = updated;
  saveProviders(providers);
  return updated;
}

// Calculate GPS distance (in km)
export function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return Number(d.toFixed(1));
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

// Billing Metrics
export interface BillingDetails {
  providerId: string;
  providerName: string;
  totalBookedCount: number; // Every booking regardless of status (active or cancelled)
  commissionOwed: number; // 1 NIS per booking
  activeCount: number;
  cancelledCount: number;
}

export function getBillingReports(): BillingDetails[] {
  const providers = getProviders();
  const appointments = getAppointments();
  
  return providers.map(p => {
    const providerAppointments = appointments.filter(apt => apt.providerId === p.id);
    const totalBookedCount = providerAppointments.length;
    const activeCount = providerAppointments.filter(apt => apt.status === 'active').length;
    const cancelledCount = providerAppointments.filter(apt => apt.status === 'cancelled').length;
    
    return {
      providerId: p.id,
      providerName: p.name,
      totalBookedCount,
      commissionOwed: totalBookedCount * 1.0, // 1 NIS per appointment
      activeCount,
      cancelledCount
    };
  });
}
