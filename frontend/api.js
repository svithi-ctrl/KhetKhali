/* API adapter for Svithi's FastAPI backend. Set window.KHETKHALI_API_BASE_URL
   before loading this script for deployment; localhost is for laptop demos only. */
const API = (() => {
  const base = (window.KHETKHALI_API_BASE_URL || (['5500','5173','3000'].includes(location.port) ? 'http://127.0.0.1:8000' : location.origin)).replace(/\/$/, '');
  const tokenKey = 'khetkhali_cancel_tokens_v1';
  function tokens() { try { return JSON.parse(localStorage.getItem(tokenKey) || '{}'); } catch (_) { return {}; } }
  function owned(row) { return {...row, owner: tokens()[row.id] ? 'you' : 'other'}; }
  async function request(path, options={}) {
    let response;
    try { response = await fetch(base + path, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } }); }
    catch (_) { throw new Error('Cannot connect to the backend. Please check that the API server is running.'); }
    let body; try { body = await response.json(); } catch (_) { body = {}; }
    if (!response.ok) {
      const detail = Array.isArray(body.detail) ? body.detail.map(e => e.msg || 'Invalid value').join('; ') : body.detail;
      const error = new Error(typeof detail === 'string' ? detail : `Server error (${response.status}).`);
      error.status = response.status; throw error;
    }
    return body;
  }
  const post = (path, body) => request(path, {method:'POST',body:JSON.stringify(body)});
  return {
    listRequests: async () => (await request('/pickups')).map(owned),
    getRequest: async id => owned(await request('/pickups/' + encodeURIComponent(id))),
    getCrews: () => request('/crews'),
    estimate: async (row, crewId) => { const e = await request('/pickups/' + encodeURIComponent(row.id) + '/estimate/' + encodeURIComponent(crewId)); return {...e, ok:e.eligible}; },
    createRequest: async data => {
      const row = await post('/pickups',data);
      // The token is a cancellation credential: preserve only locally, never in lists or URLs.
      try { const saved=tokens(); saved[row.id]=row.cancel_token; localStorage.setItem(tokenKey,JSON.stringify(saved)); }
      catch (_) { const error = new Error(`Request ${row.id} was created, but this browser could not save its cancellation token. Do not submit again.`); error.created=true; throw error; }
      return owned(row);
    },
    edit: (id,data) => post('/pickups/'+encodeURIComponent(id)+'/edit',{...data,cancel_token:tokens()[id]}),
    reserve:(id,key)=>post('/pickups/'+encodeURIComponent(id)+'/reserve',{key,cancel_token:tokens()[id]}),
    share:(id,data)=>post('/pickups/'+encodeURIComponent(id)+'/share',data),
    changeJob: (id,crew_id,action)=>post("/pickups/"+encodeURIComponent(id)+"/"+action,{crew_id}),
    claim: async (id, crewId) => owned(await post('/pickups/'+encodeURIComponent(id)+'/claim',{crew_id:crewId})),
    cancel: async id => { const token=tokens()[id]; if(!token) throw new Error('The cancellation token is not available in this browser.'); return owned(await post('/pickups/'+encodeURIComponent(id)+'/cancel',{cancel_token:token})); },
    extract: text => post('/extract',{text})
  };
})();
