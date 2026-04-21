export type Requirement = 'family' | 'bachelor' | 'sublet';

export interface Features {
  lineGas: boolean;
  parking: boolean;
  wifi: boolean;
  generator: boolean;
  lift: boolean;
  emergencyExit: boolean;
}

export interface Room {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  location: string;
  rent: number;
  requirement: Requirement;
  features: Features;
  status: 'available' | 'booked';
  image_url?: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  role: 'owner' | 'renter' | 'admin';
  full_name: string;
  avatar_url?: string;
}

export interface Booking {
  id: string;
  room_id: string;
  renter_id: string;
  owner_id: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
  room?: Room;
  renter?: Profile;
}
