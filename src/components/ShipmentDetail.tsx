import { useEffect, useRef } from "react";
import type { Shipment } from "../types";
import { ShipmentStatusBadge } from "./ShipmentStatusBadge";

interface ShipmentDetailProps {
  shipment: Shipment;
  onClose: () => void;
  onLogFollowUp: (shipmentId: string) => void;
}

const dateTime = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

export function ShipmentDetail({ shipment, onClose, onLogFollowUp }: ShipmentDetailProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [onClose]);

  return (
    <div className="drawer-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <aside ref={dialogRef} className="detail-drawer" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <div className="drawer-topbar">
          <span className="eyebrow">SHIPMENT DETAILS</span>
          <button ref={closeButtonRef} className="icon-button close-button" type="button" onClick={onClose} aria-label="Close shipment details">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
          </button>
        </div>
        <div className="drawer-heading">
          <div className="drawer-reference">{shipment.reference}</div>
          <h2 id="detail-title">{shipment.customer}</h2>
          <ShipmentStatusBadge status={shipment.status} />
        </div>

        <div className="drawer-route-card">
          <div className="drawer-route">
            <div className="route-point">
              <span className="route-marker origin-marker" />
              <span className="route-label">ORIGIN</span>
              <strong>{shipment.origin}</strong>
            </div>
            <div className="route-line"><span style={{ width: `${shipment.progress}%` }} /></div>
            <div className="route-point destination-point">
              <span className="route-marker destination-marker" />
              <span className="route-label">DESTINATION</span>
              <strong>{shipment.destination}</strong>
            </div>
          </div>
          <div className="progress-caption">
            <span>{shipment.mode} · {shipment.carrier}</span>
            <strong>{shipment.progress}% complete</strong>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-field">
            <span>Estimated arrival</span>
            <strong>{dateTime.format(new Date(shipment.eta))}</strong>
          </div>
          <div className="detail-field">
            <span>Current exception</span>
            <strong className={shipment.status === "On track" ? "normal-value" : "risk-value"}>{shipment.riskReason}</strong>
          </div>
          <div className="detail-field">
            <span>Shipment owner</span>
            <strong>{shipment.owner}</strong>
          </div>
          <div className="detail-field">
            <span>Last update</span>
            <strong>{shipment.lastUpdate}</strong>
          </div>
        </div>

        <section className="activity-section" aria-labelledby="activity-title">
          <div className="section-heading">
            <div>
              <span className="eyebrow">LATEST UPDATES</span>
              <h3 id="activity-title">Shipment activity</h3>
            </div>
            <span className="activity-count">{shipment.events.length} events</span>
          </div>
          <ol className="activity-list">
            {shipment.events.map((event, index) => (
              <li className="activity-item" key={`${event.time}-${event.title}`}>
                <span className={`activity-marker ${event.complete ? "complete" : "pending"}`}>
                  {event.complete ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8 3 3 6-6" /></svg> : null}
                </span>
                {index < shipment.events.length - 1 && <span className="activity-connector" />}
                <div className="activity-copy">
                  <div className="activity-title-line">
                    <strong>{event.title}</strong>
                    <time>{event.time}</time>
                  </div>
                  <p>{event.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="drawer-action">
          <button
            type="button"
            className={`primary-button ${shipment.followUpLogged ? "is-complete" : ""}`}
            onClick={() => onLogFollowUp(shipment.id)}
            aria-pressed={shipment.followUpLogged}
          >
            {shipment.followUpLogged ? (
              <><svg viewBox="0 0 18 18" aria-hidden="true"><path d="m4 9 3.2 3.2L14 5.5" /></svg> Follow-up logged</>
            ) : (
              <><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3.5v11M3.5 9h11" /></svg> Log carrier follow-up</>
            )}
          </button>
          <p>Updates are saved for this session.</p>
        </div>
      </aside>
    </div>
  );
}
