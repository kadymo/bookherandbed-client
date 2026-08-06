import {
  Hotel,
  Room,
  RoomType,
  Promotion,
  PromotionType,
  User,
  UserRole,
  Reservation,
  ReservationStatus,
} from '../models';

export const MOCK_PROMOTIONS: Promotion[] = [
  {
    id: 'promo-001',
    name: 'Desconto Crianças Pequenas',
    description: '15% de desconto para reservas com crianças menores de 5 anos.',
    type: PromotionType.CHILDREN_UNDER_5,
    discountValue: 15,
    isActive: true,
    startDate: '2026-01-01T00:00:00.000Z',
    endDate: '2026-12-31T23:59:59.000Z',
  },
  {
    id: 'promo-002',
    name: 'Desconto Grupo Grande',
    description: '20% de desconto para grupos a partir de 8 adultos.',
    type: PromotionType.LARGE_GROUP,
    discountValue: 20,
    isActive: true,
    startDate: '2026-01-01T00:00:00.000Z',
    endDate: '2026-12-31T23:59:59.000Z',
  },
  {
    id: 'promo-003',
    name: 'Especial de Feriado',
    description: '10% de desconto aplicado automaticamente durante feriados.',
    type: PromotionType.HOLIDAY,
    discountValue: 10,
    isActive: true,
    startDate: '2026-01-01T00:00:00.000Z',
    endDate: '2026-12-31T23:59:59.000Z',
  },
];

export const MOCK_HOTELS: Hotel[] = [
  {
    id: 'hotel-66a1f1a2b3c4d5e6f7a8b9c0',
    name: 'Grand Palace Resort & Spa',
    description:
      'Resort de luxo localizado à beira-mar na praia de Copacabana, oferecendo vista para o oceano, spa completo e gastronomia internacional.',
    zipCode: '22041-001',
    city: 'Rio de Janeiro',
    state: 'RJ',
    country: 'Brasil',
    location: {
      type: 'Point',
      coordinates: [-43.1729, -22.9694],
    },
    activePromotions: [MOCK_PROMOTIONS[0], MOCK_PROMOTIONS[1]],
    activeHolidays: [
      {
        id: 'holiday-001',
        name: 'Independência do Brasil',
        startDate: '2026-09-07T00:00:00.000Z',
        endDate: '2026-09-07T23:59:59.000Z',
      },
    ],
  },
  {
    id: 'hotel-66a1f1a2b3c4d5e6f7a8b9c1',
    name: 'Mountain Haven Suites',
    description: 'Hotel aconchegante na serra gaúcha com lareira nos quartos, café da manhã colonial e piscina aquecida.',
    zipCode: '95670-000',
    city: 'Gramado',
    state: 'RS',
    country: 'Brasil',
    location: {
      type: 'Point',
      coordinates: [-50.8764, -29.3746],
    },
    activePromotions: [MOCK_PROMOTIONS[2]],
    activeHolidays: [
      {
        id: 'holiday-002',
        name: 'Natal de Luz',
        startDate: '2026-12-24T00:00:00.000Z',
        endDate: '2026-12-25T23:59:59.000Z',
      },
    ],
  },
];

export const MOCK_ROOMS: Room[] = [
  // Quartos do Grand Palace Resort (hotel-66a1f1a2b3c4d5e6f7a8b9c0)
  {
    id: 'room-101',
    hotelId: 'hotel-66a1f1a2b3c4d5e6f7a8b9c0',
    name: 'Suíte Luxo Vista Mar',
    description: 'Suíte master com varanda privativa, cama king size e vista panorâmica para o mar.',
    type: RoomType.SUITE_1_BED,
    adultCapacity: 2,
    childcapacity: 1,
    pricePerNight: 450.0,
  },
  {
    id: 'room-102',
    hotelId: 'hotel-66a1f1a2b3c4d5e6f7a8b9c0',
    name: 'Suíte Familiar Premium',
    description: 'Acomodação ampla composta por 1 suíte de casal e 1 cama de solteiro extra.',
    type: RoomType.SUITE_1_BED_PLUS_ONE,
    adultCapacity: 3,
    childcapacity: 2,
    pricePerNight: 620.0,
  },
  {
    id: 'room-103',
    hotelId: 'hotel-66a1f1a2b3c4d5e6f7a8b9c0',
    name: 'Quarto Executivo Simples',
    description: 'Quarto aconchegante com 1 cama de solteiro, mesa de trabalho e ar-condicionado.',
    type: RoomType.SIMPLE_1_BED,
    adultCapacity: 1,
    childcapacity: 0,
    pricePerNight: 280.0,
  },

  // Quartos do Mountain Haven Suites (hotel-66a1f1a2b3c4d5e6f7a8b9c1)
  {
    id: 'room-201',
    hotelId: 'hotel-66a1f1a2b3c4d5e6f7a8b9c1',
    name: 'Chalé Master com Lareira',
    description: 'Chalé rústico com lareira ecológica, banheira de hidromassagem e vista para a floresta.',
    type: RoomType.SUITE_1_BED,
    adultCapacity: 2,
    childcapacity: 1,
    pricePerNight: 550.0,
  },
  {
    id: 'room-202',
    hotelId: 'hotel-66a1f1a2b3c4d5e6f7a8b9c1',
    name: 'Quarto Triplo das Serras',
    description: 'Acomodação ideal para grupos ou famílias com 3 camas de solteiro modulares.',
    type: RoomType.SIMPLE_3_BED,
    adultCapacity: 3,
    childcapacity: 1,
    pricePerNight: 480.0,
  },
  {
    id: 'room-203',
    hotelId: 'hotel-66a1f1a2b3c4d5e6f7a8b9c1',
    name: 'Quarto Duplo Standard',
    description: 'Acomodação confortável com 2 camas de solteiro e aquecimento central.',
    type: RoomType.SIMPLE_2_BED,
    adultCapacity: 2,
    childcapacity: 0,
    pricePerNight: 350.0,
  },
];

export const MOCK_USERS: User[] = [
  {
    id: 'user-001',
    username: 'admin',
    email: 'admin@example.com',
    role: UserRole.ADMIN,
  },
  {
    id: 'user-002',
    username: 'user',
    email: 'user@example.com',
    role: UserRole.USER,
  },
];

export const MOCK_RESERVATIONS: Reservation[] = [
  {
    id: 'res-001',
    userId: 'user-002',
    hotelId: 'hotel-66a1f1a2b3c4d5e6f7a8b9c0',
    roomIds: ['room-101'],
    startDate: '2026-09-01T14:00:00.000Z',
    endDate: '2026-09-05T12:00:00.000Z',
    status: ReservationStatus.BUSY,
    baseCost: 1800.0,
    discountAmount: 270.0,
    totalCost: 1530.0,
    adultCount: '2',
    childCount: '1',
    appliedPromotion: {
      promotionId: 'promo-001',
      name: 'Desconto Crianças Pequenas',
      type: PromotionType.CHILDREN_UNDER_5,
      discountValue: 15,
    },
  },
];
