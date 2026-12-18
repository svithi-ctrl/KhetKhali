/* Demo data adapter. Replace ONLY this file's methods with real AWS API calls.
   localStorage is a single-browser prototype, NOT atomic and not multi-user safe. */
const API = (() => {
  const KEY = 'paralisetu_demo_v1';
  const crews = [
    {id:'A', name:'Crew A', equipment:'Tractor & baler', distance:14, speed:30, rate:1.5, capacity:5},
    {id:'B', name:'Crew B', equipment:'Tractor & trolley', distance:40, speed:25, rate:1, capacity:3},
    {id:'C', name:'Crew C', equipment:'Baler & truck', distance:22, speed:35, rate:2, capacity:10}
  ];
  const dateFromNow = (hours) => new Date(Date.now()+hours*3600000).toISOString();
  const initial = () => [
    {id:'PS-DEMO01',location:'Jagraon, Punjab',crop:'Paddy',area:2,deadline:dateFromNow(5),status:'open',owner:'demo'},
    {id:'PS-DEMO02',location:'Moga, Punjab',crop:'Wheat',area:3,deadline:dateFromNow(2),status:'open',owner:'demo'},
    {id:'PS-DEMO03',location:'Khanna, Punjab',crop:'Paddy',area:1.5,deadline:dateFromNow(8),status:'open',owner:'demo'}
  ];
  function read(){try {const raw=localStorage.getItem(KEY); if(raw) return JSON.parse(raw); const data=initial();write(data);return data;} catch(e){throw new Error('Browser storage is unavailable. Please enable local storage.');}}
  function write(data){localStorage.setItem(KEY,JSON.stringify(data));}
  function estimate(r,c){const tonnes=Number(r.area)*({Paddy:1.2,Wheat:1,Sugarcane:2,Other:1}[r.crop]||1);const travel=Math.ceil(c.distance/c.speed*60);const collection=Math.ceil(tonnes/c.rate*60+15);const total=travel+collection+20;const available=Math.floor((new Date(r.deadline)-Date.now())/60000);let reason='';if(available<=0)reason='Deadline has passed.';else if(tonnes>c.capacity)reason=`Estimated ${tonnes.toFixed(1)} t exceeds ${c.capacity} t vehicle capacity.`;else if(total>available)reason=`Needs ${total} min including a 20 min buffer; only ${available} min remain.`;return {distance:c.distance, travel, collection,total,available,tonnes, ok:!reason,reason};}
  return {
    listRequests:async()=>read(),
    getCrews:async()=>crews.map(c=>({...c})),
    estimate:async(r,crewId)=>estimate(r,crews.find(c=>c.id===crewId)),
    createRequest:async(data)=>{const rows=read();const item={...data,id:'PS-'+Date.now().toString(36).slice(-6).toUpperCase(),status:'open',owner:'you',createdAt:new Date().toISOString()};rows.unshift(item);write(rows);return item;},
    claim:async(id,crewId)=>{const rows=read(),row=rows.find(x=>x.id===id),crew=crews.find(x=>x.id===crewId);if(!row||!crew)throw new Error('Request or crew not found.');if(row.status!=='open')throw new Error('Already booked by another crew.');const result=estimate(row,crew);if(!result.ok)throw new Error(result.reason);row.status='booked';row.crew={id:crew.id,name:crew.name,equipment:crew.equipment,travel:result.travel,total:result.total};write(rows);return row;},
    extract:async(text)=>{ // simple patterns, not an AI model; review required
      const out={};const a=text.match(/(\d+(?:\.\d+)?)\s*(?:acre|acres|एकड़|एकड़)/i);if(a)out.area=a[1];
      if(/dhan|धान|paddy|rice|चावल/i.test(text))out.crop='Paddy';else if(/wheat|गेहूं|गेहूँ|gehu/i.test(text))out.crop='Wheat';else if(/sugarcane|गन्ना|ganna/i.test(text))out.crop='Sugarcane';
      const time=text.match(/(\d{1,2})(?::(\d{2}))?\s*(?:baje|बजे|am|pm)/i);const tomorrow=/kal|कल|tomorrow/i.test(text);if(time&&tomorrow){const d=new Date();d.setDate(d.getDate()+1);let h=Number(time[1]);if(/shaam|शाम|pm/i.test(text)&&h<12)h+=12;if(/am|subah|सुबह/i.test(text)&&h===12)h=0;d.setHours(h,Number(time[2]||0),0,0);out.deadline=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}return out;
    }
  };
})();
