import { shipments } from "./shipments";
import type { Shipment } from "../types";

let shouldFailDemoRequest = new URLSearchParams(window.location.search).has("demoError");
let pendingRequest: Promise<Shipment[]> | undefined;

export function loadShipments(): Promise<Shipment[]> {
  if (pendingRequest) return pendingRequest;

  pendingRequest = new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (shouldFailDemoRequest) {
        shouldFailDemoRequest = false;
        pendingRequest = undefined;
        reject(new Error("The shipment feed is temporarily unavailable."));
        return;
      }

      pendingRequest = undefined;
      resolve(shipments.map((shipment) => ({ ...shipment, events: [...shipment.events] })));
    }, 650);
  });

  return pendingRequest;
}
