export type ShipmentStatus = "At risk" | "Delayed" | "On track";
export type ShipmentMode = "Air" | "Ocean" | "Road" | "Rail";

export interface ShipmentEvent {
  time: string;
  title: string;
  description: string;
  complete: boolean;
}

export interface Shipment {
  id: string;
  reference: string;
  customer: string;
  origin: string;
  destination: string;
  carrier: string;
  mode: ShipmentMode;
  status: ShipmentStatus;
  riskReason: string;
  eta: string;
  progress: number;
  lastUpdate: string;
  owner: string;
  followUpLogged: boolean;
  events: ShipmentEvent[];
}
