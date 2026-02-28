export interface Order {
  id: string;
  coordinate: [number, number];
  address: string;
  status: string;
  date: string;
  time: string;
  name: string;
  phone: string;
}

export interface Location {
  coordinate: [number, number];
  title: string;
  id: string;
  status: string;
  date: string;
  time: string;
}

export interface LocationsResponse {
  success: boolean;
  date: string;
  status: string;
  time: string;
  count: number;
  locations: Order[];
}

export type DeliveryStatus = 'incomplete' | 'completed' | 'all';

export type Coordinate = [number, number];
