const $ = s => document.querySelector(s);
let language='en', activeView='farmer', crews=[], requests=[];
const hi={scenario:'10 एकड़ · 6 घंटे',example:'उदाहरण भरें',navHow:'कैसे काम करता है',navImpact:'हमारा उद्देश्य',getStarted:'शुरू करें ↗',heroTag:'सर्दियों में पराली का उठान',heroTitle:'एक खेत। एक समय सीमा।<br><em>कई टीमें।</em>',heroCopy:'सर्दियों की बुआई से पहले पराली हटाने का सबसे तेज़ तरीका खोजें। काम कई टीमों में बाँटें और बेलर खराब हो जाए तो बचा हुआ काम दूसरी टीम को सौंपें। इससे किसान बिना पराली जलाए समय पर बुआई कर सकेंगे और आस-पास के परिवार साफ़ हवा में साँस ले सकेंगे।',heroButton:'शुरू करें ↗',heroLearn:'जानें कैसे काम करता है ↓',caption:'हर खेत से बदलाव की शुरुआत',chooseTag:'आइए शुरू करें',chooseTitle:'जब हम साथ आते हैं,<br><em>अच्छी चीज़ें उगती हैं।</em>',chooseCopy:'चाहे आपको पराली उठवानी हो या आपकी टीम मदद के लिए तैयार हो, यहाँ आपके लिए जगह है।',farmerTitle:'मैं किसान हूँ',farmerCopy:'अपने खेत को अगली फसल के लिए तैयार करें।',crewTitle:'मैं पिकअप टीम से हूँ',crewCopy:'आसपास के खेतों में मदद पहुँचाएँ।',howTag:'आसान और सरल',howTitle:'खेत से भविष्य तक,<br><em>तीन आसान कदम।</em>',howCopy:'तालमेल में कम समय। ज़रूरी कामों के लिए ज़्यादा समय।',step1:'अपने खेत के बारे में बताएं',step1copy:'फसल, क्षेत्रफल, जगह और पिकअप की समय सीमा बताएं।',step2:'टीमों की तुलना करें',step2copy:'क्षमता और गति के आधार पर खेत बाँटें और समय जाँचें।',step3:'नई फसल की तैयारी करें',step3copy:'पिकअप की पुष्टि पाएं और खेत को अगले मौसम के लिए तैयार करें।',missionTag:'सर्दियों में यह क्यों ज़रूरी है?',missionTitle:'आपके खेत के लिए बेहतर।<br><em>हमारी हवा के लिए बेहतर।</em>',missionCopy:'कटाई और सर्दियों की बुआई के बीच समय कम होता है। पराली जलाने से खेत जल्दी साफ़ होता है, लेकिन सर्द सुबह में हवा थमने पर धुआँ देर तक रह सकता है। खेतखाली टीमों की क्षमता और पहुँचने के समय की तुलना करता है। मशीन खराब हो जाए तो किसान सिर्फ़ बचा हुआ काम दूसरी टीम को सौंप सकते हैं।',join:'बदलाव का हिस्सा बनें ↗',footerText:'बेहतर भविष्य की शुरुआत खेत से।',demoMode:'डेमो मोड',home:'मुख्य पृष्ठ',farmerTag:'किसान डैशबोर्ड',farmerHeading:'आइए आपका खेत <em>तैयार करें।</em>',farmerSub:'बताएं कि क्या उठवाना है। हम आपका अनुरोध पिकअप टीम तक पहुँचाने में मदद करेंगे।',stepOne:'कदम ०१',tellField:'अपने खेत के बारे में बताएं',describe:'अंग्रेज़ी, हिंदी या हिंग्लिश में लिखें। पोस्ट करने से पहले सब जाँच सकते हैं।',inYourWords:'अपने शब्दों में <span class="optional">(वैकल्पिक)</span>',extract:'✦ &nbsp; जानकारी निकालें',simulated:'जानकारी निकालें · सभी विवरण जाँचें',stepTwo:'कदम ०२',review:'पिकअप विवरण जाँचें',reviewCopy:'पोस्ट करने से पहले सब कुछ सही कर लें।',location:'गाँव / स्थान',crop:'फसल का प्रकार',selectCrop:'फसल चुनें',paddy:'धान / चावल',wheat:'गेहूँ',sugarcane:'गन्ना',other:'अन्य',area:'भूमि क्षेत्रफल (एकड़)',deadline:'अंतिम समय सीमा (भारतीय समय)',post:'पिकअप अनुरोध पोस्ट करें ↗',goodToKnow:'ध्यान दें',goodCopy:'यह डेमो है। इसी सर्वर का उपयोग करने वाले अनुरोध देख सकते हैं; केवल काल्पनिक जानकारी दें। रद्द करने के लिए यही ब्राउज़र रखें।',nextTitle:'आगे क्या होगा?',nextCopy:'टीम आपका अनुरोध देखकर समय पर काम पूरा कर सके तो उसे बुक कर सकती है।',yourActivity:'आपकी गतिविधि',yourRequests:'आपके पिकअप अनुरोध',crewTag:'पिकअप टीम डैशबोर्ड',crewHeading:'बदलाव लाने का <em>अच्छा दिन।</em>',crewSub:'पिकअप अनुरोध देखें और जानें आपकी टीम कहाँ मदद कर सकती है।',demoIdentity:'डेमो पहचान',chooseCrew:'अपनी पिकअप टीम चुनें',crewInfo:'हर डेमो टीम के उपकरण, यात्रा समय और क्षमता अलग हैं।',findWork:'काम खोजें',available:'पिकअप अनुरोध',mockNotice:'डेमो दूरी और अनुमान—लाइव लोकेशन नहीं।',dashFooter:'खेत खाली · बेहतर भविष्य का एक डेमो'};
const original={};document.querySelectorAll('[data-i18n],[data-i18n-html]').forEach(el=>{const k=el.dataset.i18n||el.dataset.i18nHtml;original[k]=el.innerHTML});
const t=(en,hindi)=>language==='hi'?hindi:en;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate=d=>new Date(d).toLocaleString(language==='hi'?'hi-IN':'en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'});
let toastTimer, renderVersion=0, refreshing=false, refreshPending=false;
function toast(message){const box=$('#toast');box.textContent=message;box.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('show'),6500)}
function setLanguage(value){language=value;document.documentElement.lang=value;$('#language').value=value;$('#dashLanguage').value=value;document.querySelectorAll('[data-i18n],[data-i18n-html]').forEach(el=>{const key=el.dataset.i18n||el.dataset.i18nHtml;el.innerHTML=value==='hi'?(hi[key]||original[key]):original[key]});$('#useExample').textContent=t('Use example','उदाहरण भरें');$('#crumb').textContent=activeView==='farmer'?t('Farmer dashboard','किसान डैशबोर्ड'):t('Pickup crew dashboard','पिकअप टीम डैशबोर्ड');if(!$('#dashboard').hidden)render().catch(e=>toast(e.message));}
function showView(view){activeView=view;$('#dashboard').hidden=false;$('#farmerView').hidden=view!=='farmer';$('#crewView').hidden=view!=='crew';document.body.style.overflow='hidden';$('#dashboard').scrollTop=0;setLanguage(language);refresh(true);}
function closeView(){$('#dashboard').hidden=true;document.body.style.overflow='';location.hash='choose';}
document.querySelectorAll('[data-open]').forEach(x=>x.addEventListener('click',()=>showView(x.dataset.open)));$('#closeDash').onclick=closeView;$('#backHome').onclick=closeView;$('#dashHome').onclick=e=>{e.preventDefault();closeView()};$('#language').onchange=e=>setLanguage(e.target.value);$('#dashLanguage').onchange=e=>setLanguage(e.target.value);
async function refresh(showLoading=false){if(refreshing){refreshPending=true;return;}refreshing=true;try{if(showLoading){$('#farmerRequests').textContent=t('Loading requests…','अनुरोध लोड हो रहे हैं…');$('#crewRequests').textContent=t('Loading requests…','अनुरोध लोड हो रहे हैं…')}[requests,crews]=await Promise.all([API.listRequests(),API.getCrews()]);let current=$('#crewSelect').value||'A';$('#crewSelect').innerHTML=crews.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');$('#crewSelect').value=current;await render()}catch(e){const message=t('Cannot load requests. Check that the backend is running.','अनुरोध लोड नहीं हो सके। जाँचें कि बैकएंड चल रहा है।');if(showLoading){$('#farmerRequests').textContent=message;$('#crewRequests').textContent=message}toast(e.message)}finally{refreshing=false;if(refreshPending){refreshPending=false;refresh()}}}
function requestBase(r){let status=r.status==='coordinated'?t('Coordinated','संयुक्त कार्य'):r.expired?t('Expired','समय समाप्त'):r.status==='completed'?t('Completed','पूरा हुआ'):r.status==='booked'?t('Booked','बुक किया गया'):r.status==='cancelled'?t('Cancelled','रद्द'):t('Open','खुला है');return `<div class="request-top"><div><span class="request-id">${esc(r.id)}</span><h3>${esc(r.location)}</h3></div><span class="status ${r.expired?'expired':r.status}">${status}</span></div><div class="request-meta"><span>${t('Crop','फसल')} <b>${esc(r.crop)}</b></span><span>${t('Area','क्षेत्रफल')} <b>${esc(r.area)} ${t('acres','एकड़')}</b></span><span>${t('Deadline (IST)','समय सीमा (IST)')} <b>${esc(fmtDate(r.deadline))}</b></span></div>`}
function crewArrival(r){if(!r.booked_at || r.crew?.travel==null)return '';return fmtDate(new Date(new Date(r.booked_at).getTime()+r.crew.travel*60000));}
async function render(){const version=++renderVersion;if(!crews.length)return;const yours=requests.filter(r=>r.owner==='you').sort((a,b)=>Number(!!a.expired)-Number(!!b.expired));$('#farmerCount').textContent=`${yours.length} ${t('REQUESTS','अनुरोध')}`;$('#farmerRequests').innerHTML=yours.length?yours.map(r=>r.shares?.length?teamCard(r):`<article class="request-card">${requestBase(r)}${r.status==='open'?compareCrews(r):''}${r.status==='completed'?completed(r):r.status==='booked'&&r.crew?`<div class="crew-confirmed">✓ ${t('Confirmed','पुष्टि हुई')}: <b>${esc(r.crew.name)}</b> · ${esc(r.crew.equipment)} · ${t('estimated arrival','अनुमानित आगमन')}: ${esc(crewArrival(r))}</div>`:r.status==='cancelled'?`<div class="crew-confirmed">${t('This request was cancelled.','यह अनुरोध रद्द किया गया।')}</div>`:`<div class="request-action">${editButtons(r)}<button class="button button-outline cancel" data-id="${esc(r.id)}">${t('Cancel request','अनुरोध रद्द करें')}</button></div>`}</article>`).join(''):`<div class="request-card">${t('No requests from this browser yet.','इस ब्राउज़र से अभी कोई अनुरोध नहीं।')}</div>`;
document.querySelectorAll('.cancel').forEach(button=>button.onclick=async()=>{if(!confirm(t('Cancel this pickup request?','क्या यह अनुरोध रद्द करें?')))return;button.disabled=true;try{await API.cancel(button.dataset.id);toast(t('Request cancelled.','अनुरोध रद्द हुआ।'))}catch(e){toast(e.message)}finally{button.disabled=false;await refresh()}});
if(activeView!=="crew")return;impact(requests);$('#impactTitle').textContent=t('Platform impact · all crews','सभी टीमों का कुल योगदान');const crew=crews.find(c=>c.id===$('#crewSelect').value)||crews[0];$('#crewDetails').innerHTML=`<span>${t('Equipment','उपकरण')}: <b>${esc(crew.equipment)}</b></span><span>${t('Vehicle capacity','वाहन क्षमता')}: <b>${esc(crew.capacity)} t</b></span>`;const visible=filterRows(crew);$('#crewCount').textContent=`${visible.length} ${t('REQUESTS','अनुरोध')}`;
const cards=await Promise.all(visible.map(async r=>{if(r.shares?.length)return teamCard(r,crew.id);if(r.expired)return '<article class="request-card">'+requestBase(r)+'</article>';if(r.status!=='open')return `<article class="request-card">${requestBase(r)}${bookedCard(r,crew)}</article>`;const e=r.estimates.find(item=>item.crew_id===crew.id);return `<article class="request-card comparison"><div>${requestBase(r)}<div class="request-meta"><span>${t('Distance','दूरी')} <b>${esc(e.distance)} km</b></span><span>${t('Travel','यात्रा')} <b>${esc(e.travel)} min</b></span><span>${t('Collection','संग्रह')} <b>${esc(e.collection)} min</b></span><span>${t('Total incl. buffer','कुल समय')} <b>${esc(e.total)} min</b></span><span>${t('Remaining','शेष समय')} <b>${esc(e.available)} min</b></span><span>${t('Residue / capacity','अवशेष / क्षमता')} <b>${esc(e.tonnes)} / ${esc(crew.capacity)} t</b></span></div><div class="feasibility ${e.eligible?'':'no'}">${e.eligible?t('✓ Can finish before the deadline.','✓ समय पर पूरा हो सकता है।'):'⚠ '+esc(explain(e))}</div><div class="request-action"><span class="request-id">${t('ESTIMATES ARE FOR DEMONSTRATION ONLY','अनुमान केवल प्रदर्शन के लिए हैं')}</span><button class="button button-dark claim" data-id="${esc(r.id)}" ${!e.eligible?'disabled':''}>${t('Claim pickup ↗','पिकअप बुक करें ↗')}</button></div></div>${compareCrews(r,crew.id)}</article>`}));if(version!==renderVersion)return;$('#crewRequests').innerHTML=cards.join('')||`<div class="request-card">${t('No requests match this filter.','अभी कोई अनुरोध नहीं।')}</div>`;
document.querySelectorAll('.claim').forEach(button=>button.onclick=async()=>{button.disabled=true;try{await API.claim(button.dataset.id,crew.id);toast(t('Pickup claimed successfully.','पिकअप सफलतापूर्वक बुक हुआ।'))}catch(e){toast(e.message)}finally{button.disabled=false;await refresh()}});}
$('#crewSelect').onchange=()=>{ $('#crewRequests').textContent=t('Checking availability…','उपलब्धता जाँच रहे हैं…');return render().catch(e=>toast(e.message))};
fetch('/towns').then(r=>r.json()).then(names=>{
    $('#towns').replaceChildren(...names.map(name=>new Option(name,name)));
    $('#townHints').textContent=names.join(' · ');
}).catch(()=>{});
const description = $('#natural');
const review = ['location','crop','area','deadline'];
const corrected = new Set();
const postButton = $('#pickupForm button[type=submit]');
const feedback = $('#fillStatus');
let revision = 0, timer, pending = false;
for (const key of review) {
    const protect = () => corrected.add(key);
    $('#'+key).addEventListener('input',protect);
    $('#'+key).addEventListener('change',protect);
}
function autofill(delay=600) {
    clearTimeout(timer);
    const id = ++revision;
    const text = description.value.trim();
    for (const key of review) if (!corrected.has(key)) $('#'+key).value='';
    pending = Boolean(text);
    postButton.disabled = pending;
    feedback.textContent = text ? t('Reading your description…','विवरण पढ़ रहे हैं…') : '';
    if (!text) return;
    timer = setTimeout(async () => {
        try {
            const draft = await API.extract(text);
            if (id !== revision) return;
            for (const key of review) {
                if (corrected.has(key)) continue;
                $('#'+key).value = (key==='deadline' ? draft.deadline?.slice(0,16) : draft[key]) ?? '';
            }
            const missing = review.some(k=>!$('#'+k).value);
            feedback.textContent = missing ? t('Fill in the blanks below, then review.','नीचे खाली जगह भरें और जाँचें।') :
                t('Details filled in below. Check the date and time before posting.','विवरण भर दिए गए हैं। तारीख और समय जाँचें।');
            feedback.textContent += draft.source === "strands+ollama+rules" ? " · Strands + Qwen + rules" : t(" · Local rules"," · स्थानीय नियम");
            if (corrected.size) feedback.textContent += t(' Your edits were kept.',' आपके बदलाव सुरक्षित हैं।');
        } catch {
            if (id===revision) feedback.textContent=t('Could not autofill. Enter the details below.','विवरण नीचे खुद भरें।');
        } finally {
            if (id===revision) pending=postButton.disabled=false;
        }
    },delay);
}
description.addEventListener('input',()=>autofill());
$('#useExample').onclick=()=>{
    corrected.clear();
    description.value='Mere khet mein 2 acre ki dhan ki parali hai, kal subah 7 baje tak uthwani hai. Location Moga hai.';
    autofill(0);
};
$('#pickupForm').onsubmit=async e=>{e.preventDefault();if(pending||postButton.disabled)return;const deadlineText=$('#deadline').value;const deadline=new Date(deadlineText+':00+05:30');if(!Number.isFinite(deadline.getTime())||deadline<=new Date()){toast(t('Please choose a future deadline in India time.','कृपया भारतीय समय में भविष्य की समय सीमा चुनें।'));return}const location=$('#location').value.trim();if(!location){toast(t('Please enter a location.','कृपया स्थान लिखें।'));return}const button=$('#pickupForm button[type=submit]');button.disabled=true;const label=button.innerHTML;description.disabled=$('#scenario').disabled=$('#useExample').disabled=true;button.textContent=t('Posting…','पोस्ट हो रहा है…');try{const r=await API.createRequest({location,crop:$('#crop').value,area:Number($('#area').value),deadline:deadline.toISOString()});$('#pickupForm').reset();description.value='';corrected.clear();feedback.textContent='';await refresh();toast(t(`Request ${r.id} posted successfully.`,`अनुरोध ${r.id} सफलतापूर्वक पोस्ट हुआ।`));$('#farmerRequests').scrollIntoView({behavior:'smooth',block:'center'})}catch(err){toast(err.message);if(err.created)await refresh()}finally{description.disabled=$('#scenario').disabled=$('#useExample').disabled=false;button.disabled=false;button.innerHTML=label}};
window.addEventListener('focus',()=>{if(!$('#dashboard').hidden)refresh()});setInterval(()=>{if(!$('#dashboard').hidden)refresh()},7000);

function impact(rows){
    const done=rows.filter(r=>r.status==='completed');
    const sum=key=>Number(done.reduce((v,r)=>v+r[key],0).toFixed(2));
    const timely=done.filter(r=>Date.parse(r.completed_at)<=Date.parse(r.deadline)).length;
    const stats=[[done.length,t('Completed','पूरे हुए')],[sum('area'),t('Acres cleared','एकड़ साफ़')],[sum('tonnes'),t('Est. tonnes','अनुमानित टन')],[timely,t('On time','समय पर')]];
    $('#results').innerHTML=stats.map(([n,label])=>`<div><strong>${n}</strong><small>${label}</small></div>`).join('');
}
function remaining(r){
    const minutes=Math.max(0,Math.floor((Date.parse(r.deadline)-Date.now())/60000));
    return minutes ? t(`${Math.floor(minutes/60)}h ${minutes%60}m left`,`${Math.floor(minutes/60)} घंटे ${minutes%60} मिनट शेष`) :
        Date.parse(r.deadline)>Date.now()?t('Under a minute left','एक मिनट से कम'):t('Deadline passed','समय समाप्त');
}
function completed(r){
    return `<div class="crew-confirmed">✓ ${esc(r.crew.name)} · ${esc(fmtDate(r.completed_at))} IST · ${r.tonnes} ${t('estimated tonnes collected','अनुमानित टन इकट्ठा')}</div>`;
}
function bookedCard(r,crew){
    if(r.status==='completed')return completed(r);
    if(r.status==='cancelled')return t('Cancelled','रद्द');
    const finish=fmtDate(Date.parse(r.booked_at)+r.total*60000);
    return `<div class="crew-confirmed">${esc(r.crew.name)} · ${t('Expected finish','अनुमानित समाप्ति')} ${esc(finish)} IST</div>`+
        (crew.id===r.crew_id?`<div class="request-action"><button data-job="complete" data-id="${r.id}" class="button button-dark">${t('Mark collected','संग्रह पूरा')}</button><button data-job="release" data-id="${r.id}" class="button button-outline">${t('Release & rematch','छोड़ें और नई टीम खोजें')}</button></div>`:'');
}
$('#crewRequests').addEventListener('click',async event=>{
    const button=event.target.closest('[data-job]');
    if(!button)return;
    const {job,id}=button.dataset;
    if(!confirm(job==='complete'?t('Confirm the field is cleared?','क्या खेत साफ़ हो गया?'):t('Reopen this job for other crews? Your crew cannot reclaim it.','दूसरी टीमों के लिए खोलें? आपकी टीम इसे फिर नहीं ले सकेगी।')))return;
    button.disabled=true;
    try{
        const row=await API.changeJob(id,$('#crewSelect').value,job);
        toast(job==='complete'?t('Collection recorded.','संग्रह दर्ज हुआ।'):row.recommended?t('Reopened. Recommended crew: ','नई सुझाई गई टीम: ')+row.recommended:t('Reopened. No eligible crew yet.','अभी कोई टीम योग्य नहीं।'));
    }catch(e){toast(e.message)}finally{button.disabled=false;await refresh()}
});
function explain(e){
    if(e.blocked==='released')return t('Withdrew from this pickup','यह अनुरोध छोड़ दिया');
    if(e.blocked==='busy')return t('Busy · expected finish ','व्यस्त · अनुमानित समाप्ति ')+fmtDate(e.busy_until);
    if(e.eligible)return t(`${e.margin} min spare`,`${e.margin} मिनट अतिरिक्त`);
    if(e.available<0)return t('Deadline passed','समय समाप्त');
    if(e.reason.includes('capacity'))return t('Load exceeds capacity','भार क्षमता से अधिक');
    if(e.margin<0)return t(`${-e.margin} min too late`,`${-e.margin} मिनट देर`);
    return e.reason;
}
let currentFilter='all';
function filterRows(crew){
    const options=[
        ['all',t('All','सभी'),r=>!r.expired],
        ['eligible',t('Eligible for me','मेरे लिए योग्य'),r=>r.status==='open'&&r.estimates.some(e=>e.crew_id===crew.id&&e.eligible)],
        ['mine',t('My bookings','मेरी बुकिंग'),r=>(r.status==='booked'&&r.crew_id===crew.id)||r.shares?.some(s=>s.crew===crew.id&&s.phase==='active')],
        ['completed',t('Completed','पूरे हुए'),r=>r.status==='completed'],
        ['expired',t('Expired','समय समाप्त'),r=>r.expired]
    ];
    $('#filters').innerHTML=options.map(([id,label,match])=>
        `<button data-filter="${id}" aria-pressed="${id===currentFilter}">${label} · ${requests.filter(match).length}</button>`).join('');
    return requests.filter(options.find(([id])=>id===currentFilter)[2]);
}
$('#filters').onclick=event=>{
    if(event.target.dataset.filter){
        currentFilter=event.target.dataset.filter;
        render();
    }
};
function editButtons(r){
    const extend=r.suggestion?`<button class="button button-dark" data-edit="${r.id}" data-extend="yes">${t('Extend deadline','समय बढ़ाएँ')}</button>`:'';
    return extend+`<button class="button button-outline" data-edit="${r.id}">${t('Edit request','अनुरोध बदलें')}</button>`;
}
const editor=$('#revision');
const istValue=date=>new Date(Date.parse(date)+330*60000).toISOString().slice(0,16);
$('#farmerRequests').addEventListener('click',event=>{
    const button=event.target.closest('[data-edit]');
    if(!button)return;
    const r=requests.find(row=>row.id===button.dataset.edit);
    const extension=!!button.dataset.extend;
    if(!r||!['open','coordinated'].includes(r.status)||(extension&&!r.suggestion))return;
    const title=extension?t('Extend deadline','समय बढ़ाएँ'):t('Edit request','अनुरोध बदलें');
    editor.innerHTML=`<form id="editForm"><h2 id="editHeading">${title}</h2>
        <p>${esc(r.location)} · ${t('Current deadline','मौजूदा समय सीमा')} ${fmtDate(r.deadline)} IST</p>
        <fieldset ${extension?'hidden disabled':''}>
        <label>${t('Town','शहर')}<input name="location" list="towns" required maxlength="100" value="${esc(r.location)}"></label>
        <label>${t('Crop','फसल')}<select name="crop">${$('#crop').innerHTML}</select></label>
        <label>${t('Acres','एकड़')}<input name="area" type="number" required min="0.1" max="10000" step="0.1" value="${r.area}"></label></fieldset>
        <label>${t('New deadline','नई समय सीमा')} (IST)<input name="deadline" type="datetime-local" required value="${istValue(extension?r.suggestion.deadline:r.deadline)}"></label>
        <p>${t('We’ll check availability again. Saving a deadline does not assign extra crews.','उपलब्धता फिर से जाँची जाएगी।')}</p>
        <p role="alert"></p><div class="request-action"><button class="button button-dark" type="submit">${t('Save changes','बदलाव सहेजें')}</button><button type="button" class="button button-outline">${t('Go back','वापस')}</button></div></form>`;
    editor.setAttribute('aria-labelledby','editHeading');
    const form=$('#editForm'), fields=form.elements;
    fields.crop.value=r.crop;
    form.querySelector('[type=button]').onclick=()=>editor.close();
    form.onsubmit=async event=>{
        event.preventDefault();
        const save=form.querySelector('[type=submit]');
        save.disabled=true;
        try{
            const updated=await API.edit(r.id,{location:fields.location.value,crop:fields.crop.value,area:Number(fields.area.value),
                deadline:new Date(fields.deadline.value+':00+05:30').toISOString(),previous_deadline:r.deadline,extension});
            editor.close();
            toast(updated.plans?.some(p=>p.fits)?t('Updated · plan available','योजना उपलब्ध है'):updated.recommended?t('Updated · recommended crew ','बदला गया · सुझाई गई टीम ')+updated.recommended:t('Updated. No eligible crew yet.','बदला गया। कोई टीम योग्य नहीं है।'));
        }catch(error){form.querySelector('[role=alert]').textContent=error.message}
        finally{save.disabled=false;await refresh()}
    };
    editor.showModal();
});
const expanded=new Set();
function compareCrews(row,selected){
    const list=row.estimates, best=list.find(e=>e.crew_id===row.recommended), alt=row.suggestion;
    const count=list.filter(e=>e.eligible).length;
    const summary=best?t(`Crew ${best.crew_id} · fastest solo finish, ${best.margin} min spare`,`टीम ${best.crew_id} सबसे पहले काम पूरा करेगी · ${best.margin} मिनट अतिरिक्त`):
        row.expired?t('Deadline passed','समय समाप्त'):t('No single crew can clear the whole field by this deadline.','कोई एक टीम समय पर पूरा नहीं कर सकती।');
    const hint=best||row.plans?.length?'':alt?t(`Crew ${alt.crew_id} could finish by ${fmtDate(alt.finish)}. Suggested deadline: ${fmtDate(alt.deadline)} IST.`,`टीम ${alt.crew_id} का अनुमानित समापन ${fmtDate(alt.finish)}। सुझाई गई समय सीमा: ${fmtDate(alt.deadline)} IST।`):
        t('More time alone won’t help. Check capacity and crew availability.','केवल समय बढ़ाना पर्याप्त नहीं है। क्षमता और उपलब्धता जाँचें।');
    const clock=value=>istValue(value).slice(0,10)===istValue(row.deadline).slice(0,10)?
        new Date(value).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}):fmtDate(value);
    const rows=list.map(e=>{
        const time=value=>e.blocked||!value?'—':clock(value);
        return `<tr class="${e.crew_id===row.recommended?'topPick':''} ${selected===e.crew_id?'activeRow':''}">
        <th scope="row">${e.crew_id===row.recommended?'★ ':''}${e.crew_id}</th><td>${time(e.arrival)}</td><td>${time(e.finish)}</td>
        <td class="${e.eligible?'yes':'late'}">${esc(explain(e))}</td></tr>`;
    }).join('');
    const key=row.id+(selected||'farmer');
    return `<aside class="crew-compare">${!row.expired||row.suggestion?planPanel(row,selected):''}<div class="best ${best?'':row.plans?.some(p=>p.fits)?'solo-note':'warn'}">
        ${row.released.length?t('Reopened · ','फिर खुला · '):''}${row.expired?'':remaining(row)+' · '}${count}/${list.length} ${t('eligible alone','अकेले योग्य')}<br><strong>${summary}</strong>
        ${hint?'<small>'+hint+'</small>':''}</div>
        ${row.expired?'':`<table><thead><tr><th>${t('Crew','टीम')}</th><th>${t('Arrival','आगमन')}</th><th>${t('Finish','समाप्ति')}</th><th>${t('Status','स्थिति')}</th></tr></thead><tbody>${rows}</tbody></table>`}
        <details data-help="${key}" ${expanded.has(key)?'open':''}><summary>${t('How matching works','मिलान कैसे होता है')}</summary>
        <small>${t('We estimate travel from a crew’s starting point or last completed town, then add collection, loading and a 20-minute buffer. Only available crews with enough capacity and equipment qualify. Earliest finish wins the recommendation.','यात्रा में संग्रह, लोडिंग और 20 मिनट अतिरिक्त जोड़ते हैं। पर्याप्त क्षमता और उपकरण वाली उपलब्ध टीमों में सबसे पहले काम पूरा करने वाली टीम सुझाई जाती है।')}</small></details>
        <small>${t('IST · Matching powered by Amazon Corretto','IST · मिलान के लिए Amazon Corretto')}</small></aside>`;
}
document.addEventListener('toggle',event=>{
    const key=event.target.dataset?.help;
    if(key&&event.target.isConnected)event.target.open?expanded.add(key):expanded.delete(key);
},true);

