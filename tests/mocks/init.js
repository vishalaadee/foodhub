(() => {
  const qs = new URLSearchParams(location.search);
  const USERS = {u_me: {uid: 'u_me', displayName: 'Test Owner', photoURL: ''}, u_2: {uid: 'u_2', displayName: 'Meera Iyer', photoURL: ''}, u_3: {uid: 'u_3', displayName: 'Rohan Das', photoURL: ''}};
  const T = Date.now(), H = 3600000;
  const store = new Map();
  const M = globalThis.__fbm = {store, listeners: [], violations: [], writes: [], auth: {currentUser: null, cbs: []}, nextUser: USERS[qs.get('as') || 'u_me'],
    notify() { setTimeout(() => M.listeners.slice().forEach(l => l()), 5); },
    check(op, path, data) {
      const uid = M.auth.currentUser && M.auth.currentUser.uid;
      const p = path.split('/');
      const deny = why => { M.violations.push(op + ' ' + path + ': ' + why); throw {code: 'permission-denied', message: why}; };
      if (op !== 'read') M.writes.push(op + ' ' + path);
      const keysOk = (d, allowed) => Object.keys(d).every(k => allowed.includes(k)) || deny('keys ' + Object.keys(d).filter(k => !allowed.includes(k)).join(','));
      if (op === 'read') { if (p[0] === 'data' && p[2] !== uid) deny('private'); return; }
      if (p[0] === 'members') { if (p[1] !== uid) deny('not owner'); keysOk(data, ['v','joined','role','kitchen','city','bio','name','photo','likes','comments','made','follows','boosts','sales']); }
      else if (p[0] === 'kitchens') { if (p[1] !== uid) deny('not owner'); keysOk(data, ['v','joined','recipes']); if (!Array.isArray(data.recipes)) deny('recipes not list'); }
      else if (p[0] === 'photos') { if (data.owner !== uid) deny('photo owner'); if (typeof data.data !== 'string' || data.data.length >= 950000) deny('photo size'); }
      else if (p[0] === 'orders') {
        const old = store.get(path);
        if (op === 'set') { keysOk(data, ['buyer','seller','r','dish','title','kind','qty','price','when','note','at','status','statusAt']); if (data.buyer !== uid) deny('buyer'); if (typeof data.seller !== 'string' || data.seller === uid) deny('seller'); if (data.status !== 'sent') deny('status'); if (!Number.isInteger(data.qty)) deny('qty'); if (typeof data.note !== 'string' || data.note.length > 300) deny('note'); }
        else { if (!old || old.seller !== uid) deny('not seller'); const changed = Object.keys(data).filter(k => JSON.stringify(data[k]) !== JSON.stringify(old[k])); if (!changed.every(k => k === 'status' || k === 'statusAt')) deny('changed ' + changed); if (!['accepted','declined','ready','done'].includes(data.status)) deny('bad status'); }
      }
      else if (p[0] === 'data') { if (p[2] !== uid) deny('private write'); }
      else deny('unknown collection');
    }
  };
  // fixtures: another cook (Meera) with a dish for sale, and a foodie (Rohan) who ordered it
  store.set('kitchens/u_2', {recipes: [{id: 'rmeera01', dish: 'Aloo Paratha', title: 'Punjabi dhaba-style with white butter', cat: 'Breakfast', diet: 'veg', level: 'Medium', mins: 35, serves: 3, cost: 90, aka: ['aloo ka paratha'],
    ing: [{q: 2, u: 'cup', n: 'wheat flour (atta)'}, {q: 3, u: '', n: 'potatoes, boiled'}, {q: 1, u: '', n: 'onion, finely chopped'}, {q: 3, u: 'tbsp', n: 'ghee'}, {q: null, u: 'to taste', n: 'salt'}],
    steps: ['Knead a soft dough and rest it for 20 minutes.', 'Stuff, roll and cook on a hot tawa for 2 minutes each side.'], tip: 'Keep the filling dry.', photo: null, cover: {p: 3, t: 1},
    sell: {price: 70, per: '2 parathas', area: 'Koramangala, Bengaluru', note: 'Breakfast only'}, kit: null, at: T - 20 * H}]});
  store.set('members/u_2', {role: 'cook', kitchen: 'Meera’s Rasoi', city: 'Bengaluru', name: 'Meera Iyer', photo: '', likes: [{r: 'pbm-dhaba', at: T - 5 * H}], comments: [{id: 'c1', r: 'pbm-dhaba', t: 'Made this for Diwali, everyone asked for seconds!', at: T - 4 * H}], made: [{r: 'pbm-dhaba', s: 5, n: '', at: T - 4 * H}], follows: [], boosts: [], sales: []});
  store.set('members/u_3', {role: 'foodie', kitchen: '', city: 'Pune', name: 'Rohan Das', photo: '', likes: [{r: 'rmeera01', at: T - 3 * H}], comments: [{id: 'c2', r: 'rmeera01', t: 'Do you deliver to HSR Layout?', at: T - 2 * H}], made: [{r: 'rmeera01', s: 4, n: 'less chilli', at: T - 2 * H}], follows: [{u: 'u_2', at: T - 2 * H}], boosts: [], sales: []});
  store.set('orders/otest0001', {buyer: 'u_3', seller: 'u_2', r: 'rmeera01', dish: 'Aloo Paratha', title: 'Punjabi dhaba-style with white butter', kind: 'dish', qty: 2, price: 70, when: 'Sunday', note: 'HSR Layout, near BDA complex', at: T - H, status: 'sent', statusAt: T - H});
})();
