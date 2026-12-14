# Routewatch

Routewatch is a React application I built to demonstrate a shipment control-tower workflow for logistics coordinators. It helps an operations team identify shipments at risk of missing their estimated arrival, inspect the latest events, and keep a lightweight record of carrier follow-up.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`; `npm run preview` serves that build locally.

## Deploy to GitHub Pages

The `main` branch workflow in `.github/workflows/deploy.yml` builds and deploys the app to GitHub Pages after each push. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The Vite base path is configured for this repository name.

## The user and problem

The primary user is a logistics coordinator overseeing multiple transport modes and carrier partners. Their workday is exception-driven: they need to identify shipments most likely to arrive late, understand why, and document the next carrier touchpoint without losing sight of the rest of the network.

I combined an overview of total, at-risk, delayed, and on-track shipments with a searchable, sortable shipment table. Opening a shipment reveals its route, ETA, exception context, owner, and recent activity. The follow-up action is session-local and can be toggled to correct an accidental click.

## Architecture

- `src/data/shipments.ts` contains the typed, realistic sample records.
- `src/data/api.ts` provides a simulated asynchronous data boundary so the interface can demonstrate loading and retryable error states without a backend.
- `src/types.ts` defines the shared shipment and activity-event contracts.
- `src/App.tsx` owns the shipment collection and view state: search, status filtering, sorting, selected record, and follow-up updates. It memoizes derived counts and visible rows.
- `src/components/ShipmentDetail.tsx` presents the selected record in an accessible, dismissible detail drawer.
- `src/components/ShipmentStatusBadge.tsx` keeps shipment status presentation consistent between the table and detail view.
- `src/styles.css` contains the responsive layout, visual states, and print styling.

## Key decisions

- I used React and TypeScript with Vite to keep the setup small while making the domain model explicit.
- I used local mock data and a Promise-based loader to demonstrate data flow, loading, and error handling independently from a future API.
- Search covers shipment IDs, customers, routes, carriers, exception reasons, and owners. Status tabs and sorting by ETA, risk priority, or customer provide complementary ways to explore the data.
- The detail drawer keeps selection in the parent and receives the selected record and action callbacks through props. Follow-up updates modify the in-memory collection, keeping summary counts, table rows, and detail content synchronized.
- I included semantic controls, visible keyboard focus, accessible labels, Escape/backdrop dismissal, and reduced-motion support. The table remains horizontally scrollable on narrow screens so its columns stay legible.
- The export control uses the browser print dialog rather than adding a file-generation dependency.
- I added focused interaction tests for the shipment detail view, including its context, follow-up callback, Escape handling, focus restoration, and keyboard focus containment. Run them with `npm test`.

## Assumptions and tradeoffs

- The dataset and timestamps are intentionally static demo content. All displayed times are formatted in UTC.
- Follow-up status lasts only for the current page session. A real product would persist it through an API and include actor and timestamp audit details.
- Shipment health is represented by one operational status plus a short reason. Production prioritization would benefit from configurable thresholds and richer carrier and lane performance signals.
- Adding `?demoError=1` to the URL creates a one-time feed failure so the error and retry experience can be tested. A retry then succeeds with the local mock feed.
- I optimized the interface for scanning and triage rather than attempting to cover the full shipment-management workflow.

## What I would build next

1. Connect the loader and follow-up action to authenticated API endpoints, with cancellation, request-state tests, and persisted audit history.
2. Add interaction tests for filtering, sorting, retry, and follow-up state in the dashboard.
3. Add an exception detail workflow with carrier contact notes, ownership, and acknowledgement deadlines.
4. Validate the design with coordinators and improve mobile interaction patterns based on their field use.