// Rehearsal preset. The relative deadline is calculated entirely in India time.
$('#scenario').onclick=()=>{
    corrected.clear();
    description.value='10 acre dhan ki parali. Location Moga hai.';
    autofill(0);
    $('#deadline').value=istValue(new Date(Date.now()+6*3600000).toISOString());
    corrected.add('deadline');
};
function planPanel(row,selected){
    const repair=row.status==='coordinated';
    const plans=(row.plans||[]).filter(p=>repair||p.team.length>1);
    if(!plans.length && !repair && !row.suggestion)return '';
    const top=plans[0];
    const label=repair?t('Reassign remaining work','बचा काम बाँटें'):t('Parallel clearance','मिलकर सफ़ाई');
    if(!top){
        if(row.suggestion)return `<p class="team-note">${t('Suggested deadline','सुझाई गई समय सीमा')} · ${fmtDate(row.suggestion.deadline)} IST</p>`;
        return `<p class="team-note">${t('No free team can cover the remaining load. Recheck after an active crew finishes.','खाली टीमें पर्याप्त नहीं हैं। काम पूरा होने के बाद फिर जाँचें।')}</p>`;
    }
    return `<section class="plans"><div class="plan-title">${label} · ${repair?row.unassigned:row.area} ${t('acres','एकड़')}</div>${plans.map((p,i)=>{
        const names=p.team.map(s=>s.crew).join(' + ');
        const spare=crews.filter(c=>!p.team.some(x=>x.crew===c.id)&&row.estimates?.some(e=>e.crew_id===c.id&&!e.blocked)).map(c=>c.id).join(' + ');
        const tag=i===0?t('Fastest','सबसे तेज़'):spare?t('Leaves '+spare+' free',spare+' खाली'):t('Fewer crews','कम टीमें');
        const stats=p.team.map(s=>`<div class="portion"><b>${t('Crew','टीम')} ${s.crew}</b>
        <span>${s.acres} ${t('acres','एकड़')} · ${s.tonnes} t</span><span>${Math.floor(s.minutes/60)}h ${s.minutes%60}m</span></div>`).join('');
        const ribbon=p.team.map(s=>`<i class="stripe-${s.crew}" style="flex:${s.units}"></i>`).join('');
        const reserve=p.fits&&!selected?`<button class="button button-dark" data-reserve="${esc(p.key)}" data-id="${row.id}">${repair?t('Assign','काम दें'):t('Reserve','आरक्षित करें')} ${names}</button>`:'';
        return `<div class="option"><div class="plan-head"><strong>${names}</strong><span>${tag}</span></div>
        <div class="ribbon" aria-hidden="true">${ribbon}</div>${stats}
        <div class="timing">${t('Field clear by','सफ़ाई पूरी')} ${fmtDate(p.finish)} IST · ${p.fits?t(p.margin+' min spare',p.margin+' मिनट अतिरिक्त'):t(-p.margin+' min late',-p.margin+' मिनट देर')}</div>${reserve}</div>`;
    }).join('')}
    ${row.suggestion?`<p class="team-note">${t('Suggested deadline','सुझाई गई समय सीमा')} · ${fmtDate(row.suggestion.deadline)} IST</p>`:''}
    <small>${t('Simulated dispatch · one load per assignment. The farmer reserves the whole plan.','डेमो · हर टीम एक खेप। किसान पूरी योजना चुनता है।')}</small></section>`;
}
function teamCard(r,cid){
    const complete=r.status==='completed';
    const entries=r.shares.map(s=>{
        const active=s.phase==='active', mine=active&&s.crew===cid;
        const state=active?t('Assigned','काम मिला'):s.phase==='done'?t('Collected','पूरा हुआ'):t('Withdrew','टीम हटी');
        const note=active?t('Finish','समाप्ति')+' '+fmtDate(s.finish)+' IST':s.done/10+' '+t('acres cleared','एकड़ साफ़');
        return `<div class="assignment"><div><b>${t('Crew','टीम')} ${s.crew} · ${s.units/10} ${t('acres','एकड़')}</b><small>${state} · ${note}</small></div>
        ${mine?`<div class="job-controls"><button class="button button-dark" data-share="${s.id}" data-op="complete">${t('Finish my share','मेरा काम पूरा')}</button>
        <button class="button button-outline" data-share="${s.id}" data-op="withdraw">${t('Report breakdown','खराबी बताएँ')}</button></div>`:''}</div>`;
    }).join('');
    const recovery=r.unassigned>0?planPanel(r,cid):'';
    const change=!cid&&r.suggestion?`<button class="button button-outline" data-edit="${r.id}" data-extend="yes">${t('Extend deadline','समय बढ़ाएँ')}</button>`:'';
    return `<article class="request-card teamcard" data-field="${r.id}">${requestBase(r)}
        <div class="plan-head"><b>${r.cleared} / ${r.area} ${t('acres cleared','एकड़ साफ़')}</b><strong>${complete?t('Completed','पूरा हुआ'):remaining(r)}</strong></div>
        <progress max="${r.area}" value="${r.cleared}"></progress>
        ${r.unassigned?`<p class="team-note">${r.unassigned} ${t('acres need a replacement','एकड़ के लिए नई टीम चाहिए')}</p>`:''}
        ${r.overdue?`<p class="team-note">${t('Estimated finish passed. Confirm crew progress.','अनुमानित समय बीता। प्रगति जाँचें।')}</p>`:''}
        ${entries}${recovery}${change}
        ${complete?`<div class="crew-confirmed">✓ ${fmtDate(r.completed_at)} IST · ${r.tonnes} ${t('estimated tonnes collected','अनुमानित टन इकट्ठा')}</div>`:''}</article>`;
}
$('#farmerRequests').addEventListener('click',async ev=>{
    const b=ev.target.closest('[data-reserve]');
    if(!b||!confirm(t('Reserve these simulated crew assignments together?','इन टीमों को एक साथ काम दें?')))return;
    b.disabled=true;
    try{await API.reserve(b.dataset.id,b.dataset.reserve);toast(t('Team reserved','टीमें आरक्षित'))}
    catch(e){toast(e.message)}finally{b.disabled=false;await refresh()}
});
$('#crewRequests').addEventListener('click',async ev=>{
    const b=ev.target.closest('[data-share]');
    if(!b)return;
    const id=b.closest('[data-field]').dataset.field;
    const crew_id=$('#crewSelect').value, share_id=Number(b.dataset.share),action=b.dataset.op;
    const share=requests.find(r=>r.id===id)?.shares.find(s=>s.id===share_id);
    if(!share||share.crew!==crew_id)return;
    let cleared=0;
    if(action==='withdraw'){
        const answer=prompt(t(`How many of your ${share.units/10} acres did you clear? Only the unfinished part will be reassigned.`,`${share.units/10} एकड़ में कितना साफ़ किया? सिर्फ बचा काम दोबारा बाँटा जाएगा।`),'0');
        if(answer===null)return;
        cleared=Number(answer);
        if(!answer.trim()||!Number.isFinite(cleared)||cleared<0||cleared>=share.units/10||!Number.isInteger(cleared*10)){
            toast(t('Enter a smaller area in 0.1 acre steps or finish your share.','0.1 एकड़ के चरणों में कम क्षेत्र भरें।'));return;
        }
    }else if(!confirm(t('Confirm your entire share was collected?','क्या आपका पूरा हिस्सा साफ़ हुआ?')))return;
    b.disabled=true;
    try{
        const updated=await API.share(id,{crew_id,share_id,action,cleared});
        toast(updated.status==='completed'?t('Field cleared','खेत साफ़'):t('Progress saved','प्रगति दर्ज हुई'));
    }catch(e){toast(e.message)}finally{b.disabled=false;await refresh()}
});
