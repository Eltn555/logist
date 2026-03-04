export interface Order {
  id: string;
  coordinate: [number, number];
  address: string;
  status: string;
  date: string;
  time: string;
  client: string;
  reciever: string;
  product: string;
}

export interface LocationsResponse {
  success: boolean;
  date: string;
  status: string;
  time: string;
  count: number;
  allDeliveries: number;
  allCompletedDeliveries: number;
  allIncompleteDeliveries: number;
  locations: Order[];
  deliveries: Order[];
}

export type DeliveryStatus = 'incomplete' | 'completed' | 'all';

export type Coordinate = [number, number];
