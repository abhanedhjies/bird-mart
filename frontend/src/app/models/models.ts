// ============================================
// Data Models / Interfaces
// ============================================

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'buyer' | 'breeder' | 'admin';
  location?: string;
  latitude?: number;
  longitude?: number;
  verified?: boolean;
  created_at?: string;
}

export interface Bird {
  id: string;
  name: string;
  breed: string;
  description?: string;
  price: number;
  location?: string;
  latitude?: number;
  longitude?: number;
  seller_id: string;
  seller_name?: string;
  seller_verified?: boolean;
  seller_email?: string;
  seller_location?: string;
  image?: string;
  featured?: boolean;
  available?: boolean;
  created_at?: string;
}

export interface CartItem {
  id: string;
  bird_id: string;
  name: string;
  breed: string;
  price: number;
  image?: string;
  location?: string;
  quantity: number;
  seller_name?: string;
  created_at?: string;
}

export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: string;
  shipping_address?: string;
  payment_method?: string;
  payment_status?: string;
  items?: OrderItem[];
  created_at?: string;
}

export interface OrderItem {
  id: string;
  bird_id: string;
  quantity: number;
  price: number;
  bird_name?: string;
  bird_image?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface BirdsResponse {
  birds: Bird[];
  total: number;
  page: number;
  totalPages: number;
}
