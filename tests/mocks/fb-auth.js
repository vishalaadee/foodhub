const M = globalThis.__fbm;
export class GoogleAuthProvider { setCustomParameters() {} }
export function getAuth(app) { if (!app.cfg.apiKey) { const e = new Error('bad key'); e.code = 'auth/invalid-api-key'; throw e; } return M.auth; }
export function onAuthStateChanged(auth, cb) { auth.cbs.push(cb); setTimeout(() => cb(auth.currentUser), 20); return () => {}; }
export async function signInWithPopup(auth) { auth.currentUser = M.nextUser; auth.cbs.forEach(cb => cb(auth.currentUser)); return {user: auth.currentUser}; }
export async function signInWithRedirect() {}
export async function getRedirectResult() { return null; }
export async function signOut(auth) { auth.currentUser = null; auth.cbs.forEach(cb => cb(null)); }
