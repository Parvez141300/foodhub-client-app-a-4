export interface IRider {
  id: string;
  name: string;
  phone: string;
  is_online: boolean;
  is_active: boolean;
  current_load: number;
  max_load: number;
  rating: number;
  total_delivered: number;
  user_id: string | null;
}

export interface IRiderLocation {
  id: string;
  rider_id: string;
  latitude: number;
  longitude: number;
  last_updated: Date;

  // Relations
  rider?: IRider;
}