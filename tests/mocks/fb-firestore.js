const M = globalThis.__fbm;
const meta = {fromCache: false, hasPendingWrites: false};
const clone = x => JSON.parse(JSON.stringify(x));
export function getFirestore() { return {}; }
export function doc(fs, path) { return {type: 'doc', path}; }
export function collection(fs, path) { return {type: 'col', path, cons: []}; }
export function where(field, op, value) { return {field, op, value}; }
export function query(col, ...cons) { return {type: 'col', path: col.path, cons}; }
function snapDoc(path) { const d = M.store.get(path); const dd = d ? clone(d) : undefined; return {id: path.split('/').pop(), exists: () => !!d, data: () => dd, metadata: meta}; }
function colDocs(q) { return [...M.store.keys()].filter(p => p.split('/').slice(0, -1).join('/') === q.path && q.cons.every(c => M.store.get(p)[c.field] === c.value)).sort().map(snapDoc); }
export async function getDoc(ref) { M.check('read', ref.path); return snapDoc(ref.path); }
export async function setDoc(ref, data) { M.check('set', ref.path, clone(data)); M.store.set(ref.path, clone(data)); M.notify(); }
export async function updateDoc(ref, data) { if (!M.store.has(ref.path)) throw {code: 'not-found'}; const next = {...M.store.get(ref.path), ...clone(data)}; M.check('update', ref.path, next); M.store.set(ref.path, next); M.notify(); }
export async function deleteDoc(ref) { M.store.delete(ref.path); M.notify(); }
export function onSnapshot(t, next, err) {
  const l = () => { try { if (t.type === 'doc') { M.check('read', t.path); next(snapDoc(t.path)); } else { const docs = colDocs(t); next({docs, size: docs.length, empty: !docs.length, metadata: meta}); } } catch (e) { if (err) err(e); } };
  M.listeners.push(l); setTimeout(l, 25);
  return () => { const i = M.listeners.indexOf(l); if (i >= 0) M.listeners.splice(i, 1); };
}
