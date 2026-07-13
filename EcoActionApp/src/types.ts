export type Event = {
  id: string;
  title: string;
  description: string;
  city: string;
  location: string;
  date: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  organizerName: string;
  totalWasteKg: number;
  participantsCount: number;
  isFeatured: boolean;
  createdAt: string;
};

export type Participant = {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  points: number;
  createdAt: string;
};

export type Reward = {
  id: string;
  partnerId: string;
  partnerName: string;
  title: string;
  description: string;
  pointsCost: number;
  stock: number;
  createdAt: string;
};

export type Redemption = {
  id: string;
  rewardId: string;
  rewardTitle: string;
  userEmail: string;
  pointsSpent: number;
  status: string;
  createdAt: string;
};

export type UserPoints = {
  earned: number;
  spent: number;
  balance: number;
};