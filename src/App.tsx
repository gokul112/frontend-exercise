import { useCallback, useEffect, useMemo, useState } from "react";
import { ShipmentDetail } from "./components/ShipmentDetail";
import { ShipmentStatusBadge } from "./components/ShipmentStatusBadge";
import { loadShipments } from "./data/api";
import type { Shipment, ShipmentStatus } from "./types";

type Filter = "All shipments" | "Needs attention" | ShipmentStatus;
type SortKey = "eta" | "priority" | "customer";

const filters: Filter[] = ["All shipments", "Needs attention", "Delayed", "At risk", "On track"];
const sortLabels: Record<SortKey, string> = {
  eta: "ETA · soonest",
  priority: "Risk priority",
  customer: "Customer · A–Z",
};

const etaFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

export default function App() {
  const [records, setRecords] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All shipments");
  const [sortKey, setSortKey] = useState<SortKey>("priority");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRecords(await loadShipments());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong while loading shipments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRecords();
  }, [fetchRecords]);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const result = records.filter((shipment) => {
      const matchesFilter = filter === "All shipments"
        || (filter === "Needs attention" && shipment.status !== "On track")
        || shipment.status === filter;
      const searchText = [
        shipment.reference,
        shipment.customer,
        shipment.origin,
        shipment.destination,
        shipment.carrier,
        shipment.riskReason,
        shipment.owner,
      ].join(" ").toLowerCase();
      return matchesFilter && (!normalizedQuery || searchText.includes(normalizedQuery));
    });

    return result.sort((first, second) => {
      if (sortKey === "customer") return first.customer.localeCompare(second.customer);
      if (sortKey === "priority") {
        const priority = { Delayed: 0, "At risk": 1, "On track": 2 };
        return priority[first.status] - priority[second.status] || first.eta.localeCompare(second.eta);
      }
      return first.eta.localeCompare(second.eta);
    });
  }, [filter, query, records, sortKey]);

  const selectedShipment = records.find((shipment) => shipment.id === selectedId) ?? null;
  const counts = useMemo(() => ({
    total: records.length,
    attention: records.filter((shipment) => shipment.status !== "On track").length,
    delayed: records.filter((shipment) => shipment.status === "Delayed").length,
    onTrack: records.filter((shipment) => shipment.status === "On track").length,
  }), [records]);

  const logFollowUp = useCallback((shipmentId: string) => {
    setRecords((current) => current.map((shipment) => shipment.id === shipmentId
      ? { ...shipment, followUpLogged: !shipment.followUpLogged }
      : shipment));
  }, []);
  const closeShipment = useCallback(() => setSelectedId(null), []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Routewatch home">
          <span className="brand-mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 22.5 13.2 9l4.2 8 3.2-5 5.4 10.5H6Z" /><path d="M10 22.5h15" /></svg></span>
          <span>routewatch<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch" type="button" aria-label="Current workspace: North America operations">
          <span className="workspace-avatar">N</span>
          <span className="workspace-copy"><strong>North America</strong><small>Operations team</small></span>
          <svg className="chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
        </button>
        <nav className="primary-nav" aria-label="Main navigation">
          <div className="nav-section-label">OPERATIONS</div>
          <a className="nav-item active" href="#shipments" aria-current="page">
            <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.7" y="3.3" width="14.6" height="13.4" rx="2" /><path d="M3 8h14M7 3.5v4M13 3.5v4" /></svg>
            <span>Control tower</span><span className="nav-count">{counts.attention}</span>
          </a>
          <a className="nav-item" href="#shipments" onClick={() => setFilter("All shipments")}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m2.5 6 7.5-3.5L17.5 6v8L10 17.5 2.5 14V6Z" /><path d="m2.8 6.2 7.2 3.5 7.2-3.5M10 10v7.2M6.2 4.3l7.5 3.8" /></svg>
            <span>Shipments</span>
          </a>
          <a className="nav-item" href="#shipments" onClick={() => setFilter("Needs attention")}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5 18 17H2L10 2.5Z" /><path d="M10 7v4.5M10 14.3v.2" /></svg>
            <span>Exceptions</span><span className="nav-count alert-count">{counts.attention}</span>
          </a>
          <div className="nav-section-label nav-section-spaced">INSIGHTS</div>
          <a className="nav-item muted-nav" href="#performance">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 16.5V10M8 16.5V5M13 16.5V8M18 16.5V3" /></svg>
            <span>Performance</span>
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.2" /><path d="M7.7 7.7a2.4 2.4 0 1 1 3.7 2c-.9.6-1.4 1-1.4 2M10 14.4v.1" /></svg></div>
            <strong>Need a hand?</strong>
            <p>Visit the operations guide</p>
            <a href="#help">Get support <span aria-hidden="true">↗</span></a>
          </div>
          <button className="profile-button" type="button">
            <span className="profile-avatar">MC</span>
            <span className="profile-copy"><strong>Maya Chen</strong><small>Logistics coordinator</small></span>
            <svg className="chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
          </button>
        </div>
      </aside>

      <main className="main-content" id="shipments">
        <header className="topbar">
          <div className="breadcrumb"><span>Operations</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg><strong>Control tower</strong></div>
          <div className="topbar-actions">
            <div className="sync-status"><span className="sync-dot" /> Live data <span className="sync-divider">·</span> Updated just now</div>
            <button type="button" className="icon-button notification-button" aria-label="Notifications">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 7.8a5.5 5.5 0 0 0-11 0c0 6.4-2 6.4-2 7.7h15c0-1.3-2-1.3-2-7.7ZM8 18h4" /></svg><span className="notification-dot" />
            </button>
            <div className="topbar-avatar" aria-label="Maya Chen">MC</div>
          </div>
        </header>

        <div className="content-wrap">
          <div className="page-heading">
            <div>
              <div className="date-kicker">MONDAY, DECEMBER 14, 2026</div>
              <h1>Good morning, Maya <span aria-hidden="true">✳</span></h1>
              <p>Here’s what needs your attention across the network today.</p>
            </div>
            <button className="export-button" type="button" onClick={() => window.print()}>
              <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2.8v8.4M5.7 8.2 9 11.5l3.3-3.3M3.5 12.5v2.7h11v-2.7" /></svg>
              Export report
            </button>
          </div>

          <section className="metric-grid" aria-label="Shipment overview">
            <button className={`metric-card ${filter === "All shipments" ? "selected-metric" : ""}`} onClick={() => setFilter("All shipments")} type="button">
              <span className="metric-label">Total shipments <span className="metric-icon neutral-icon"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m2.5 6 7.5-3.5L17.5 6v8L10 17.5 2.5 14V6Z" /><path d="m2.8 6.2 7.2 3.5 7.2-3.5" /></svg></span></span>
              <strong>{loading ? "—" : counts.total}</strong><span className="metric-footnote"><span className="metric-up">↑ 12%</span> vs. last week</span>
            </button>
            <button className={`metric-card metric-attention ${filter === "Needs attention" ? "selected-metric" : ""}`} onClick={() => setFilter("Needs attention")} type="button">
              <span className="metric-label">Needs attention <span className="metric-icon warning-icon"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5 18 17H2L10 2.5Z" /><path d="M10 7v4.5M10 14.3v.2" /></svg></span></span>
              <strong>{loading ? "—" : counts.attention}</strong><span className="metric-footnote">Across <b>{loading ? "—" : counts.attention}</b> active lanes</span>
            </button>
            <button className={`metric-card metric-delayed ${filter === "Delayed" ? "selected-metric" : ""}`} onClick={() => setFilter("Delayed")} type="button">
              <span className="metric-label">Delayed <span className="metric-icon delayed-icon"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.1" /><path d="M10 5.5v4.8l3 1.8" /></svg></span></span>
              <strong>{loading ? "—" : counts.delayed}</strong><span className="metric-footnote">Requires carrier action</span>
            </button>
            <button className={`metric-card metric-track ${filter === "On track" ? "selected-metric" : ""}`} onClick={() => setFilter("On track")} type="button">
              <span className="metric-label">On track <span className="metric-icon success-icon"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.2 10.1 3.6 3.5 8-8" /></svg></span></span>
              <strong>{loading ? "—" : counts.onTrack}</strong><span className="metric-footnote">Delivering as expected</span>
            </button>
          </section>

          <section className="shipments-panel" aria-labelledby="shipments-heading">
            <div className="panel-heading">
              <div>
                <div className="panel-title-row"><h2 id="shipments-heading">Shipment overview</h2><span className="record-count">{loading ? "…" : filteredRecords.length}</span></div>
                <p>Monitor progress and act on exceptions before they escalate.</p>
              </div>
              <button className="more-button icon-button" type="button" aria-label="More shipment options">
                <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="1" /><circle cx="10" cy="10" r="1" /><circle cx="16" cy="10" r="1" /></svg>
              </button>
            </div>
            <div className="toolbar">
              <label className="search-field">
                <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.7" cy="8.7" r="5.6" /><path d="m13 13 4 4" /></svg>
                <span className="sr-only">Search shipments</span>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search shipments, routes, carriers..." />
                <kbd>⌘ K</kbd>
              </label>
              <div className="toolbar-actions">
                <label className="sort-control">
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5h12M6.5 10h7M9 15h2" /></svg>
                  <span className="sr-only">Sort shipments</span>
                  <select value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)}>
                    {(Object.keys(sortLabels) as SortKey[]).map((key) => <option value={key} key={key}>{sortLabels[key]}</option>)}
                  </select>
                </label>
                <button className="filter-button" type="button" onClick={() => setFilter(filter === "All shipments" ? "Needs attention" : "All shipments")} aria-label={filter === "All shipments" ? "Show shipments needing attention" : "Clear shipment filters"}>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4.5h14l-5.3 6v4.8l-3.4 1.8v-6.6L3 4.5Z" /></svg>
                  Filters{filter !== "All shipments" && <span className="filter-indicator" />}
                </button>
              </div>
            </div>
            <div className="filter-tabs" role="group" aria-label="Filter shipments by status">
              {filters.map((item) => (
                <button type="button" key={item} className={`filter-tab ${filter === item ? "active-tab" : ""}`} onClick={() => setFilter(item)}>
                  {item}{item === "Needs attention" && !loading && <span className="tab-count">{counts.attention}</span>}
                </button>
              ))}
            </div>

            {error ? (
              <div className="state-message error-state" role="alert">
                <span className="state-icon error-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 22 21H2L12 3Z" /><path d="M12 9v5M12 17v.2" /></svg></span>
                <h3>We couldn’t load shipments</h3>
                <p>{error} Check your connection and try again.</p>
                <button className="secondary-button" type="button" onClick={() => void fetchRecords()}>Try again</button>
              </div>
            ) : loading ? (
              <div className="table-scroll" aria-label="Loading shipments" aria-busy="true">
                <table className="shipment-table">
                  <thead><tr><th>SHIPMENT</th><th>ROUTE</th><th>STATUS</th><th>ETA</th><th>PROGRESS</th><th>UPDATED</th><th><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>{[1, 2, 3, 4].map((row) => <tr className="skeleton-row" key={row}>{[1, 2, 3, 4, 5, 6, 7].map((cell) => <td key={cell}><span className={`skeleton skeleton-${cell}`} /></td>)}</tr>)}</tbody>
                </table>
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="state-message empty-state">
                <span className="state-icon empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M8 10.5h5" /></svg></span>
                <h3>No matching shipments</h3>
                <p>{query ? "Try a different search term or clear your filters." : "There are no shipments in this view right now."}</p>
                <button className="secondary-button" type="button" onClick={() => { setQuery(""); setFilter("All shipments"); }}>Clear search and filters</button>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="shipment-table">
                  <thead>
                    <tr><th>SHIPMENT</th><th>ROUTE</th><th>STATUS</th><th>ETA</th><th>PROGRESS</th><th>UPDATED</th><th><span className="sr-only">Actions</span></th></tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((shipment) => (
                      <tr key={shipment.id} className="shipment-row">
                        <td>
                          <button className="shipment-identity" type="button" onClick={() => setSelectedId(shipment.id)} aria-label={`View ${shipment.reference}, ${shipment.customer}`}>
                            <span className={`mode-icon mode-${shipment.mode.toLowerCase()}`}>{modeGlyph(shipment.mode)}</span>
                            <span><strong>{shipment.reference}</strong><small>{shipment.customer}</small></span>
                          </button>
                        </td>
                        <td><div className="route-cell"><span>{shipment.origin}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" /></svg><span>{shipment.destination}</span></div><small className="carrier-label">{shipment.carrier}</small></td>
                        <td><ShipmentStatusBadge status={shipment.status} /><small className={`reason-label ${shipment.status === "On track" ? "muted-reason" : ""}`}>{shipment.riskReason}</small></td>
                        <td><strong className="eta-value">{etaFormat.format(new Date(shipment.eta))}</strong></td>
                        <td><div className="progress-cell"><div className="progress-track"><span className={shipment.status === "Delayed" ? "progress-delayed" : ""} style={{ width: `${shipment.progress}%` }} /></div><span>{shipment.progress}%</span></div></td>
                        <td><span className="updated-value">{shipment.lastUpdate}</span>{shipment.followUpLogged && <small className="followup-note">Follow-up logged</small>}</td>
                        <td><button className="row-more icon-button" type="button" aria-label={`Open ${shipment.reference} details`} onClick={() => setSelectedId(shipment.id)}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="1" /><circle cx="10" cy="10" r="1" /><circle cx="16" cy="10" r="1" /></svg></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!loading && !error && filteredRecords.length > 0 && (
              <div className="table-footer">
                <span>Showing <strong>{filteredRecords.length}</strong> of <strong>{records.length}</strong> shipments</span>
                <span className="footer-updated"><span className="sync-dot" /> Synced just now</span>
              </div>
            )}
          </section>
          <footer className="page-footer"><span>Routewatch <span>·</span> Operations, made clearer.</span><span>Need help? <a href="#help">Contact support</a></span></footer>
        </div>
      </main>
      {selectedShipment && <ShipmentDetail shipment={selectedShipment} onClose={closeShipment} onLogFollowUp={logFollowUp} />}
    </div>
  );
}

function modeGlyph(mode: Shipment["mode"]) {
  if (mode === "Air") return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m3 11 5.2-1.4 3.3-5.3c.4-.7 1.3-1 2-.7l.6.3-2.1 5 4.3-1.1c.7-.2 1.4.2 1.6.9l.1.4-5.4 2.5-3.3 4.5-1.4-.4 1.2-3.9-3.9 1-1.5-1.8-.7-.8Z" /></svg>;
  if (mode === "Ocean") return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8.5h14l-1.6 5H5L3 8.5ZM6 8.5V4h3v4.5M10 8.5V4h3v4.5M2.5 15.5c1.3 0 1.3-1 2.6-1s1.3 1 2.6 1 1.3-1 2.6-1 1.3 1 2.6 1 1.3-1 2.6-1 1.3 1 2.6 1" /></svg>;
  if (mode === "Rail") return <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="2.8" width="12" height="12" rx="3" /><path d="M6.5 7h7M7 11h.2M12.8 11h.2M7 14.8l-2 2M13 14.8l2 2M7 17h6" /></svg>;
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5.5h9v9H3zM12 8h3l2 2.5v4h-5V8Z" /><circle cx="6.5" cy="15" r="1.5" /><circle cx="14.5" cy="15" r="1.5" /></svg>;
}
