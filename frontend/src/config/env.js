/**
 * Frontend configuration.
 * Uses the active browser origin + /rpc by default so both Vite dev proxy
 * and Docker Nginx reverse proxy work on any machine without CORS errors.
 */
export const env = {
  orpcUrl:
    import.meta.env.VITE_ORPC_URL ||
    (typeof window !== 'undefined' ? `${window.location.origin}/rpc` : 'http://localhost:5000/rpc'),
  defaultCity: import.meta.env.VITE_DEFAULT_CITY || 'London',
};
