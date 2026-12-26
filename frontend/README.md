# KARSHA — React Frontend

A responsive, normal (non-3D) smart agriculture frontend built with React + Vite.

## Run
1. Install Node.js (20+ recommended).
2. Open a terminal in the `frontend` folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

## Scripts
- `npm run dev` — start the Vite dev server
- `npm run build` — build for production
- `npm run lint` — run Oxlint checks
- `npm run preview` — preview the production build

## Included frontend modules
- Dashboard / overview
- English, Tamil and Hindi interface switching (translation coverage can be expanded)
- AI assistant conversation UI (demo responses; no AI backend)
- Weather dashboard (sample values clearly labelled; no live weather API)
- Soil profile form and local analysis display
- Crop planning form and general planning notes
- Crop image upload and local preview (no disease diagnosis model)
- Marketplace sample listings, category filters and enquiry UI
- Knowledge hub cards
- Farmer workspace
- Agriculture business workspace
- Admin preview
- Demo account/profile modal
- Responsive desktop/tablet/mobile layout

## Frontend-only limitations
No backend, database, real authentication, live weather, AI model, crop diagnosis, payment, persistent user accounts or production admin security is included. Forms and interactions use local React state only. Connect real services before using this as a live agricultural advisory platform.

## Notes
The dashboard weather values and marketplace entries are illustrative sample content. Validate regional translations before launch. Replace sample content and add your branding assets as required.
