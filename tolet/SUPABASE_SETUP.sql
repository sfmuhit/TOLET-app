/*
  TOLET DATABASE SCHEMA
  Copy and paste this into your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)
*/

-- 1. Create Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'renter' CHECK (role IN ('renter', 'owner', 'admin')),
  avatar_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create Rooms table
CREATE TABLE rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT NOT NULL,
  rent NUMERIC NOT NULL,
  requirement TEXT CHECK (requirement IN ('family', 'bachelor', 'sublet')),
  features JSONB DEFAULT '{
    "lineGas": false,
    "parking": false,
    "wifi": false,
    "generator": false,
    "lift": false,
    "emergencyExit": false
  }'::jsonb,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'booked')),
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create Bookings table
CREATE TABLE bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  renter_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Set up Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- 5. Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own profiles" ON profiles FOR UPDATE USING (auth.uid() = id);

-- 6. Rooms Policies
CREATE POLICY "Rooms are viewable by everyone" ON rooms FOR SELECT USING (true);
CREATE POLICY "Owners can insert their own rooms" ON rooms FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their own rooms" ON rooms FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their own rooms" ON rooms FOR DELETE USING (auth.uid() = owner_id);
CREATE POLICY "Admins can do everything on rooms" ON rooms FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 7. Bookings Policies
CREATE POLICY "Bookings viewable by owner and renter" ON bookings FOR SELECT USING (
  auth.uid() = renter_id OR auth.uid() = owner_id
);
CREATE POLICY "Renters can create bookings" ON bookings FOR INSERT WITH CHECK (
  auth.uid() = renter_id
);
CREATE POLICY "Owners can update booking status" ON bookings FOR UPDATE USING (
  auth.uid() = owner_id
);

-- 8. Trigger for automatic profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', 'renter');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: You might need to manually set the first user as admin in the SQL editor:
-- UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
