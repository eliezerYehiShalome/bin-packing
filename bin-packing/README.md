# Bin Packing (Shelf) — JS/TS

## Quickstart

### Backend
```bash
cd backend
npm install
npm run dev
```
Runs at http://localhost:3001

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Opens at http://localhost:5173

If you get a CORS error, backend uses @fastify/cors and already allows http://localhost:5173.
If you get `performance is not defined`, it's already imported from `node:perf_hooks` in shelf.ts.
