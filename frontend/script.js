const $ = s => document.querySelector(s);
let language='en', activeView='farmer', crews=[], requests=[];
const hi={example:'उदाहरण भरें',navHow:'कैसे काम करता है',navImpact:'हमारा उद्देश्य',getStarted:'शुरू करें ↗',heroTag:'मिलकर एक बेहतर भविष्य की ओर',heroTitle:'थोड़ा कम धुआँ।<br><em>कहीं ज़्यादा संभावनाएँ।</em>',heroCopy:'किसानों और पिकअप टीमों को जोड़कर फसल अवशेष को दें नया भविष्य—और हर खेत को नई शुरुआत।',heroButton:'शुरू करें ↗',heroLearn:'जानें कैसे काम करता है ↓',caption:'हर खेत से बदलाव की शुरुआत',chooseTag:'आइए शुरू करें',chooseTitle:'जब हम साथ आते हैं,<br><em>अच्छी चीज़ें उगती हैं।</em>',chooseCopy:'चाहे आपको पराली उठवानी हो या आपकी टीम मदद के लिए तैयार हो, यहाँ आपके लिए जगह है।',farmerTitle:'मैं किसान हूँ',farmerCopy:'अपने खेत को अगली फसल के लिए तैयार करें।',crewTitle:'मैं पिकअप टीम से हूँ',crewCopy:'आसपास के खेतों में मदद पहुँचाएँ।',howTag:'आसान और सरल',howTitle:'खेत से भविष्य तक,<br><em>तीन आसान कदम।</em>',howCopy:'तालमेल में कम समय। ज़रूरी कामों के लिए ज़्यादा समय।',step1:'अपने खेत के बारे में बताएं',step1copy:'फसल, क्षेत्रफल, जगह और पिकअप की समय सीमा बताएं।',step2:'टीम आपका अनुरोध देखेगी',step2copy:'पिकअप टीमें देखेंगी कि वे समय पर काम पूरा कर सकती हैं या नहीं।',step3:'नई फसल की तैयारी करें',step3copy:'पिकअप की पुष्टि पाएं और खेत को अगले मौसम के लिए तैयार करें।',missionTag:'एक साझा उद्देश्य',missionTitle:'आपके खेत के लिए बेहतर।<br><em>हमारी हवा के लिए बेहतर।</em>',missionCopy:'फसल अवशेष भी एक संसाधन है। साथ मिलकर हम उसे उठाना आसान बना सकते हैं और जलाने का विकल्प दे सकते हैं।',join:'बदलाव का हिस्सा बनें ↗',footerText:'बेहतर भविष्य की शुरुआत खेत से।',demoMode:'डेमो मोड',home:'मुख्य पृष्ठ',farmerTag:'किसान डैशबोर्ड',farmerHeading:'आइए आपका खेत <em>तैयार करें।</em>',farmerSub:'बताएं कि क्या उठवाना है। हम आपका अनुरोध पिकअप टीम तक पहुँचाने में मदद करेंगे।',stepOne:'कदम ०१',tellField:'अपने खेत के बारे में बताएं',describe:'अंग्रेज़ी, हिंदी या हिंग्लिश में लिखें। पोस्ट करने से पहले सब जाँच सकते हैं।',inYourWords:'अपने शब्दों में <span class="optional">(वैकल्पिक)</span>',extract:'✦ &nbsp; जानकारी निकालें',simulated:'जानकारी निकालें · सभी विवरण जाँचें',stepTwo:'कदम ०२',review:'पिकअप विवरण जाँचें',reviewCopy:'पोस्ट करने से पहले सब कुछ सही कर लें।',location:'गाँव / स्थान',crop:'फसल का प्रकार',selectCrop:'फसल चुनें',paddy:'धान / चावल',wheat:'गेहूँ',sugarcane:'गन्ना',other:'अन्य',area:'भूमि क्षेत्रफल (एकड़)',deadline:'अंतिम समय सीमा (भारतीय समय)',post:'पिकअप अनुरोध पोस्ट करें ↗',goodToKnow:'ध्यान दें',goodCopy:'यह डेमो है। इसी सर्वर का उपयोग करने वाले अनुरोध देख सकते हैं; केवल काल्पनिक जानकारी दें। रद्द करने के लिए यही ब्राउज़र रखें।',nextTitle:'आगे क्या होगा?',nextCopy:'टीम आपका अनुरोध देखकर समय पर काम पूरा कर सके तो उसे बुक कर सकती है।',yourActivity:'आपकी गतिविधि',yourRequests:'आपके पिकअप अनुरोध',crewTag:'पिकअप टीम डैशबोर्ड',crewHeading:'बदलाव लाने का <em>अच्छा दिन।</em>',crewSub:'पिकअप अनुरोध देखें और जानें आपकी टीम कहाँ मदद कर सकती है।',demoIdentity:'डेमो पहचान',chooseCrew:'अपनी पिकअप टीम चुनें',crewInfo:'हर डेमो टीम के उपकरण, यात्रा समय और क्षमता अलग हैं।',findWork:'काम खोजें',available:'पिकअप अनुरोध',mockNotice:'डेमो दूरी और अनुमान—लाइव लोकेशन नहीं।',dashFooter:'परालीसेतु · बेहतर भविष्य का एक डेमो'};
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
function requestBase(r){let status=r.status==='completed'?t('Completed','पूरा हुआ'):r.status==='booked'?t('Booked','बुक किया गया'):r.status==='cancelled'?t('Cancelled','रद्द'):t('Open','खुला है');return `<div class="request-top"><div><span class="request-id">${esc(r.id)}</span><h3>${esc(r.location)}</h3></div><span class="status ${r.status==='booked'?'booked':''}">${status}</span></div><div class="request-meta"><span>${t('Crop','फसल')} <b>${esc(r.crop)}</b></span><span>${t('Area','क्षेत्रफल')} <b>${esc(r.area)} ${t('acres','एकड़')}</b></span><span>${t('Deadline (IST)','समय सीमा (IST)')} <b>${esc(fmtDate(r.deadline))}</b></span></div>`}
function crewArrival(r){if(!r.booked_at || r.crew?.travel==null)return '';return fmtDate(new Date(new Date(r.booked_at).getTime()+r.crew.travel*60000));}
async function render(){const version=++renderVersion;if(!crews.length)return;const yours=requests.filter(r=>r.owner==='you');$('#farmerCount').textContent=`${yours.length} ${t('REQUESTS','अनुरोध')}`;$('#farmerRequests').innerHTML=yours.length?yours.map(r=>`<article class="request-card">${requestBase(r)}${r.status==='open'?compareCrews(r):''}${r.status==='completed'?completed(r):r.status==='booked'&&r.crew?`<div class="crew-confirmed">✓ ${t('Confirmed','पुष्टि हुई')}: <b>${esc(r.crew.name)}</b> · ${esc(r.crew.equipment)} · ${t('estimated arrival','अनुमानित आगमन')}: ${esc(crewArrival(r))}</div>`:r.status==='cancelled'?`<div class="crew-confirmed">${t('This request was cancelled.','यह अनुरोध रद्द किया गया।')}</div>`:`<div class="crew-confirmed">${t('Waiting for a crew.','टीम का इंतज़ार है।')}</div><div class="request-action"><button class="button button-outline cancel" data-id="${esc(r.id)}">${t('Cancel request','अनुरोध रद्द करें')}</button></div>`}</article>`).join(''):`<div class="request-card">${t('No requests from this browser yet.','इस ब्राउज़र से अभी कोई अनुरोध नहीं।')}</div>`;
document.querySelectorAll('.cancel').forEach(button=>button.onclick=async()=>{if(!confirm(t('Cancel this pickup request?','क्या यह अनुरोध रद्द करें?')))return;button.disabled=true;try{await API.cancel(button.dataset.id);toast(t('Request cancelled.','अनुरोध रद्द हुआ।'))}catch(e){toast(e.message)}finally{button.disabled=false;await refresh()}});
if(activeView!=="crew")return;impact(requests);const crew=crews.find(c=>c.id===$('#crewSelect').value)||crews[0];$('#crewDetails').innerHTML=`<span>${t('Equipment','उपकरण')}: <b>${esc(crew.equipment)}</b></span><span>${t('Vehicle capacity','वाहन क्षमता')}: <b>${esc(crew.capacity)} t</b></span>`;$('#crewCount').textContent=`${requests.length} ${t('REQUESTS','अनुरोध')}`;
const cards=await Promise.all(requests.map(async r=>{if(r.status!=='open')return `<article class="request-card">${requestBase(r)}${bookedCard(r,crew)}</article>`;const e=r.estimates.find(item=>item.crew_id===crew.id);return `<article class="request-card comparison"><div>${requestBase(r)}<div class="request-meta"><span>${t('Distance','दूरी')} <b>${esc(e.distance)} km</b></span><span>${t('Travel','यात्रा')} <b>${esc(e.travel)} min</b></span><span>${t('Collection','संग्रह')} <b>${esc(e.collection)} min</b></span><span>${t('Total incl. buffer','कुल समय')} <b>${esc(e.total)} min</b></span><span>${t('Remaining','शेष समय')} <b>${esc(e.available)} min</b></span><span>${t('Residue / capacity','अवशेष / क्षमता')} <b>${esc(e.tonnes)} / ${esc(crew.capacity)} t</b></span></div><div class="feasibility ${e.eligible?'':'no'}">${e.eligible?t('✓ Can finish before the deadline.','✓ समय पर पूरा हो सकता है।'):'⚠ '+esc(explain(e))}</div><div class="request-action"><span class="request-id">${t('ESTIMATES ARE FOR DEMONSTRATION ONLY','अनुमान केवल प्रदर्शन के लिए हैं')}</span><button class="button button-dark claim" data-id="${esc(r.id)}" ${!e.eligible?'disabled':''}>${t('Claim pickup ↗','पिकअप बुक करें ↗')}</button></div></div>${compareCrews(r,crew.id)}</article>`}));if(version!==renderVersion)return;$('#crewRequests').innerHTML=cards.join('')||`<div class="request-card">${t('No requests yet.','अभी कोई अनुरोध नहीं।')}</div>`;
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
    description.value='Mere khet mein 2 acre ki dhan ki parali hai, kal subah 7 baje tak uthwani hai. Location Moga hai.';
    autofill(0);
};
$('#pickupForm').onsubmit=async e=>{e.preventDefault();if(pending||postButton.disabled)return;const deadlineText=$('#deadline').value;const deadline=new Date(deadlineText+':00+05:30');if(!Number.isFinite(deadline.getTime())||deadline<=new Date()){toast(t('Please choose a future deadline in India time.','कृपया भारतीय समय में भविष्य की समय सीमा चुनें।'));return}const location=$('#location').value.trim();if(!location){toast(t('Please enter a location.','कृपया स्थान लिखें।'));return}const button=$('#pickupForm button[type=submit]');button.disabled=true;const label=button.innerHTML;description.disabled=$('#useExample').disabled=true;button.textContent=t('Posting…','पोस्ट हो रहा है…');try{const r=await API.createRequest({location,crop:$('#crop').value,area:Number($('#area').value),deadline:deadline.toISOString()});$('#pickupForm').reset();description.value='';corrected.clear();feedback.textContent='';await refresh();toast(t(`Request ${r.id} posted successfully.`,`अनुरोध ${r.id} सफलतापूर्वक पोस्ट हुआ।`));$('#farmerRequests').scrollIntoView({behavior:'smooth',block:'center'})}catch(err){toast(err.message);if(err.created)await refresh()}finally{description.disabled=$('#useExample').disabled=false;button.disabled=false;button.innerHTML=label}};
window.addEventListener('focus',()=>{if(!$('#dashboard').hidden)refresh()});setInterval(()=>{if(!$('#dashboard').hidden)refresh()},15000);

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
    if(e.available<=0)return t('Deadline passed','समय समाप्त');
    if(e.reason.includes('capacity'))return t('Load exceeds capacity','भार क्षमता से अधिक');
    if(e.margin<0)return t(`${-e.margin} min too late`,`${-e.margin} मिनट देर`);
    return e.reason;
}
function recommendation(row){
    const best=row.estimates.find(e=>e.crew_id===row.recommended);
    const notice=row.released.length?t('Reopened after withdrawal · ','टीम हटने पर फिर खुला · '):'';
    return `<div class="best">${notice}${remaining(row)}<br>${best?t(`Recommended: Crew ${best.crew_id} · earliest finish, ${best.margin} min spare`,`सुझाव: टीम ${best.crew_id} · सबसे पहले पूरी होगी, ${best.margin} मिनट अतिरिक्त`):t('No available crew can meet this deadline.','कोई उपलब्ध टीम समय पर नहीं पहुँच सकती।')}</div>`;
}

function compareCrews(row, selected) {
    const estimates = row.estimates;
    const count = estimates.filter(item => item.eligible).length;
    const heading = t(`${count} of ${estimates.length} crews eligible`, `${estimates.length} में से ${count} टीमें योग्य`);
    const rows = estimates.map(item => {
        const current = selected === item.crew_id ? ' current' : '';
        const label = item.eligible ? t('Eligible','योग्य') : t('Ineligible','अयोग्य');
        const timing = item.finish && !item.blocked ? `${t('Arrive','आगमन')} ${esc(fmtDate(item.arrival))}<br>${t('Clear by','काम पूरा')} ${esc(fmtDate(item.finish))}` : '';
        return `<div class="compare-row${current}"><strong>${t('Crew','टीम')} ${esc(item.crew_id)}</strong>
          <b class="${item.eligible?'yes':'late'}">${label}</b><small>${esc(explain(item))}<br>${timing}</small></div>`;
    });
    return `<aside class="crew-compare">${recommendation(row)}<strong>${heading}</strong><small>${t('IST · includes 20 min buffer','IST · 20 मिनट अतिरिक्त')}</small><small>Amazon ${esc(estimates[0].engine)} · local</small>${rows.join('')}</aside>`;
}
