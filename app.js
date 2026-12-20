const STORAGE_KEY = 'accuClinicSystemV1';
const ROLE_KEY = 'accuClinicRoleV2';

const seed = {
  patients: [],
  consultations: [],
  labOrders: [],
  radiologyOrders: [],
  pharmacyReturns: [],
  diagnosticRefunds: [],
  onlineOrders: [],
  cashierQueue: [],
  inventory: [],
  labSupplies: [],
  labSupplyMovements: [],
  services: [
    {id:'SRV-CONSULT',type:'Consultation',name:'General Consultation',price:500},
    {id:'SRV-CBC',type:'Laboratory',name:'CBC',price:350},
    {id:'SRV-UA',type:'Laboratory',name:'Urinalysis',price:150},
    {id:'SRV-FBS',type:'Laboratory',name:'Fasting Blood Sugar',price:180},
    {id:'SRV-LIPID',type:'Laboratory',name:'Lipid Profile',price:650},
    {id:'SRV-XRAY',type:'Radiology',name:'Chest X-ray',price:600},
    {id:'SRV-US-WA',type:'Radiology',name:'Ultrasound – Whole Abdomen',price:950}
  ],
  transactions: [],
  clinic: {
    name:'ACCU Laboratory and Diagnostic Center',
    tradeName:'ACCU Laboratory and Diagnostic Center',
    address:'Doña Brigida, Tolosa, Leyte',
    contact:'',
    servicePhone:'(0945) 168 5131',
    serviceEmail:'labdiagnosticcenteraccu@gmail.com',
    tin:'',
    branchCode:'',
    taxType:'NON-VAT',
    vatRate:12,
    invoiceLabel:'INVOICE',
    invoicePrefix:'INV-',
    invoiceDigits:7,
    invoiceNextNumber:1,
    paymentReceiptPrefix:'PR-',
    paymentReceiptDigits:7,
    paymentReceiptNextNumber:1,
    permitNo:'',
    permitDate:'',
    min:'',
    machineSerial:'',
    receiptFooter:'Thank you for choosing ACCU.'
  },
  pharmacyEntity: {
    name:'',
    tradeName:'',
    address:'',
    contact:'',
    tin:'',
    branchCode:'',
    taxType:'NON-VAT',
    vatRate:12,
    invoiceLabel:'INVOICE',
    invoicePrefix:'PH-',
    invoiceDigits:7,
    invoiceNextNumber:1,
    paymentReceiptPrefix:'PH-PR-',
    paymentReceiptDigits:7,
    paymentReceiptNextNumber:1,
    permitNo:'',
    permitDate:'',
    min:'',
    machineSerial:'',
    receiptFooter:'Thank you.'
  },
  practitioners: [],
  meta:{schemaVersion:12,interopProfile:'HL7 FHIR R4 / PH Core draft-aligned',lastMigration:''},
  audit: [{ts:new Date().toISOString(),user:'System',action:'System initialized'}]
};

const TITLES = {
  dashboard:'Dashboard', patients:'Patient Registry', consultations:'Consultations', laboratory:'Laboratory', radiology:'Radiology',
  pharmacy:'Pharmacy', pos:'POS / Billing', reports:'Reports', interop:'Interoperability', settings:'Administration', operations:'Operations'
};

const ICONS = {dashboard:'⌂',patients:'👤',consultations:'🩺',laboratory:'🧪',radiology:'☢',pharmacy:'💊',pos:'▣',reports:'▤',interop:'⇄',settings:'⚙'};
const SHORT_LABELS = {dashboard:'Home',patients:'Patients',consultations:'Consult',laboratory:'Lab',radiology:'Radiology',pharmacy:'Pharmacy',pos:'POS',reports:'Sales',interop:'Interop',settings:'Admin'};

const ROLE_CONFIG = {
  'Administrator': {
    views:['dashboard','patients','consultations','laboratory','radiology','pharmacy','pos','reports','interop','settings','operations'],
    actions:['addPatient','createConsult','completeConsult','queueStatus','createLab','labStatus','labResult','sendResultEmail','createRadiology','radiologyStatus','addMedicine','pharmacyReturn','diagnosticRefund','onlineOrderStatus','approveRxOrder','addLabSupply','useLabSupply','checkout','export','interopConfig','manageServices','managePractitioners'],
    bottom:['dashboard','patients','laboratory','radiology','pos'],
    context:'Full administrative access across clinic, laboratory, radiology, pharmacy, billing, reporting, interoperability and user management.',
    quick:{type:'view',target:'pos',label:'+ New Transaction'}
  },
  'Receptionist': {
    views:['dashboard','patients','consultations','laboratory','radiology','operations'],
    actions:['addPatient','createConsult','queueStatus','createLab','createRadiology'],
    bottom:['dashboard','patients','consultations','laboratory','radiology'],
    context:'Front desk access for registration, consultation queueing, laboratory requests and radiology requests.',
    quick:{type:'action',target:'patient',label:'+ Add Patient'}
  },
  'Physician': {
    views:['dashboard','patients','consultations','laboratory','radiology','operations'],
    actions:['completeConsult'],
    bottom:['dashboard','consultations','patients','laboratory','radiology'],
    context:'Clinical access for patient encounters and diagnostic requests, with read-only access to released laboratory and radiology results.',
    quick:{type:'view',target:'consultations',label:'My Patient Queue'}
  },
  'Medical Technologist': {
    views:['dashboard','laboratory'],
    actions:['createLab','labStatus','labResult','sendResultEmail','addLabSupply','useLabSupply'],
    bottom:['dashboard','laboratory'],
    context:'Laboratory workbench for specimen workflow, result encoding, validation, release and laboratory supply management.',
    quick:{type:'view',target:'laboratory',label:'Open Lab Queue'}
  },
  'Radiologic Technologist': {
    views:['dashboard','radiology'],
    actions:['createRadiology','radiologyStatus'],
    bottom:['dashboard','radiology'],
    context:'Radiology worklist for imaging, technical notes and transcription of physician-supplied reports. Only a Radiologist can verify and release.',
    quick:{type:'view',target:'radiology',label:'Open Radiology Worklist'}
  },
  'Radiologist': {
    views:['dashboard','patients','radiology'],
    actions:['radiologyStatus','radiologyReport','sendResultEmail'],
    bottom:['dashboard','radiology','patients'],
    context:'Radiology reporting workspace for reviewing images, verifying transcribed reports and final release.',
    quick:{type:'view',target:'radiology',label:'Open Reporting Queue'}
  },
  'Pharmacist': {
    views:['dashboard','pharmacy','pos','operations'],
    actions:['addMedicine','pharmacyReturn','onlineOrderStatus','approveRxOrder','checkout'],
    bottom:['dashboard','pharmacy','pos'],
    context:'Pharmacy access for medicines, retail products, inventory, online orders, dispensing and controlled returns.',
    quick:{type:'view',target:'pos',label:'+ Pharmacy Sale'}
  },
  'Pharmacy Assistant': {
    views:['dashboard','pharmacy','pos','operations'],
    actions:['pharmacyReturn','onlineOrderStatus','checkout'],
    bottom:['dashboard','pharmacy','pos'],
    context:'Pharmacy support access for product lookup, POS, stock-handling workflows, returns and online-order preparation. Product master data and prescription approval remain restricted.',
    quick:{type:'view',target:'pos',label:'+ Pharmacy Sale'}
  },
  'Cashier': {
    views:['dashboard','pos','reports','operations'],
    actions:['checkout','diagnosticRefund'],
    bottom:['dashboard','pos','reports'],
    context:'Cashier access for billing, payment collection and transaction review.',
    quick:{type:'view',target:'pos',label:'+ New Transaction'}
  }
};

const COMM_DEPARTMENTS=['Reception','Consultation','Laboratory','Radiology','Pharmacy','Cashier','Administration'];
const CONSULT_SPECIALTIES=['OB-GYNE','Pediatrics','Internal Medicine'];
const QUEUE_STATUSES=['For Vitals','Vitals Done','Waiting for Doctor','Called','In Consultation','Completed','No Show','Cancelled'];
let communications={notifications:[],reads:[],messages:[]};
let messageRecipients=[];
let communicationTab='notifications';
const NOTIFICATION_SOUND_KEY='accu:notification-sound';
const DESKTOP_ALERT_KEY='accu:desktop-alerts';
const NOTIFICATION_VIBRATION_KEY='accu:notification-vibration';
let deferredInstallPrompt=null;
let notificationAudioContext=null;
let notificationAudioUnlocked=false;
const notificationAudioNormal=new Audio('sounds/notification.wav');
const notificationAudioUrgent=new Audio('sounds/urgent.wav');
[notificationAudioNormal,notificationAudioUrgent].forEach(a=>{a.preload='auto';a.volume=1;});

function notificationSoundEnabled(){return localStorage.getItem(NOTIFICATION_SOUND_KEY)!=='off'}
function notificationAllowsSound(notification={}){
  const meta=notification?.metadata||{};
  if(notification?.sound_enabled===false||meta.sound===false||meta.playSound===false)return false;
  return true;
}
function desktopAlertsEnabled(){return localStorage.getItem(DESKTOP_ALERT_KEY)==='on'&&('Notification' in window)&&Notification.permission==='granted'}
function notificationVibrationEnabled(){return localStorage.getItem(NOTIFICATION_VIBRATION_KEY)!=='off'}
function playNotificationVibration(notification={}){
  if(!notificationVibrationEnabled()||!('vibrate' in navigator))return;
  try{
    const warning=notification.severity==='warning'||notification.requires_ack;
    navigator.vibrate(warning?[180,80,220]:[120,60,120]);
  }catch{}
}
window.toggleNotificationVibration=function(){
  localStorage.setItem(NOTIFICATION_VIBRATION_KEY,notificationVibrationEnabled()?'off':'on');
  if(notificationVibrationEnabled()&&('vibrate' in navigator))try{navigator.vibrate(70)}catch{}
  openCommunications('notifications');
};
function updateNotificationSoundUI(){
  const btn=document.getElementById('notificationSoundToggle');
  if(!btn)return;
  const on=notificationSoundEnabled();
  btn.textContent=on?'🔊':'🔇';
  btn.classList.toggle('muted-sound',!on);
  btn.setAttribute('aria-label',on?'Mute notification sounds':'Enable notification sounds');
  btn.title=on?'Notification sound on':'Notification sound muted';
}
function unlockNotificationAudio(){
  try{
    if(!notificationAudioContext&&('AudioContext' in window||'webkitAudioContext' in window))notificationAudioContext=new (window.AudioContext||window.webkitAudioContext)();
    if(notificationAudioContext?.state==='suspended')notificationAudioContext.resume();
  }catch{}
  if(notificationAudioUnlocked)return;
  notificationAudioUnlocked=true;
  // Prime both real audio files during a user gesture so later realtime alerts can play.
  [notificationAudioNormal,notificationAudioUrgent].forEach(a=>{
    try{
      const oldMuted=a.muted;a.muted=true;a.currentTime=0;
      const r=a.play();
      if(r&&typeof r.then==='function')r.then(()=>{a.pause();a.currentTime=0;a.muted=oldMuted}).catch(()=>{a.muted=oldMuted});
      else {a.pause();a.currentTime=0;a.muted=oldMuted}
    }catch{}
  });
}
function playSynthFallback(notification={}){
  try{
    unlockNotificationAudio();
    const ctx=notificationAudioContext;if(!ctx)return;
    const now=ctx.currentTime;
    const warning=notification.severity==='warning'||notification.requires_ack;
    const notes=warning?[659.25,783.99,1046.50]:[783.99,1046.50];
    notes.forEach((freq,i)=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type='triangle';osc.frequency.value=freq;
      gain.gain.setValueAtTime(0.0001,now+i*.14);
      gain.gain.exponentialRampToValueAtTime(warning?.15:.12,now+i*.14+.018);
      gain.gain.exponentialRampToValueAtTime(0.0001,now+i*.14+.22);
      osc.connect(gain);gain.connect(ctx.destination);osc.start(now+i*.14);osc.stop(now+i*.14+.24);
    });
  }catch{}
}
function playNotificationSound(notification={}){
  if(!notificationSoundEnabled()||!notificationAllowsSound(notification))return;
  const warning=notification.severity==='warning'||notification.requires_ack;
  const audio=warning?notificationAudioUrgent:notificationAudioNormal;
  try{
    unlockNotificationAudio();
    audio.pause();audio.currentTime=0;audio.muted=false;audio.volume=1;
    const result=audio.play();
    if(result&&typeof result.catch==='function')result.catch(()=>playSynthFallback(notification));
  }catch{playSynthFallback(notification)}
}
window.testNotificationSound=function(kind='normal'){
  const sample=kind==='urgent'?{severity:'warning',requires_ack:true}:{severity:'info'};
  playNotificationSound(sample);
  playNotificationVibration(sample);
};
function showDesktopAlert(notification={}){
  if(!desktopAlertsEnabled()||!document.hidden)return;
  try{
    const n=new Notification(notification.title||'ACCU Notification',{body:notification.message||'',tag:`accu-${notification.id||Date.now()}`,renotify:true,silent:!notificationAllowsSound(notification),vibrate:notification.severity==='warning'||notification.requires_ack?[180,80,220]:[120,60,120],icon:'icons/icon-192.png',badge:'icons/icon-192.png'});
    n.onclick=()=>{window.focus();openCommunications('notifications');n.close()};
  }catch{}
}
async function refreshCashierQueue(){
  if(!window.ACCUBackend?.configured||!['Administrator','Cashier','Receptionist'].includes(activeRole))return;
  try{db.cashierQueue=await window.ACCUBackend.loadCashierQueue();if(activeView==='pos'&&canView('pos'))renderPOS()}catch(e){console.warn('Cashier queue refresh failed',e.message)}
}
async function refreshAssignedClinical(){
  if(activeRole!=='Physician'||!window.ACCUBackend?.configured)return;
  try{const fresh=scopePhysicianClinicalData(await window.ACCUBackend.loadPhysicianClinical());const nowIds=new Set(fresh.consultations.map(x=>x.id));if(db.consultations.some(x=>!nowIds.has(x.id)))closeModal();Object.assign(db,fresh);renderAll();}catch(e){console.warn('Assigned queue refresh failed',e.message)}
}
function mergeDiagnosticOrder(rows,order){if(!order?.id)return;const i=rows.findIndex(o=>o.id===order.id);if(i<0)rows.unshift(order);else rows[i]=order;}
async function refreshNewDiagnosticOrder(row){
 const role=activeRole,uid=currentStaffUserId(),isLab=row?.entity_type==='lab_order';
 if(!['diagnostic_request','diagnostic_payment_received','radiology_review_submit','radiology_review_return','radiology_review_verified','radiology_order','lab_order'].includes(row?.type) || !['lab_order','radiology_order'].includes(row.entity_type) || !row.entity_local_id || !(isLab?['Administrator','Medical Technologist'].includes(role):['Administrator','Radiologic Technologist','Radiologist'].includes(role)))return;
 try{const fresh=await window.ACCUBackend.loadNewDiagnosticOrder(isLab?'lab_orders':'radiology_orders',row.entity_local_id);if(uid!==currentStaffUserId()||role!==activeRole||!fresh?.order)return;
 const rows=isLab?db.labOrders:db.radiologyOrders;mergeDiagnosticOrder(rows,fresh.order);
 if(fresh.patient&&!db.patients.some(p=>p.id===fresh.patient.id))db.patients.push(fresh.patient);
 if(activeView==='laboratory'&&isLab)renderLab();else if(activeView==='radiology'&&!isLab)renderRadiology();else if(activeView==='dashboard')renderDashboard();
 }catch(e){console.warn('New diagnostic worklist refresh failed',e.message);}
}
function handleRealtimeCommunication(kind,row){
  if(kind==='notification'){
    refreshNewDiagnosticOrder(row);
    if(activeRole==='Physician'&&['encounter','lab_order','radiology_order'].includes(row?.entity_type))refreshAssignedClinical();
    playNotificationSound(row||{});
    playNotificationVibration(row||{});
    showDesktopAlert(row||{});
    if(row?.department==='Cashier'||row?.department==='Reception')refreshCashierQueue();
  }
  refreshCommunications({quiet:true});
}
window.toggleNotificationSound=function(){
  localStorage.setItem(NOTIFICATION_SOUND_KEY,notificationSoundEnabled()?'off':'on');
  if(notificationSoundEnabled()){unlockNotificationAudio();setTimeout(()=>testNotificationSound('normal'),60)}
  updateNotificationSoundUI();
};
window.toggleDesktopAlerts=async function(){
  if(!('Notification' in window))return alert('Desktop notifications are not supported by this browser.');
  if(localStorage.getItem(DESKTOP_ALERT_KEY)==='on'){
    localStorage.setItem(DESKTOP_ALERT_KEY,'off');openCommunications('notifications');return;
  }
  const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
  if(permission==='granted')localStorage.setItem(DESKTOP_ALERT_KEY,'on');
  else localStorage.setItem(DESKTOP_ALERT_KEY,'off');
  openCommunications('notifications');
};

function communicationReadMap(){return new Map((communications.reads||[]).map(r=>[r.notification_id,r]))}
function unreadNotifications(){const m=communicationReadMap();return (communications.notifications||[]).filter(n=>!m.has(n.id))}
function updateCommunicationBadge(){
  const count=unreadNotifications().length;
  [
    [document.getElementById('communicationBell'),document.getElementById('notificationBadge')],
    [document.getElementById('mobileCommunicationBell'),document.getElementById('mobileNotificationBadge')]
  ].forEach(([bell,badge])=>{
    if(!bell||!badge)return;
    badge.textContent=count>99?'99+':String(count);
    badge.hidden=count===0;
    bell.classList.toggle('has-unread',count>0);
  });
}
async function refreshCommunications({quiet=false}={}){
  if(!window.ACCUBackend?.configured||!window.ACCUBackend.status.user)return;
  try{communications=await window.ACCUBackend.loadCommunications();updateCommunicationBadge();if(!quiet&&document.getElementById('communicationsPanel'))openCommunications(communicationTab)}catch(e){console.warn('Communications refresh failed',e)}
}
function notificationIcon(n){return n.severity==='warning'?'⚠️':n.severity==='success'?'✅':['department_message','direct_message','specialty_message'].includes(n.type)?'💬':'🔔'}
function communicationContextLabel(n){return [n.entity_type,n.entity_local_id].filter(Boolean).join(' · ')}
function recipientProfile(userId){return messageRecipients.find(x=>x.user_id===userId)||null}
function messageTargetLabel(m){
  const type=m.recipient_type||'department';
  if(type==='user'){const p=recipientProfile(m.target_user_id);return p?`${p.full_name} · ${p.role}${p.specialty?` · ${p.specialty}`:''}`:'Specific staff account'}
  if(type==='specialty')return `All ${m.target_specialty||'Physicians'}`;
  return m.target_department||'Department';
}
function messageSenderLabel(m){const p=recipientProfile(m.sender_user_id);return p?.full_name?`${p.full_name} · ${p.role}`:(m.sender_role||'Staff')}
async function refreshMessageRecipients(){
  if(!window.ACCUBackend?.configured)return [];
  try{messageRecipients=await window.ACCUBackend.loadMessageRecipients();return messageRecipients}catch(e){console.warn('Unable to load staff directory for messaging',e);return []}
}
function staffRecipientOptions(selected=''){
  return messageRecipients.map(p=>`<option value="${esc(p.user_id)}" ${selected===p.user_id?'selected':''}>${esc(p.full_name||'Unnamed')} — ${esc(p.role||'Staff')}${p.specialty?` · ${esc(p.specialty)}`:''}</option>`).join('');
}
function messageRecipientFieldsHtml(){
  return `<div class="field"><label>Recipient type</label><select id="msgRecipientType" onchange="updateMessageRecipientFields()"><option value="department">Department</option><option value="user">Specific staff account</option><option value="specialty">Physician specialty</option></select></div>
  <div class="field" id="msgDepartmentField"><label>Department</label><select id="msgDepartment">${COMM_DEPARTMENTS.map(d=>`<option>${d}</option>`).join('')}</select></div>
  <div class="field full" id="msgUserField" hidden><label>Specific staff account</label><input id="msgStaffSearch" type="search" placeholder="Search name, role or specialty" oninput="filterMessageStaffOptions()"><select id="msgTargetUser" size="5" style="margin-top:8px">${staffRecipientOptions()}</select></div>
  <div class="field" id="msgSpecialtyField" hidden><label>Physician specialty</label><select id="msgTargetSpecialty">${CONSULT_SPECIALTIES.map(x=>`<option>${x}</option>`).join('')}</select></div>`;
}
window.updateMessageRecipientFields=function(){const type=v('msgRecipientType')||'department';const d=document.getElementById('msgDepartmentField'),u=document.getElementById('msgUserField'),sp=document.getElementById('msgSpecialtyField');if(d)d.hidden=type!=='department';if(u)u.hidden=type!=='user';if(sp)sp.hidden=type!=='specialty'};
window.filterMessageStaffOptions=function(){const q=(v('msgStaffSearch')||'').toLowerCase();const sel=document.getElementById('msgTargetUser');if(!sel)return;const current=sel.value;sel.innerHTML=messageRecipients.filter(p=>`${p.full_name||''} ${p.role||''} ${p.specialty||''}`.toLowerCase().includes(q)).map(p=>`<option value="${esc(p.user_id)}">${esc(p.full_name||'Unnamed')} — ${esc(p.role||'Staff')}${p.specialty?` · ${esc(p.specialty)}`:''}</option>`).join('');if([...sel.options].some(o=>o.value===current))sel.value=current};
window.openCommunications=function(tab='notifications'){
  communicationTab=tab;
  const readMap=communicationReadMap();
  const notifications=(communications.notifications||[]);
  const messages=(communications.messages||[]);
  let body='';
  if(tab==='notifications'){
    const desktopOn=desktopAlertsEnabled();
    body=`<div class="communication-toolbar"><div><strong>${unreadNotifications().length} unread</strong></div><div class="inline-actions"><button class="small-btn communication-compose-shortcut" onclick="openCommunications('compose')">＋ Message</button><button class="small-btn" onclick="toggleNotificationSound()">${notificationSoundEnabled()?'🔊 Sound':'🔇 Sound'}</button><button class="small-btn" onclick="testNotificationSound('normal')">▶ Test Sound</button><button class="small-btn" onclick="toggleNotificationVibration()">${notificationVibrationEnabled()?'📳 Vibration':'📴 Vibration'}</button><button class="small-btn ${desktopOn?'active-setting':''}" onclick="toggleDesktopAlerts()">${desktopOn?'Desktop alerts on':'Desktop alerts'}</button>${notifications.length?'<button class="small-btn" onclick="markAllCommunicationRead()">Mark all read</button>':''}</div></div><div class="communication-list">${notifications.map(n=>{const r=readMap.get(n.id),unread=!r,ctx=communicationContextLabel(n);return `<article class="communication-item ${unread?'unread':''}"><div class="communication-icon">${notificationIcon(n)}</div><div class="communication-copy"><div class="communication-meta"><span class="badge blue">${esc(n.department)}</span><span>${new Date(n.created_at).toLocaleString('en-PH')}</span></div><strong>${esc(n.title)}</strong><p>${esc(n.message||'')}</p>${ctx?`<small class="muted">${esc(ctx)}</small>`:''}<div class="inline-actions" style="margin-top:8px">${unread?`<button class="small-btn" onclick="markCommunicationRead('${n.id}',${n.requires_ack?'true':'false'})">${n.requires_ack?'Acknowledge':'Mark read'}</button>`:''}${n.entity_type?`<button class="small-btn" onclick="openCommunicationContext('${n.id}')">Open</button>`:''}${activeRole==='Physician'&&n.type==='queue_patient'&&n.entity_local_id?`<button class="small-btn primary-mini" onclick="doctorReadyForPatient('${n.entity_local_id}')">Ready for Patient</button>`:''}</div></div></article>`}).join('')||'<div class="empty">No notifications yet.</div>'}</div>`;
  }else if(tab==='inbox'){
    body=`<div class="communication-toolbar communication-inbox-toolbar"><div><strong>Internal messages</strong></div><div class="inline-actions"><button class="small-btn communication-compose-shortcut" onclick="openCommunications('compose')">＋ Message</button></div></div><div class="communication-list">${messages.map(m=>`<article class="communication-item"><div class="communication-icon">💬</div><div class="communication-copy"><div class="communication-meta"><span class="badge green">To ${esc(messageTargetLabel(m))}</span><span>${new Date(m.created_at).toLocaleString('en-PH')}</span></div><strong>${esc(m.subject||'Internal message')}</strong><p>${esc(m.body)}</p><small class="muted">From ${esc(messageSenderLabel(m))}${m.context_local_id?` · ${esc(m.context_type||'Reference')} ${esc(m.context_local_id)}`:''}</small><div class="inline-actions" style="margin-top:8px"><button class="small-btn" onclick="replyDepartmentMessage('${m.id}')">Reply</button></div></div></article>`).join('')||'<div class="empty">No internal messages yet.</div>'}</div>`;
  }else{
    body=`<div class="communication-compose"><div class="communication-compose-head"><strong>New internal message</strong></div><div class="form-grid">${messageRecipientFieldsHtml()}<div class="field"><label>Reference type</label><select id="msgContextType"><option value="">None</option><option>Patient</option><option>Consultation</option><option>Laboratory Order</option><option>Radiology Order</option><option>Online Order</option><option>Transaction</option></select></div><div class="field full"><label>Reference ID (optional)</label><input id="msgContextId" placeholder="e.g. P-0007, LAB-0012, WEB-0004"></div><div class="field full"><label>Subject</label><input id="msgSubject" maxlength="120" placeholder="Short operational subject"></div><div class="field full"><label>Message</label><textarea id="msgBody" maxlength="1500" placeholder="Write a short internal message. Avoid unnecessary sensitive details."></textarea></div></div><div class="communication-compose-actions"><button class="ghost" onclick="openCommunications('inbox')">Cancel</button><button class="primary" onclick="sendCommunicationMessage()">Send Message</button></div></div>`;
  }
  const tabs=`<div class="subtabs"><button class="subtab ${tab==='notifications'?'active':''}" onclick="openCommunications('notifications')">Notifications</button><button class="subtab ${tab==='inbox'?'active':''}" onclick="openCommunications('inbox')">Inbox</button><button class="subtab ${tab==='compose'?'active':''}" onclick="openCommunications('compose')">Send Message</button></div>`;
  modal('Communications',`<div id="communicationsPanel">${tabs}${body}</div>`,null,'Close');
  if(tab==='compose')setTimeout(updateMessageRecipientFields,0);
};
window.markCommunicationRead=async function(id,ack=false){try{await window.ACCUBackend.markNotificationRead(id,ack);await refreshCommunications({quiet:true});openCommunications('notifications')}catch(e){alert(e.message||'Unable to update notification.')}};
window.markAllCommunicationRead=async function(){try{await window.ACCUBackend.markAllNotificationsRead(unreadNotifications().map(n=>n.id));await refreshCommunications({quiet:true});openCommunications('notifications')}catch(e){alert(e.message||'Unable to mark notifications read.')}};
window.doctorReadyForPatient=async function(localId){
  if(activeRole!=='Physician')return;
  try{
    await window.ACCUBackend.doctorReadyForPatient(localId);
    const c=db.consultations.find(x=>x.id===localId);if(c)c.status='Called';
    await refreshCommunications({quiet:true});
    if(typeof renderConsultations==='function')renderConsultations();
    if(typeof renderDashboard==='function')renderDashboard();
    alert('Reception was notified that you are ready for this patient.');
  }catch(e){alert(e.message||'Unable to notify Reception.');}
};
window.openCommunicationContext=async function(id){const n=(communications.notifications||[]).find(x=>x.id===id);if(!n)return;try{await window.ACCUBackend.markNotificationRead(id,false)}catch{}closeModal();await refreshCommunications({quiet:true});const type=n.entity_type||'';if(type==='online_order'){pharmacyActiveTab='online';showView('pharmacy');renderPharmacy()}else if(type==='lab_order')showView('laboratory');else if(type==='radiology_order')showView('radiology');else if(type==='encounter'&&n.type==='diagnostic_billing_ready'&&['Cashier','Administrator'].includes(activeRole)){saleDraft.entity='clinic';await refreshCashierQueue();showView('pos');}else if(type==='encounter')showView('consultations');else if(type==='transaction')showView('reports');};
window.sendCommunicationMessage=async function(){const recipientType=v('msgRecipientType')||'department',targetDepartment=recipientType==='department'?v('msgDepartment'):(recipientType==='specialty'?'Consultation':''),targetUserId=recipientType==='user'?v('msgTargetUser'):'',targetSpecialty=recipientType==='specialty'?v('msgTargetSpecialty'):'',subject=v('msgSubject'),body=v('msgBody'),contextType=v('msgContextType'),contextLocalId=v('msgContextId');if(!body)return alert('Message is required.');if(recipientType==='user'&&!targetUserId)return alert('Select a staff account.');if(recipientType==='specialty'&&!targetSpecialty)return alert('Select a physician specialty.');try{await window.ACCUBackend.sendInternalMessage({recipientType,targetDepartment,targetUserId,targetSpecialty,subject,body,contextType,contextLocalId});await refreshCommunications({quiet:true});openCommunications('inbox')}catch(e){alert(e.message||'Unable to send message.')}};
window.replyDepartmentMessage=function(id){const m=(communications.messages||[]).find(x=>x.id===id);openCommunications('compose');setTimeout(()=>{const rtype=document.getElementById('msgRecipientType'),user=document.getElementById('msgTargetUser'),subj=document.getElementById('msgSubject'),ctx=document.getElementById('msgContextId'),ctype=document.getElementById('msgContextType');if(rtype){rtype.value='user';updateMessageRecipientFields()}if(user&&m?.sender_user_id)user.value=m.sender_user_id;if(subj)subj.value=`Re: ${m?.subject||'Internal message'}`;if(ctx)ctx.value=m?.context_local_id||'';if(ctype&&m?.context_type){[...ctype.options].some(o=>{if(o.value===m.context_type||o.text===m.context_type){ctype.value=o.value||o.text;return true}return false})}},0)};
function startCommunicationRealtime(){window.ACCUBackend?.subscribeCommunications?.((kind,row)=>handleRealtimeCommunication(kind,row))}

function newUuid(){
  if(globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0,v=c==='x'?r:(r&3|8);return v.toString(16)});
}
function ensureInteropModel(parsed){
  let changed=false;
  parsed.meta={...structuredClone(seed.meta),...(parsed.meta||{}),schemaVersion:12};
  parsed.practitioners ||= structuredClone(seed.practitioners);
  const ensure=(obj)=>{if(obj&&!obj.uuid){obj.uuid=newUuid();changed=true}return obj};
  (parsed.patients||[]).forEach(p=>{ensure(p);p.identifiers ||= [{system:'urn:accu:patient-id',value:p.id}];p.email ||= '';p.phone ||= '';p.sex ||= '';p.dob ||= '';});
  (parsed.consultations||[]).forEach(c=>{ensure(c);c.diagnosisCodeSystem ||= 'http://hl7.org/fhir/sid/icd-10';c.diagnosisCode ||= '';c.specialty ||= 'Internal Medicine';if(!c.status||c.status==='Queued')c.status='For Vitals';if(c.status==='Waiting')c.status='Waiting for Doctor';c.queueNo ||= '';if(!c.vitals||typeof c.vitals==='string'){const legacy=typeof c.vitals==='string'?c.vitals:'';c.vitals={bpSystolic:'',bpDiastolic:'',heartRate:'',respRate:'',temperature:'',spo2:'',heightCm:'',weightKg:'',bmi:'',painScore:'',notes:legacy};changed=true;}if(!c.practitionerId&&c.doctor){let pr=parsed.practitioners.find(x=>x.name===c.doctor);if(!pr){pr={id:`PRAC-${String(parsed.practitioners.length+1).padStart(3,'0')}`,uuid:newUuid(),name:c.doctor,role:'Physician',specialty:c.specialty||'',licenseNo:'',codeSystem:'',code:''};parsed.practitioners.push(pr);changed=true}c.practitionerId=pr.id;}});
  (parsed.practitioners||[]).forEach(pr=>{ensure(pr);pr.specialty ||= '';pr.active = pr.active!==false;});
  (parsed.labOrders||[]).forEach(o=>{ensure(o);o.resultComponents ||= [];o.serviceIds ||= (o.tests||[]).map(t=>(parsed.services||[]).find(s=>s.name===t)?.id).filter(Boolean);});
  (parsed.radiologyOrders||[]).forEach(o=>{ensure(o);o.serviceIds ||= (o.tests||[]).map(t=>(parsed.services||[]).find(s=>s.name===t)?.id).filter(Boolean);o.findings ||= '';o.impression ||= '';o.reportedBy ||= '';});
  parsed.onlineOrders ||= [];
  parsed.cashierQueue ||= [];
  parsed.diagnosticRefunds ||= [];
  (parsed.pharmacyReturns||[]).forEach(ensure);
  (parsed.diagnosticRefunds||[]).forEach(ensure);
  (parsed.onlineOrders||[]).forEach(ensure);
  (parsed.services||[]).forEach(x=>{ensure(x);x.localCode ||= x.id;x.codeSystem ||= (x.type==='Laboratory'?'http://loinc.org':'');x.standardCode ||= '';});
  (parsed.inventory||[]).forEach(x=>{ensure(x);x.localCode ||= x.id;x.standardCodeSystem ||= '';x.standardCode ||= '';x.productType ||= 'Medicine';x.productName ||= ['Medicine','Vaccine'].includes(x.productType)?(x.generic||x.brand||x.id):(x.brand||x.generic||x.id);x.category ||= x.productType==='Vaccine'?'Vaccines':(x.productType==='Medicine'?'Medicine':'General Merchandise');x.storageRequirement ||= x.productType==='Vaccine'?'2–8°C':'';x.route ||= '';x.sku ||= '';x.barcode ||= '';x.prescriptionRequired=!!x.prescriptionRequired;x.onlineEnabled=!!x.onlineEnabled;x.onlineDescription ||= '';x.imageUrl ||= '';});
  (parsed.labSupplies||[]).forEach(ensure);
  if(!parsed.clinic.uuid){parsed.clinic.uuid=newUuid();changed=true} if(!parsed.pharmacyEntity.uuid){parsed.pharmacyEntity.uuid=newUuid();changed=true}
  if(changed) parsed.meta.lastMigration=new Date().toISOString();
  return changed;
}

let db = window.ACCUBackend?.configured ? structuredClone(seed) : load();
let cart = [];
let saleDraft = {entity:'clinic',patientId:'',payment:'Cash',tendered:'',buyerName:'',buyerTin:'',buyerAddress:'',discountType:'None',discountId:'',discountPercent:'0',officialInvoiceRef:'',sourceEncounterId:''};
let activeRole = localStorage.getItem(ROLE_KEY) || 'Administrator';
if(!ROLE_CONFIG[activeRole]) activeRole = 'Administrator';
let activeView = 'dashboard';
const deferredStartupViews=new Set();
let labActiveTab = 'orders';
let pharmacyActiveTab = 'inventory';
let pharmacyArchiveRows=[], pharmacyArchiveLoading=false, pharmacyArchiveError='', pharmacyArchiveQuery='', pharmacyArchiveBusy=false;
let pharmacySearch = '';
let inventoryFilter='all',labOrderSearch='',labOrderFilter='all';
let medicinePosSearch = '';
let pharmacyPosBrowse = false;
let pharmacyPosPage = 0;
const PHARMACY_POS_PAGE_SIZE = 15;
let staffProfiles = [];

function load(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw){ const fresh=structuredClone(seed);ensureInteropModel(fresh);localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));return fresh; }
  try{
    const parsed = JSON.parse(raw);
    parsed.audit ||= [];
    parsed.transactions ||= [];
    parsed.labOrders ||= [];
    parsed.radiologyOrders ||= [];
    parsed.pharmacyReturns ||= [];
    parsed.diagnosticRefunds ||= [];
    parsed.onlineOrders ||= [];
  parsed.cashierQueue ||= [];
    parsed.consultations ||= [];
    parsed.clinic ||= structuredClone(seed.clinic);
    parsed.clinic = {...structuredClone(seed.clinic), ...parsed.clinic};
    parsed.pharmacyEntity ||= structuredClone(seed.pharmacyEntity);
    parsed.pharmacyEntity = {...structuredClone(seed.pharmacyEntity), ...parsed.pharmacyEntity};
    parsed.labSupplies ||= structuredClone(seed.labSupplies);
    parsed.labSupplyMovements ||= [];
    parsed.services = (parsed.services||[]).map(x=>({...x,taxClass:x.taxClass||'Unclassified'}));
    parsed.inventory = (parsed.inventory||[]).map(x=>({...x,supplier:x.supplier||'',taxClass:x.taxClass||'Unclassified',productType:x.productType||'Medicine',productName:x.productName||(x.generic||x.brand||x.id),category:x.category||(x.productType==='Vaccine'?'Vaccines':(x.productType==='Merchandise'?'General Merchandise':'Medicine')),storageRequirement:x.storageRequirement||(x.productType==='Vaccine'?'2–8°C':''),route:x.route||'',sku:x.sku||'',barcode:x.barcode||'',prescriptionRequired:!!x.prescriptionRequired,onlineEnabled:!!x.onlineEnabled,onlineDescription:x.onlineDescription||'',imageUrl:x.imageUrl||''}));
    parsed.transactions = (parsed.transactions||[]).map(t=>({
      ...t,
      entity:t.entity||(((t.items||[]).length&&(t.items||[]).every(i=>i.kind==='Pharmacy'))?'pharmacy':'clinic'),
      invoiceNo:t.invoiceNo||'',
      legacyInvoice:!t.invoiceNo,
      discountType:t.discountType||'None',
      discountId:t.discountId||'',
      discountPercent:Number(t.discountPercent||0),
      discountAmount:Number(t.discountAmount||0),
      buyerName:t.buyerName||'',
      buyerTin:t.buyerTin||'',
      buyerAddress:t.buyerAddress||'',
      taxSummary:t.taxSummary||null
    }));
    const migrated=ensureInteropModel(parsed);
    if(migrated || Number(parsed.meta?.schemaVersion||0)<12) localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    return parsed;
  }catch{const fresh=structuredClone(seed);ensureInteropModel(fresh);return fresh}
}
function updateBackendBadge(text,kind=''){
  const el=document.getElementById('backendBadge'); if(!el)return; el.textContent=text; el.className='backend-badge'+(kind?' '+kind:'');
}
let ops27SyncQueue=Promise.resolve();
async function syncBackend(action){
  if(!window.ACCUBackend?.configured || !window.ACCUBackend.status.user) return;
  updateBackendBadge('Syncing…');
  const snapshot=structuredClone(db),uid=currentStaffUserId(),role=activeRole;
  ops27SyncQueue=ops27SyncQueue.catch(()=>{}).then(async()=>{if(uid!==currentStaffUserId()||role!==activeRole)return;await window.ACCUBackend.syncWorkspace(snapshot,action,role);});
  try{await ops27SyncQueue;updateBackendBadge('Supabase connected','live')}catch(e){console.error(e);updateBackendBadge('Sync error — refresh before continuing','error');alert('Some changes were not confirmed. Refresh before continuing: '+(e.message||'Sync failed'));}
}
function save(action){
  if(action) db.audit.unshift({ts:new Date().toISOString(),user:activeRole,action});
  if(!window.ACCUBackend?.configured) localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  renderAll();
  updateRoleUI();
  syncBackend(action);
}
function money(n){return new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'}).format(Number(n||0))}
function esc(s=''){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function today(){return new Date().toISOString().slice(0,10)}
function patientName(id){return db.patients.find(p=>p.id===id)?.name || 'Walk-in'}
function nextId(prefix,list){return `${prefix}-${String(list.length+1).padStart(4,'0')}`}
function roleCfg(){return ROLE_CONFIG[activeRole]}
function can(action){return roleCfg().actions.includes(action)}
function canView(view){return roleCfg().views.includes(view)}
function guard(action){if(!can(action)){alert(`This action is not available to the ${activeRole} role.`);return false}return true}
function statusBadgeClass(status){return status==='Completed'||status==='Released'?'green':status==='Processing'||status==='For Validation'?'amber':'blue'}
function daysUntil(date){const d=String(date||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return NaN;const todayPH=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const part=k=>todayPH.find(x=>x.type===k).value;const current=Date.UTC(+part('year'),+part('month')-1,+part('day'));return (Date.parse(d+'T00:00:00Z')-current)/86400000;}
function entityCfg(entity='clinic'){return entity==='pharmacy'?(db.pharmacyEntity||seed.pharmacyEntity):(db.clinic||seed.clinic)}
function clinicCfg(){return entityCfg('clinic')}
function currentSaleEntity(){return ['Pharmacist','Pharmacy Assistant'].includes(activeRole)?'pharmacy':(saleDraft.entity||'clinic')}
function entityLabel(entity){return entity==='pharmacy'?'Pharmacy':'Clinic / Laboratory / Radiology'}
function isMedicineProduct(p){return ['Medicine','Vaccine'].includes(p?.productType||'Medicine')}
function isVaccineProduct(p){return (p?.productType||'')==='Vaccine'}
function pharmacyProductName(p){if(!p)return 'Pharmacy product';return isMedicineProduct(p)?`${p.generic||p.productName||''}${p.strength?` ${p.strength}`:''}`.trim():(p.productName||p.brand||p.generic||p.id)}
function pharmacyProductMeta(p){return isMedicineProduct(p)?[p.brand||'No brand',p.form||'',p.category||(isVaccineProduct(p)?'Vaccines':'Medicine'),isVaccineProduct(p)&&p.storageRequirement?`Storage ${p.storageRequirement}`:''].filter(Boolean).join(' · '):[p.brand||'',p.category||'Merchandise',p.sku?`SKU ${p.sku}`:''].filter(Boolean).join(' · ')}
function ageFromDob(dob){if(!dob)return '—';const b=new Date(`${dob}T00:00:00`);if(Number.isNaN(b.getTime()))return '—';const n=new Date();let a=n.getFullYear()-b.getFullYear();const m=n.getMonth()-b.getMonth();if(m<0||(m===0&&n.getDate()<b.getDate()))a--;return Math.max(0,a)}
function patientAge(p){return ageFromDob(p?.dob)}
function patientEmail(patientId){return db.patients.find(p=>p.id===patientId)?.email||''}
function currentStaffName(){return window.ACCUBackend?.status?.profile?.full_name||activeRole}
function currentStaffUserId(){return window.ACCUBackend?.status?.user?.id||''}
function currentPhysicianPractitioner(){
  if(activeRole!=='Physician')return null;
  const uid=currentStaffUserId();
  if(!uid)return null;
  const matches=(db.practitioners||[]).filter(p=>p.role==='Physician'&&p.active!==false&&String(p.userId||'')===String(uid));
  return matches.length===1?matches[0]:null;
}
function physicianScopedConsultations(rows=db.consultations){
  if(activeRole!=='Physician')return rows||[];
  const practitioner=currentPhysicianPractitioner();
  if(!practitioner)return [];
  return (rows||[]).filter(c=>String(c.practitionerId||'')===String(practitioner.id));
}
function physicianPatientIdSet(){return new Set(physicianScopedConsultations(db.consultations).map(c=>c.patientId).filter(Boolean))}
function scopePhysicianClinicalData(data){
  const uid=currentStaffUserId();const linked=(data.practitioners||[]).filter(p=>p.role==='Physician'&&p.active!==false&&uid&&String(p.userId||'')===String(uid));
  const doctor=linked.length===1?linked[0]:null;const consultations=doctor?(data.consultations||[]).filter(c=>String(c.practitionerId||'')===String(doctor.id)):[];
  const ids=new Set(consultations.map(c=>c.patientId));return {...data,consultations,patients:(data.patients||[]).filter(p=>ids.has(p.id)),labOrders:(data.labOrders||[]).filter(o=>ids.has(o.patientId)),radiologyOrders:(data.radiologyOrders||[]).filter(o=>ids.has(o.patientId))};
}
function roleVisiblePatients(rows=db.patients){if(activeRole!=='Physician')return rows||[];const ids=physicianPatientIdSet();return (rows||[]).filter(p=>ids.has(p.id))}
function roleVisibleLabOrders(rows=db.labOrders){if(activeRole!=='Physician')return rows||[];const ids=physicianPatientIdSet();return (rows||[]).filter(o=>ids.has(o.patientId))}
function roleVisibleRadiologyOrders(rows=db.radiologyOrders){if(activeRole!=='Physician')return rows||[];const ids=physicianPatientIdSet();return (rows||[]).filter(o=>ids.has(o.patientId))}
function specialtyPrefix(s){return s==='OB-GYNE'?'OB':s==='Pediatrics'?'PED':'IM'}
function nextQueueNo(specialty,date=today()){const pre=specialtyPrefix(specialty);const nums=db.consultations.filter(c=>c.date===date&&c.specialty===specialty&&String(c.queueNo||'').startsWith(pre+'-')).map(c=>Number(String(c.queueNo).split('-').pop())||0);return `${pre}-${String(Math.max(0,...nums)+1).padStart(2,'0')}`}
function displayQueueNumber(c){const raw=String(c?.queueNo||'').trim();const m=raw.match(/(\d+)$/);return m?String(Number(m[1])):(raw||'—')}
function nextDoctorQueueNo(practitionerId,date=today()){const nums=db.consultations.filter(c=>c.date===date&&String(c.practitionerId||'')===String(practitionerId||'')).map(c=>{const m=String(c.queueNo||'').match(/(\d+)$/);return m?Number(m[1]):0});return String(Math.max(0,...nums)+1)}
function activeDoctors(specialty=''){return (db.practitioners||[]).filter(p=>p.role==='Physician'&&p.active!==false&&(!specialty||p.specialty===specialty)).sort((a,b)=>String(a.name).localeCompare(String(b.name)))}
function doctorNameById(id){return db.practitioners.find(p=>p.id===id)?.name||''}
function transactionRevenueBreakdown(rows){const out={consultation:0,laboratory:0,radiology:0,pharmacy:0,other:0,total:0};for(const t of rows){const subtotal=Number(t.subtotal||0)||((t.items||[]).reduce((a,i)=>a+Number(i.price||0)*Number(i.qty||0),0));const factor=subtotal?Number(t.total||0)/subtotal:1;for(const i of (t.items||[])){const amt=Number(i.price||0)*Number(i.qty||0)*factor;const kind=String(i.kind||'').toLowerCase();if((t.entity||'clinic')==='pharmacy'||kind==='pharmacy')out.pharmacy+=amt;else if(kind.includes('consult'))out.consultation+=amt;else if(kind.includes('lab')||kind.includes('diagnostic'))out.laboratory+=amt;else if(kind.includes('radiolog'))out.radiology+=amt;else out.other+=amt;}out.total+=Number(t.total||0)}return out}
function todayDoctorCensus(){const rows=db.consultations.filter(c=>c.date===today());const map=new Map();for(const c of rows){const key=c.doctor||'Unassigned';const r=map.get(key)||{doctor:key,specialty:c.specialty||'—',total:0,completed:0,waiting:0};r.total++;if(c.status==='Completed')r.completed++;else if(!['Cancelled','No Show'].includes(c.status))r.waiting++;map.set(key,r)}return [...map.values()].sort((a,b)=>a.doctor.localeCompare(b.doctor))}
function doctorCensusTable(){const rows=todayDoctorCensus();return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Doctor</th><th>Specialty</th><th>Patients</th><th>Completed</th><th>Open</th></tr></thead><tbody>${rows.map(r=>`<tr><td data-label="Doctor"><strong>${esc(r.doctor)}</strong></td><td data-label="Specialty">${esc(r.specialty)}</td><td data-label="Patients">${r.total}</td><td data-label="Completed">${r.completed}</td><td data-label="Open">${r.waiting}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">No consultation patients today.</td></tr>'}</tbody></table></div>`}

function birSetupMissing(entity='clinic'){
  const c=entityCfg(entity);
  const required=[['Registered name',c.name],['Registered address',c.address],['TIN',c.tin],['Branch code',c.branchCode],['Tax status',c.taxType],['Permit to Use no.',c.permitNo],['Permit date',c.permitDate]];
  return required.filter(([,v])=>!String(v||'').trim()).map(([k])=>k);
}
function isBirConfigured(entity='clinic'){return birSetupMissing(entity).length===0}
function invoiceNumberFrom(n,entity='clinic'){
  const c=entityCfg(entity);
  const digits=Math.max(1,Math.min(12,Number(c.invoiceDigits||7)));
  return `${c.invoicePrefix||''}${String(Number(n||1)).padStart(digits,'0')}`;
}
function nextInvoiceNumber(entity='clinic'){
  const c=entityCfg(entity);
  const n=Math.max(1,Number(c.invoiceNextNumber||1));
  const no=invoiceNumberFrom(n,entity);
  c.invoiceNextNumber=n+1;
  return no;
}
function paymentReceiptNumberFrom(n,entity='clinic'){
  const c=entityCfg(entity);
  const digits=Math.max(1,Math.min(12,Number(c.paymentReceiptDigits||7)));
  return `${c.paymentReceiptPrefix||'PR-'}${String(Number(n||1)).padStart(digits,'0')}`;
}
function nextPaymentReceiptNumber(entity='clinic'){
  const c=entityCfg(entity);
  const n=Math.max(1,Number(c.paymentReceiptNextNumber||1));
  const no=paymentReceiptNumberFrom(n,entity);
  c.paymentReceiptNextNumber=n+1;
  return no;
}


// ACCU v27.3: exact decimal money at POS. Supabase validates NUMERIC totals
// against the original package allocation, so never transmit a binary-float sum.
// BigInt is internal only: transaction payloads remain ordinary JSON numbers.
const POS_MAX_CENTS=100000000000000n; // PHP 1 trillion, within safe centavo serialization range.
function posDecimal(value,label){
  const raw=String(value??'').trim();
  if(raw.length>40||! /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))throw new Error(label+' must be a valid nonnegative number.');
  const [whole,decimal='']=raw.split('.'),fraction=decimal.replace(/0+$/,'');
  if(fraction.length>12)throw new Error(label+' has too many decimal places.');
  return {n:BigInt((whole||'0')+fraction),scale:10n**BigInt(fraction.length)};
}
function posCents(value,label){
  const {n,scale}=posDecimal(value,label),product=n*100n;
  if(product%scale!==0n)throw new Error(label+' must use whole centavos (at most 2 decimal places).');
  const cents=product/scale;
  if(cents>POS_MAX_CENTS)throw new Error(label+' exceeds the supported amount.');
  return cents;
}
function posPeso(cents){
  if(cents<0n||cents>POS_MAX_CENTS)throw new Error('Transaction amount exceeds the supported range.');
  return Number(cents)/100;
}
function posLineCents(line){
  const name=String(line.name||'Item'),price=posCents(line.price,'Price for '+name);
  const qty=posDecimal(line.qty,'Quantity for '+name);
  if(qty.n===0n)throw new Error('Quantity must be positive: '+name);
  const lineCents=price*qty.n;
  if(lineCents%qty.scale!==0n)throw new Error('Line amount for '+name+' is fractional below one centavo. Correct quantity or price.');
  const result=lineCents/qty.scale;
  if(result>POS_MAX_CENTS)throw new Error('Line amount exceeds the supported range.');
  return result;
}
function posSubtotalCents(lines=cart){
  const cents=lines.reduce((sum,line)=>sum+posLineCents(line),0n);
  if(cents>POS_MAX_CENTS)throw new Error('Cart total exceeds the supported range.');
  return cents;
}
function posExactTotals(lines,percent){
  const subtotal=posSubtotalCents(lines);
  // Hundredths of a percent (basis points), exactly matching the UI's 0.01% step.
  const pct=posCents(String(percent??'').trim()===''?'0':percent,'Discount percentage');
  if(pct>10000n)throw new Error('Discount percentage must be between 0 and 100.');
  // Round nonnegative values half-up, matching PostgreSQL round(numeric, 2).
  const discount=(subtotal*pct+5000n)/10000n;
  return {subtotal:posPeso(subtotal),discountAmount:posPeso(discount),total:posPeso(subtotal-discount),discountPercent:posPeso(pct)};
}
function posCashAmounts(tendered,total){
  const tender=posCents(String(tendered??'').trim()===''?'0':tendered,'Amount tendered');
  const due=posCents(total,'Total due');
  return {tendered:posPeso(tender),change:posPeso(tender>due?tender-due:0n),sufficient:tender>=due};
}
function posChangeLabel(tendered,sale){
  try{return sale.error?'—':money(posCashAmounts(tendered,sale.total).change);}
  catch{return '—';}
}
function computeSale(){
  let subtotal,discountAmount,netTotal,discountPercent;
  try{const exact=posExactTotals(cart,saleDraft.discountPercent);({subtotal,discountAmount,total:netTotal,discountPercent}=exact);}
  catch(e){return {error:e.message||'Invalid amount in cart.',subtotal:0,discountAmount:0,total:0,discountPercent:0,vatableSales:0,vatAmount:0,vatExemptSales:0,zeroRatedSales:0,nonVatSales:0,unclassified:[]};}
  const c=entityCfg(currentSaleEntity());
  const taxType=String(c.taxType||'NON-VAT').toUpperCase();
  const vatRate=Math.max(0,Number(c.vatRate||12))/100;
  const out={subtotal,discountAmount,total:netTotal,discountPercent,vatableSales:0,vatAmount:0,vatExemptSales:0,zeroRatedSales:0,nonVatSales:0,unclassified:[]};
  if(taxType!=='VAT'){
    out.nonVatSales=netTotal;
    return out;
  }
  const denom=subtotal||1;
  cart.forEach(line=>{
    const gross=line.price*line.qty;
    const lineDiscount=discountAmount*(gross/denom);
    const net=Math.max(0,gross-lineDiscount);
    const cls=String(line.taxClass||'Unclassified');
    if(cls==='VATable'){
      const base=net/(1+vatRate);
      out.vatableSales+=base;
      out.vatAmount+=net-base;
    }else if(cls==='VAT-exempt') out.vatExemptSales+=net;
    else if(cls==='Zero-rated') out.zeroRatedSales+=net;
    else if(cls==='Non-VAT') out.nonVatSales+=net;
    else out.unclassified.push(line.name);
  });
  for(const k of ['vatableSales','vatAmount','vatExemptSales','zeroRatedSales','nonVatSales']) out[k]=+out[k].toFixed(2);
  return out;
}
function sourceTaxClass(line){
  if(line.kind==='Pharmacy') return db.inventory.find(x=>x.id===line.refId)?.taxClass||'Unclassified';
  return db.services.find(x=>x.id===line.refId)?.taxClass||'Unclassified';
}

function stat(label,value,sub){return `<div class="card"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`}
function actionCard(title,sub,onclick){return `<button class="action-card" onclick="${onclick}"><strong>${title}</strong><span>${sub}</span></button>`}

function closeDrawer(){document.getElementById('sidebar').classList.remove('open');document.getElementById('drawerBackdrop').classList.remove('show')}
function openDrawer(){document.getElementById('sidebar').classList.add('open');document.getElementById('drawerBackdrop').classList.add('show')}

window.showView = function(id){
  if(!canView(id)) id='dashboard';
  if(id!==activeView && (id==='pos'||activeView==='pos')) resetPharmacyPosCatalog();
  activeView=id;
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===id));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));
  document.getElementById('pageTitle').textContent=TITLES[id];
  document.querySelectorAll('.mobile-nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===id));
  if(deferredStartupViews.delete(id)){const render=workspaceRenderers()[id];if(render)render();}
  else if(id==='pos') renderPOS();
  else if(id==='dashboard') renderDashboard();
  else if(id==='operations') window.renderOperations27?.();
  closeDrawer();
  window.scrollTo({top:0,behavior:'smooth'});
};

function updateRoleUI(){
  const cfg=roleCfg();
  document.body.dataset.role=activeRole.replace(/\s+/g,'-').toLowerCase();
  const roleSelect=document.getElementById('roleSelect');if(roleSelect)roleSelect.value=activeRole;
  document.getElementById('desktopRoleLabel').textContent=activeRole;
  document.getElementById('mobileRoleLabel').textContent=activeRole;
  const roleContext=document.getElementById('roleContext');if(roleContext)roleContext.textContent='';
  document.querySelectorAll('.nav-item').forEach(btn=>{btn.hidden=!cfg.views.includes(btn.dataset.view)});

  const bottom=cfg.bottom.filter(v=>cfg.views.includes(v));
  const mobileNav=document.getElementById('mobileBottomNav');
  mobileNav.style.setProperty('--mobile-nav-count',bottom.length);
  mobileNav.innerHTML=bottom.map(v=>`<button class="mobile-nav-btn ${activeView===v?'active':''}" data-view="${v}" onclick="showView('${v}')"><span class="mi">${ICONS[v]}</span><span class="ml">${SHORT_LABELS[v]}</span></button>`).join('');

  document.getElementById('quickSaleBtn').textContent=cfg.quick.label;
  document.getElementById('mobileQuickBtn').title=cfg.quick.label;
  if(!cfg.views.includes(activeView)) activeView='dashboard';
  showView(activeView);
  updateCommunicationBadge();
}

function runQuickAction(){
  const q=roleCfg().quick;
  if(q.type==='view') return showView(q.target);
  if(q.target==='patient') return openPatientModal();
  if(q.target==='consult') return openConsultModal();
}

function renderDashboard(){
  const target=document.getElementById('dashboard');
  const txToday=db.transactions.filter(t=>t.date===today());
  const returnedToday=(db.pharmacyReturns||[]).filter(r=>String(r.createdAt||'').slice(0,10)===today());
  const refundToday=returnedToday.reduce((a,b)=>a+Number(b.refundAmount||0),0);
  const drbToday=diagnosticRefundBreakdown(diagnosticRefundsToday());
  const rb=transactionRevenueBreakdown(txToday);rb.pharmacy=Math.max(0,rb.pharmacy-refundToday);rb.laboratory=Math.max(0,rb.laboratory-drbToday.laboratory);rb.radiology=Math.max(0,rb.radiology-drbToday.radiology);rb.total=Math.max(0,rb.total-refundToday-drbToday.total);
  const low=db.inventory.filter(i=>i.qty<=i.reorder);
  const soon=db.inventory.filter(i=>i.expiry&&(()=>{const d=daysUntil(i.expiry);return d>=0&&d<=90})());
  const lowLab=(db.labSupplies||[]).filter(i=>i.qty<=i.reorder);
  const labsToday=db.labOrders.filter(o=>o.date===today());
  const radsToday=(db.radiologyOrders||[]).filter(o=>o.date===today());
  const consultToday=db.consultations.filter(c=>c.date===today());
  const pendingLabs=db.labOrders.filter(o=>o.status!=='Released');
  const pendingRads=(db.radiologyOrders||[]).filter(o=>o.status!=='Final');

  if(activeRole==='Administrator'){
    target.innerHTML=`<div class="grid grid-5 kpi-strip">${stat('Consultation',money(rb.consultation),'Today')}${stat('Laboratory',money(rb.laboratory),'Today')}${stat('Radiology',money(rb.radiology),'Today')}${stat('Pharmacy',money(rb.pharmacy),'Net today')}${stat('General Total',money(rb.total),'All departments')}</div>
      <div class="grid grid-2"><div class="card"><div class="section-head"><h2>Operational Alerts</h2></div>${inventoryAlerts(low,soon)}</div><div class="card"><div class="section-head"><h2>Today’s Workflow</h2></div>${workflowRows(consultToday.length,labsToday.length,radsToday.length,txToday.length)}</div></div>
      <div class="section-head"><h2>Patients per Doctor · Today</h2></div>${doctorCensusTable()}
      <div class="section-head"><h2>Recent Transactions</h2><button class="secondary" onclick="showView('pos')">Open POS</button></div>${transactionsTable(db.transactions.slice(0,8))}`;
    if(activeView==='dashboard')window.ops27DashboardReminder?.();
    return;
  }
  if(activeRole==='Receptionist'){
    const waiting=consultToday.filter(c=>!['Completed','Cancelled','No Show'].includes(c.status)).length;
    target.innerHTML=`<div class="grid grid-4 kpi-strip">${stat('Queue Today',consultToday.length,`${waiting} active`)}${stat('OB-GYNE',consultToday.filter(c=>c.specialty==='OB-GYNE').length,'Patients today')}${stat('Pediatrics',consultToday.filter(c=>c.specialty==='Pediatrics').length,'Patients today')}${stat('Internal Medicine',consultToday.filter(c=>c.specialty==='Internal Medicine').length,'Patients today')}</div>
      <div class="card"><div class="section-head"><h2>Front Desk</h2></div><div class="action-grid">${actionCard('Register Patient','Create patient record',`openPatientModal()`)}${actionCard('Consultation Queue','Assign specialty and doctor',`openConsultModal()`)}${actionCard('Diagnostics Only — Walk-in','Encode existing lab / radiology request; send to Cashier',`openWalkInPackage()`)}</div></div>
      <div class="section-head"><h2>Today’s Consultation Queues</h2></div>${doctorQueueTabs(consultToday,true,'dashboard-queues')}<div class="section-head"><h2>Patients per Doctor</h2></div>${doctorCensusTable()}`;
    if(activeView==='dashboard')window.ops27DashboardReminder?.();
    return;
  }
  if(activeRole==='Physician'){
    const practitioner=currentPhysicianPractitioner();
    const physicianRows=physicianScopedConsultations(consultToday);
    const queued=physicianRows.filter(c=>!['Completed','Cancelled','No Show'].includes(c.status));
    const myIds=new Set(physicianScopedConsultations(db.consultations).map(c=>c.patientId));
    const myPendingLabs=pendingLabs.filter(o=>myIds.has(o.patientId));
    const myPendingRads=pendingRads.filter(o=>myIds.has(o.patientId));
    target.innerHTML=`<div class="grid grid-4 kpi-strip">${stat('Assigned Today',physicianRows.length,'Your patients')}${stat('Waiting',queued.length,'Open encounters')}${stat('Pending Lab',myPendingLabs.length,'Your patients')}${stat('Pending Radiology',myPendingRads.length,'Your patients')}</div>${!practitioner?'<div class="notice red"><strong>Physician account not linked.</strong> Ask the Administrator to link this login under Physician Directory.</div>':''}<div class="section-head"><h2>My Patient Queue</h2></div>${consultationsTable(queued.length?queued:physicianRows.filter(c=>c.status!=='Cancelled'))}`;
    if(activeView==='dashboard')window.ops27DashboardReminder?.();
    return;
  }
  if(activeRole==='Medical Technologist'){
    const collection=pendingLabs.filter(o=>['For Collection','Collected'].includes(o.status)).length,processing=pendingLabs.filter(o=>o.status==='Processing').length,validation=pendingLabs.filter(o=>o.status==='For Validation').length;
    target.innerHTML=`<div class="grid grid-4 kpi-strip">${stat('Collection Queue',collection,'For collection / collected')}${stat('Processing',processing,'Tests processing')}${stat('For Validation',validation,'Awaiting validation')}${stat('Low Lab Supplies',lowLab.length,'At/below reorder')}</div><div class="section-head"><h2>Active Laboratory Queue</h2></div>${labTable(pendingLabs.slice(0,10))}`;return;
  }
  if(activeRole==='Radiologic Technologist'){
    const scheduled=pendingRads.filter(o=>['Ordered','Scheduled'].includes(o.status)).length,imaging=pendingRads.filter(o=>['For Imaging','Performed'].includes(o.status)).length;
    target.innerHTML=`<div class="grid grid-4 kpi-strip">${stat('Scheduled / Ordered',scheduled,'Awaiting imaging')}${stat('Imaging Worklist',imaging,'For imaging / performed')}${stat('For Reading',pendingRads.filter(o=>o.status==='For Reading').length,'Awaiting radiologist')}${stat('Final Today',radsToday.filter(o=>o.status==='Final').length,'Reports completed')}</div><div class="section-head"><h2>Radiology Worklist</h2></div>${radiologyTable(pendingRads.slice(0,10))}`;return;
  }
  if(activeRole==='Radiologist'){
    const reading=pendingRads.filter(o=>['For Reading','Performed','For Verification','Returned for Correction'].includes(o.status));target.innerHTML=`<div class="grid grid-4 kpi-strip">${stat('For Reading',reading.length,'Awaiting interpretation')}${stat('Final Today',radsToday.filter(o=>o.status==='Final').length,'Released reports')}${stat('Pending Imaging',pendingRads.filter(o=>['Ordered','Scheduled','For Imaging'].includes(o.status)).length,'Not ready')}${stat('Total Orders',db.radiologyOrders.length,'All records')}</div><div class="section-head"><h2>Reporting Queue</h2></div>${radiologyTable(reading.length?reading:db.radiologyOrders.slice(0,10))}`;return;
  }
  if(['Pharmacist','Pharmacy Assistant'].includes(activeRole)){
    const webOrders=(db.onlineOrders||[]).filter(o=>!['Completed','Cancelled'].includes(o.status)),rxReview=webOrders.filter(o=>o.requiresPrescriptionReview&&!o.rxApproved).length,vaccines=db.inventory.filter(isVaccineProduct).length;const productAction=activeRole==='Pharmacist'?actionCard('Add Pharmacy Product','Medicine, vaccine or retail product',`openMedicineModal()`):'';
    target.innerHTML=`<div class="grid grid-4 kpi-strip">${stat('Pharmacy Net Sales',money(rb.pharmacy),'Today')}${stat('Online Orders',webOrders.length,rxReview?`${rxReview} Rx review`:'Active orders')}${stat('Vaccines',vaccines,'Tracked vaccine products')}${stat('Low Stock',low.length,'Products at reorder')}</div><div class="grid grid-2"><div class="card"><div class="section-head"><h2>Inventory Alerts</h2></div>${inventoryAlerts(low,soon)}</div><div class="card"><div class="section-head"><h2>Quick Actions</h2></div><div class="action-grid">${actionCard('New Pharmacy Sale','Open POS',`showView('pos')`)}${actionCard('Online Orders','Review orders',`setPharmacyTab('online')`)}${actionCard('Process Return','Record pharmacy return',`openPharmacyReturnModal()`)}${productAction}</div></div></div>`;return;
  }
  const me=currentStaffUserId();const myTx=txToday.filter(t=>!me||!t.operatorUserId||t.operatorUserId===me);const myRb=transactionRevenueBreakdown(myTx);const myIds=new Set(myTx.map(t=>t.id));const myRefunds=returnedToday.filter(r=>myIds.has(r.transactionId)).reduce((a,b)=>a+Number(b.refundAmount||0),0);const myDiagRefunds=diagnosticRefundBreakdown(diagnosticRefundsToday().filter(r=>!me||!r.operatorUserId||r.operatorUserId===me));myRb.pharmacy=Math.max(0,myRb.pharmacy-myRefunds);myRb.laboratory=Math.max(0,myRb.laboratory-myDiagRefunds.laboratory);myRb.radiology=Math.max(0,myRb.radiology-myDiagRefunds.radiology);myRb.total=Math.max(0,myRb.total-myRefunds-myDiagRefunds.total);const cashTotal=myTx.filter(t=>t.payment==='Cash').reduce((a,b)=>a+b.total,0);target.innerHTML=`<div class="grid grid-4 kpi-strip">${stat('My Collections',money(myRb.total),'Today')}${stat('My Transactions',myTx.length,'Today')}${stat('Cash',money(cashTotal),'Today')}${stat('Other Payments',money(myRb.total-cashTotal),'Today')}</div><div class="section-head"><h2>My Recent Payments</h2><button class="primary" onclick="showView('pos')">+ New Transaction</button></div>${transactionsTable(myTx.slice(0,10))}`;
}
function inventoryAlerts(low,soon){
  return `${low.length?`<div class="notice red"><strong>Low stock:</strong> ${low.map(x=>`${esc(pharmacyProductName(x))} (${x.qty})`).join(', ')}</div>`:''}${soon.length?`<div class="notice" style="margin-top:10px"><strong>Expiring within 90 days:</strong> ${soon.map(x=>`${esc(pharmacyProductName(x))} – ${x.expiry}`).join(', ')}</div>`:''}${!low.length&&!soon.length?'<div class="empty">No urgent stock or expiry alerts.</div>':''}`;
}
function workflowRows(consults,labs,rads,txs){return `<div class="summary-row"><span>Consultations</span><strong>${consults}</strong></div><div class="summary-row"><span>Lab orders</span><strong>${labs}</strong></div><div class="summary-row"><span>Radiology orders</span><strong>${rads}</strong></div><div class="summary-row"><span>Transactions</span><strong>${txs}</strong></div>`}

function patientMrn(id){return db.patients.find(p=>p.id===id)?.mrn||'';}
function patientMrnLine(id){const mrn=patientMrn(id);return mrn?`<br><span class="muted">${esc(mrn)}</span>`:'';}
function patientSearchMatch(p,q){const query=String(q||'').trim().toLowerCase();return [p.mrn,p.name,p.dob,p.phone,p.email,p.id].some(x=>String(x||'').toLowerCase().includes(query));}
function rememberPatient(p){const idx=db.patients.findIndex(x=>x.id===p.id);if(idx<0)db.patients.push(p);else db.patients[idx]=p;}
function samePatientName(a,b){const norm=x=>String(x||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();return norm(a)===norm(b);}
window.refreshPatientDirectory=async function(){const uid=currentStaffUserId();try{const rows=await window.ACCUBackend.loadPatientDirectory();if(uid!==currentStaffUserId())return;db.patients=roleVisiblePatients(rows);renderPatients();}catch(e){alert(e.message||'Unable to refresh patient directory.');}};
function canCorrectPaidDetails(t){return (t.entity||'clinic')==='clinic'&&(activeRole==='Administrator'||(activeRole==='Cashier'&&t.operatorUserId===currentStaffUserId()));}
window.openPaidDetailsCorrection=async function(id){const existing=db.transactions.find(t=>t.id===id);if(!existing||!canCorrectPaidDetails(existing))return;const uid=currentStaffUserId();modal('Edit Paid Receipt Details','<div class="empty">Loading receipt…</div>',null,'Close');const gate=document.querySelector('#modalRoot .modal');try{const record=await window.ACCUBackend.getPaidDetails(id);if(uid!==currentStaffUserId()||gate!==document.querySelector('#modalRoot .modal'))return;const t=record.data;modal('Edit Paid Receipt Details',`<p>${esc(id)} · ${money(t.total)}</p><p>Correct the printed buyer label or the reference to an independently issued invoice only. The patient, items, payment and amount cannot be changed. This does not amend an official invoice.</p>${field('Buyer display name','paidBuyer','text',t.buyerName||'')}${field('Official invoice reference (link only)','paidInvoice','text',t.officialInvoiceRef||'')}${correctionReasonField('paidReason')}`,async()=>{const reason=v('paidReason'),btn=document.getElementById('modalSave');if(!reason)return alert('Enter a reason.');if(btn.disabled)return;btn.disabled=true;try{const fresh=await window.ACCUBackend.editPaidDetails(id,v('paidBuyer'),v('paidInvoice'),reason,record.updated_at);if(uid!==currentStaffUserId())return;Object.assign(existing,fresh);renderAll();closeModal();}catch(e){alert(e.message||'Unable to edit receipt details.');}finally{btn.disabled=false;}},'Save Correction');}catch(e){if(gate===document.querySelector('#modalRoot .modal'))modal('Receipt',esc(e.message||'Unable to load receipt.'),null,'Close');}};
function correctionHistoryButton(area){return (activeRole==='Administrator'||(area==='Reception'&&activeRole==='Receptionist')||(area==='Cashier'&&activeRole==='Cashier'))?`<button class="secondary" onclick="openCorrectionHistory('${area}')">Edit / Delete History</button>`:'';}
function correctionReasonField(id){return `<div class="field full" style="margin-top:12px"><label>Reason (required)</label><textarea id="${id}" maxlength="500" rows="3" placeholder="Explain the correction or cancellation"></textarea></div>`;}
function canCorrectIntake(c){return ['Receptionist','Administrator'].includes(activeRole)&&['For Vitals','Vitals Done','Waiting for Doctor','Called'].includes(c.status);}
window.openCorrectionHistory=async function(area){if(!correctionHistoryButton(area))return;modal(area+' · Edit / Delete History','<div class="empty">Loading history…</div>',null,'Close');const gate=document.querySelector('#modalRoot .modal'),uid=currentStaffUserId();try{const rows=await window.ACCUBackend.loadCorrectionHistory(area);if(gate!==document.querySelector('#modalRoot .modal')||uid!==currentStaffUserId())return;const body=rows.map(r=>`<tr><td>${esc(new Date(r.created_at).toLocaleString('en-PH'))}</td><td>${esc(r.record_ref)}</td><td>${esc(r.action)}</td><td>${esc(r.actor_name||r.actor_role)}<br><span class="muted">${esc(r.actor_role)}</span></td><td>${esc(r.reason)}</td><td><details><summary>View changes</summary><div><strong>Before</strong><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(JSON.stringify(r.before_data,null,2))}</pre><strong>After</strong><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(JSON.stringify(r.after_data,null,2))}</pre></div></details></td></tr>`).join('');modal(area+' · Edit / Delete History',`<p class="muted">Latest 200 corrections. Original entries and reasons are retained; history is read-only.</p><div class="table-wrap"><table class="responsive-table"><thead><tr><th>Date/time</th><th>Record</th><th>Action</th><th>Staff</th><th>Reason</th><th>Changes</th></tr></thead><tbody>${body||'<tr><td colspan="6" class="empty">No corrections recorded.</td></tr>'}</tbody></table></div>`,null,'Close');}catch(e){if(gate===document.querySelector('#modalRoot .modal'))modal('History',esc(e.message||'Unable to load history.'),null,'Close');}};
window.openCancelEncounter=function(id){const c=db.consultations.find(x=>x.id===id);if(!c||!canCorrectIntake(c))return alert('Only visits before consultation can be cancelled here.');modal('Delete / Cancel Queue Entry',`<p>${esc(patientName(c.patientId))} · ${esc(c.encounterNo||c.id)}</p><p>This cancels only the visit, not the permanent patient record. The original entry remains on file.</p>${correctionReasonField('cancelReason')}`,async()=>{const reason=v('cancelReason'),btn=document.getElementById('modalSave');if(!reason)return alert('Enter a reason.');if(btn.disabled)return;btn.disabled=true;try{Object.assign(c,await window.ACCUBackend.cancelEncounter(id,reason,c.rowVersion));renderAll();closeModal();}catch(e){alert(e.message||'Unable to cancel visit.');}finally{btn.disabled=false;}},'Cancel Visit');};
window.openCashierCorrection=function(id,cancel){if(pharmacyCheckoutChecking||!['Cashier','Administrator'].includes(activeRole))return;const q=pendingCashierQueue().find(x=>x.encounterId===id);if(!q||q.status!=='Pending')return alert('Only unpaid charges can be corrected.');modal(cancel?'Delete / Cancel Unpaid Charge':'Edit Unpaid Professional Fee',`<p>${esc(q.patientName||'Patient')} · ${money(q.totalDue)}</p><p>${cancel?'This cancels the unpaid handoff only. The clinical record and original charge remain in history.':'Edit the unpaid PF only, after confirming with the doctor. Diagnostic charges are unchanged.'}</p>${cancel?'':field('Corrected professional fee (PHP)','newPf','number',q.pfAmount)}${correctionReasonField('cashierReason')}`,async()=>{const reason=v('cashierReason'),amount=cancel?null:Number(v('newPf')),btn=document.getElementById('modalSave');if(!reason)return alert('Enter a reason.');if(!cancel&&(!v('newPf')||!Number.isFinite(amount)||amount<0||Math.abs(amount*100-Math.round(amount*100))>0.00001))return alert('Enter a valid fee.');if(btn.disabled)return;btn.disabled=true;try{await window.ACCUBackend.changeCashierHandoff(id,cancel?'cancel':'edit',amount,reason,q.rowVersion);if(saleDraft.sourceEncounterId===id){cart=[];saleDraft.sourceEncounterId='';saleDraft.tendered='';}db.cashierQueue=await window.ACCUBackend.loadCashierQueue();renderAll();closeModal();}catch(e){alert(e.message||'Unable to save correction.');}finally{btn.disabled=false;}},cancel?'Cancel Charge':'Save Changes');};
function renderPatients(){
  const add=can('addPatient')?'<button class="primary" onclick="openPatientModal()">+ Add Patient</button>':'';
  const visible=roleVisiblePatients(db.patients);
  document.getElementById('patients').innerHTML=`<div class="section-head"><h2>${visible.length} patient${visible.length===1?'':'s'}${activeRole==='Physician'?' assigned to you':''}</h2><div class="toolbar"><input id="patientSearch" placeholder="Scan MRN or search name, DOB, phone…"><button class="secondary" onclick="refreshPatientDirectory()">Refresh</button>${add}${correctionHistoryButton('Reception')}</div></div><div id="patientsTable">${patientsTable(visible)}</div>`;
  const input=document.getElementById('patientSearch');input.oninput=e=>{document.getElementById('patientsTable').innerHTML=patientsTable(visible.filter(p=>patientSearchMatch(p,e.target.value)))};
  input.onkeydown=async e=>{if(e.key!=='Enter')return;e.preventDefault();const code=input.value.trim().toUpperCase();if(!/^ACCU-P-\d{6}$/.test(code))return;const uid=currentStaffUserId();try{const patient=await window.ACCUBackend.lookupPatientMrn(code);if(uid!==currentStaffUserId()||!input.isConnected)return;if(!patient)return alert('Patient not found or access not authorized.');rememberPatient(patient);openPatientRecord(patient.id);}catch(err){alert(err.message||'Patient lookup failed.');}};
}
function patientsTable(rows){return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Patient</th><th>Age / Sex</th><th>Contact</th><th>Last Visit</th><th>Action</th></tr></thead><tbody>${rows.map(p=>{const visits=db.consultations.filter(c=>c.patientId===p.id).sort((a,b)=>String(b.date).localeCompare(String(a.date)));return `<tr><td data-label="Patient"><strong>${esc(p.name)}</strong><br><span class="muted">${esc(p.mrn||'MRN pending')}</span>${p.email?`<br><span class="muted">${esc(p.email)}</span>`:''}</td><td data-label="Age / Sex">${patientAge(p)} yrs · ${esc(p.sex||'—')}</td><td data-label="Contact">${esc(p.phone||'—')}<br><span class="muted">${esc(p.address||'')}</span></td><td data-label="Last Visit">${visits[0]?.date||'—'}</td><td data-label="Action"><button class="small-btn" onclick="openPatientRecord('${p.id}')">Open Record</button>${can('addPatient')?` <button class="small-btn" onclick="openPatientModal('${p.id}')">Edit</button> <button class="small-btn" onclick="printPatientCard('${p.id}')">Print Card</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="5" class="empty">No patients found.</td></tr>'}</tbody></table></div>`}
window.openPatientModal=function(id=''){
  if(!guard('addPatient')) return;const existing=id?db.patients.find(p=>p.id===id):null;
  modal(existing?'Edit Patient':'Add Patient',`<div class="notice">${existing?'Medical Record Number: '+esc(existing.mrn||'Pending'):'Search existing patients first. A permanent MRN is assigned after saving.'}</div><div class="form-grid">${field('Full name','pName','text',existing?.name||'')}<div class="field"><label>Sex</label><select id="pSex"><option value="F" ${existing?.sex==='F'?'selected':''}>Female</option><option value="M" ${existing?.sex==='M'?'selected':''}>Male</option><option value="Other" ${existing?.sex==='Other'?'selected':''}>Other / Prefer not to say</option></select></div>${field('Date of birth','pDob','date',existing?.dob||'')}${field('Phone','pPhone','text',existing?.phone||'')}${field('Email address (optional)','pEmail','email',existing?.email||'')}${field('Parent / guardian (optional)','pGuardian','text',existing?.guardian||'')}${field('Emergency contact (optional)','pEmergency','text',existing?.emergencyContact||'')}<div class="field"><label>Discount</label><select id="pDiscount">${['None','Senior','PWD'].map(x=>`<option ${existing?.discount===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field full"><label>Address</label><input id="pAddress" value="${esc(existing?.address||'')}"></div></div>${existing?correctionReasonField('pEditReason'):''}`,async()=>{const name=v('pName');if(existing&&!v('pEditReason'))return alert('Enter a reason for editing.');if(!name)return alert('Name is required.');const values={name,sex:v('pSex'),dob:v('pDob'),phone:v('pPhone'),email:v('pEmail').toLowerCase(),guardian:v('pGuardian'),emergencyContact:v('pEmergency'),address:v('pAddress'),discount:v('pDiscount')};const btn=document.getElementById('modalSave'),uid=currentStaffUserId();btn.disabled=true;try{if(!existing){const directory=await window.ACCUBackend.loadPatientDirectory();if(uid!==currentStaffUserId()||!btn.isConnected)return;const matches=directory.filter(p=>samePatientName(p.name,name)&&(!values.dob||!p.dob||p.dob===values.dob));if(matches.length&&!confirm('Possible existing patient: '+matches.map(p=>p.mrn||p.id).slice(0,10).join(', ')+'. Cancel and search the record first. Continue only if this is a different person.'))return;}const result=await window.ACCUBackend.savePatientIdentity(existing?.id||'P-'+newUuid(),values,!!existing,v('pEditReason'),existing?.rowVersion||null);if(uid!==currentStaffUserId())return;rememberPatient(result);renderAll();if(btn.isConnected){closeModal();alert('Patient saved. MRN: '+result.mrn);}}catch(e){alert(e.message||'Unable to save patient.');}finally{btn.disabled=false;}},existing?'Save Changes':'Add Patient');
};
// ACCU EMR: private notes are loaded on demand, never copied into the shared queue JSON.
const EMR_HISTORY_FIELDS=[['allergies','Allergies / reactions'],['medicalHistory','Past medical history / comorbidities'],['surgicalHistory','Surgical history'],['medications','Maintenance medications'],['familyHistory','Family history'],['socialHistory','Social history'],['otherHistory','Other relevant history']];
const EMR_NOTE_FIELDS=[['hpi','History of Present Illness'],['physicalExam','Physical Examination'],['assessment','Assessment / Diagnosis'],['plan','Management / Plan'],['followup','Follow-up date']];
const EMR_SPECIALTY_FIELDS={Pediatrics:[['birthDevelopment','Birth / developmental history'],['immunization','Immunization history'],['growthNotes','Growth monitoring']], 'OB-GYNE':[['lmp','Last menstrual period'],['obHistory','Gravida / Para and obstetric history'],['aog','Age of gestation'],['edd','Estimated date of delivery'],['gyneHistory','Menstrual / gynecologic history'],['obVisitReason','OB-GYNE visit type / pregnancy status'],['obGTPAL','Obstetric score (G / T / P / A / L)'],['obPriorPregnancies','Previous pregnancies: outcomes, delivery mode, complications'],['obMenstrual','Menarche, cycle interval / duration, flow and dysmenorrhea'],['obContraception','Contraception / reproductive and sexual history (as relevant)'],['obGynPast','Previous gynecologic conditions, surgery, cervical screening'],['obPregnancyCourse','Current pregnancy course, antenatal care and relevant symptoms'],['obRiskHistory','Prior pregnancy complications / relevant risk history'],['obAbdominalExam','Abdominal / obstetric exam: fundal height, tenderness, uterine activity'],['obFetalExam','Fetal examination: fetal heart rate, lie, presentation, movement (if applicable)'],['obBreastExam','Breast examination (if indicated)'],['obPelvicExam','Pelvic / speculum / bimanual exam (if indicated): findings or deferred'],['obCervicalExam','Cervical findings / membranes (if indicated)'],['obConsent','Examination consent / chaperone / limitations']], 'Internal Medicine':[['chronicMonitoring','Chronic disease monitoring'],['socialHistory','Relevant social history']]};
const emrAllNoteFields=[...EMR_NOTE_FIELDS,...Object.values(EMR_SPECIALTY_FIELDS).flat()];
function emrFields(fields,values,prefix){return fields.map(([key,label])=>`<div class="field full"><label for="${prefix}${key}">${esc(label)} (optional)</label>${['followup','lmp','edd'].includes(key)?`<input id="${prefix}${key}" type="date" value="${esc(values[key]||'')}">`:`<textarea id="${prefix}${key}" rows="3" maxlength="12000">${esc(values[key]||'')}</textarea>`}</div>`).join('')}
function emrTextFields(fields,values){return fields.filter(([key])=>values[key]).map(([key,label])=>`<div style="margin:8px 0"><strong>${esc(label)}</strong><div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(values[key])}</div></div>`).join('')||'<div class="muted">Not recorded.</div>'}
// ACCU internal OPD checklist, inspired by paper Konsulta workflow; no automatic normal findings.
const OPD_PE=[
 ['skin','Skin / peripheral signs',['Clubbing','Cold clammy skin','Cyanosis / mottled skin','Pale nail beds','Poor skin turgor','Rash / itching','Edema / swelling','Weak pulse']],
 ['heent','HEENT',['Abnormal pupillary reaction','Cervical lymphadenopathy','Dry mucous membranes','Icteric sclerae','Pale conjunctivae','Sunken eyeballs','Sunken fontanelle']],
 ['lungs','Chest / lungs',['Asymmetrical chest expansion','Crackles / rales','Decreased breath sounds','Retractions','Wheezes','Enlarged axillary lymph nodes','Breast lump(s)']],
 ['heart','Heart',['Displaced apex beat','Heart murmur','Heaves / thrills','Irregular rhythm','Muffled heart sounds','Pericardial bulge']],
 ['abdomen','Abdomen',['Abdominal rigidity','Hyperactive bowel sounds','Palpable mass(es)','Tenderness','Tympanitic / dull abdomen','Uterine contraction']],
 ['neuro','Neurological',['Abnormal gait','Abnormal position sense','Abnormal reflexes','Abnormal sensation','Memory loss','Poor coordination','Poor muscle tone / strength']],
 ['extremities','Extremities',['Edema','Varicosities','Gross deformity','Pain','Decreased mobility']],
 ['rectal','Digital rectal (if indicated)',['Enlarged prostate','Hemorrhoids','Mass','Pus','Blood on examining finger']],
 ['gu','Genitourinary (if indicated)',['Cervical dilatation','Abnormal discharge']]
];
const OPD_FLAGS=['Chest pain','Difficulty breathing','Loss of consciousness','Slurred speech','Facial asymmetry','Unilateral weakness / numbness','Disorientation','Chest retractions','Seizure / convulsion','Self-harm / suicide concern','Agitated / aggressive behavior','Eye injury / foreign body','Severe injury'];
const OPD_STATUS=[['','Not recorded'],['normal','Essentially normal'],['abnormal','Abnormal / findings noted'],['notExamined','Not examined'],['deferred','Deferred / not applicable']];
const OPD_EXTRA=[['opdVisit','Nature of visit'],['opdType','Type of consultation'],['opdPast','Pertinent past medical history'],['opdFamily','Pertinent family history'],['opdSocial','Pertinent social history']];
function opdDecode(values){let raw={};try{raw=JSON.parse(values.peChecklist||'{}')||{}}catch{}const systems={};for(const [key,,findings] of OPD_PE){const entry=raw.systems?.[key]||{},status=OPD_STATUS.some(x=>x[0]===entry.status)?entry.status:'';systems[key]={status,findings:status==='abnormal'&&Array.isArray(entry.findings)?findings.filter(x=>entry.findings.includes(x)):[]};}const flags={};for(const f of OPD_FLAGS){flags[f]=['yes','no','na'].includes(raw.flags?.[f])?raw.flags[f]:'';}return {systems,flags};}
function opdSummary(state,narrative){const lines=OPD_PE.flatMap(([key,label])=>{const x=state.systems[key];return x.status?[label+': '+OPD_STATUS.find(s=>s[0]===x.status)[1]+(x.findings.length?' — '+x.findings.join(', '):'')]:[]});const flags=OPD_FLAGS.filter(f=>state.flags[f]);if(flags.length)lines.push('Red flags: '+flags.map(f=>f+' — '+({yes:'Present',no:'Absent',na:'Not assessed'}[state.flags[f]])).join('; '));if(narrative)lines.push('Additional PE / narrative: '+narrative);return lines.join('\n');}
function opdSelectOptions(items,value){return items.map(([k,l])=>`<option value="${esc(k)}" ${value===k?'selected':''}>${esc(l)}</option>`).join('')}
function opdFields(values){const s=opdDecode(values),narrative=values.peNarrative??values.physicalExam??'';return `<style>.accu-opd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}.accu-opd-system{border:1px solid #b8c5d1;border-radius:8px;padding:10px;min-width:0}.accu-opd-system legend{font-weight:700;padding:0 5px}.accu-opd-system label,.accu-opd-flags label{display:flex;align-items:center;gap:8px;margin:5px 0;font-size:13px;line-height:1.3}.accu-opd-system input[type=checkbox]{width:18px;height:18px;flex:none}.accu-opd-system select,.accu-opd-flags select{width:100%;margin:4px 0}.accu-opd-flags{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:6px 12px}.accu-opd-flags label{justify-content:space-between}.accu-opd-flags select{width:auto;min-width:115px}.accu-opd-flags select[data-present=true]{border:2px solid #b91c1c}</style><div class="form-grid" style="margin:12px 0"><div class="field"><label for="opdVisit">Nature of visit (optional)</label><select id="opdVisit">${opdSelectOptions([['','Not recorded'],['New consultation','New consultation'],['Follow-up','Follow-up'],['Teleconsultation','Teleconsultation'],['Other','Other']],values.opdVisit||'')}</select></div><div class="field"><label for="opdType">Type of consultation (optional)</label><select id="opdType">${opdSelectOptions([['','Not recorded'],...['General','Child care','Immunization','Family planning','Prenatal','Postpartum','Injury','Tuberculosis','Animal bite','Other'].map(x=>[x,x])],values.opdType||'')}</select></div></div><details style="margin:12px 0"><summary><strong>Pertinent history for this visit (optional)</strong></summary><div class="form-grid" style="margin-top:8px">${emrFields(OPD_EXTRA.slice(2),values,'emrn_')}</div></details><h3>Physical examination</h3><p class="muted">Tick observed findings or explicitly select Essentially normal. Unselected systems are not recorded, not normal. Rectal and genitourinary examinations only if indicated and consented.</p><div id="opdPeGrid" class="accu-opd-grid">${OPD_PE.map(([key,label,findings])=>`<fieldset class="accu-opd-system" data-opd-system="${key}"><legend>${esc(label)}</legend><select aria-label="${esc(label)} assessment" data-opd-status>${opdSelectOptions(OPD_STATUS,s.systems[key].status)}</select>${findings.map((f,i)=>`<label><input type="checkbox" data-opd-finding="${i}" ${s.systems[key].findings.includes(f)?'checked':''}>${esc(f)}</label>`).join('')}</fieldset>`).join('')}</div><div class="field full" style="margin:12px 0"><label for="opdNarrative">Additional physical examination / narrative</label><textarea id="opdNarrative" rows="3" maxlength="4000">${esc(narrative)}</textarea></div><details style="margin:12px 0" ${Object.values(s.flags).some(Boolean)?'open':''}><summary><strong>Red flags assessment</strong></summary><p class="muted">Document individual findings. A positive red flag requires clinical review; this checklist does not make a diagnosis or determine urgency automatically.</p><div class="accu-opd-flags">${OPD_FLAGS.map((f,i)=>`<label>${esc(f)}<select aria-label="${esc(f)}" data-opd-flag="${i}" data-present="${s.flags[f]==='yes'}">${opdSelectOptions([['','Not recorded'],['yes','Yes'],['no','No'],['na','Not assessed']],s.flags[f])}</select></label>`).join('')}</div></details>`;}
function opdBind(root){root.querySelectorAll('[data-opd-system]').forEach(group=>{const status=group.querySelector('[data-opd-status]'),checks=[...group.querySelectorAll('[data-opd-finding]')];checks.forEach(box=>box.addEventListener('change',()=>{if(box.checked)status.value='abnormal';}));status.addEventListener('change',()=>{if(status.value!=='abnormal'&&checks.some(b=>b.checked)){if(confirm('Clear the checked findings for this system?'))checks.forEach(b=>b.checked=false);else status.value='abnormal';}});});root.querySelectorAll('[data-opd-flag]').forEach(el=>el.addEventListener('change',()=>el.dataset.present=String(el.value==='yes')));}
function opdRead(root){const systems={},flags={};for(const [key,,findings] of OPD_PE){const group=root.querySelector(`[data-opd-system="${key}"]`),status=group.querySelector('[data-opd-status]').value;systems[key]={status,findings:status==='abnormal'?[...group.querySelectorAll('[data-opd-finding]:checked')].map(x=>findings[Number(x.dataset.opdFinding)]):[]};}root.querySelectorAll('[data-opd-flag]').forEach(x=>flags[OPD_FLAGS[Number(x.dataset.opdFlag)]]=x.value);return {systems,flags};}
function opdPrint(record,c,note,w){if(!emrClinicalRole()||!note||!w)return;const p=record.patient,values=note.data||{},state=opdDecode(values),structured=!!values.peChecklist;const tick=(yes)=>yes?'☑':'☐';const txt=x=>esc(x||'Not recorded');const field=(label,value)=>`<div class="datum"><b>${esc(label)}</b> ${txt(value)}</div>`;const para=(label,value)=>`<section><h3>${esc(label)}</h3><div class="pre">${txt(value)}</div></section>`;const systems=OPD_PE.map(([key,label,findings])=>{const x=state.systems[key];return `<section class="system"><h3>${esc(label)}</h3><b>${esc(OPD_STATUS.find(s=>s[0]===x.status)[1])}</b><div class="checks">${findings.map(f=>`<span>${tick(x.findings.includes(f))} ${esc(f)}</span>`).join('')}</div></section>`}).join('');const flags=OPD_FLAGS.map(f=>`<div>${esc(f)}: <b>${esc(({yes:'Yes',no:'No',na:'Not assessed'})[state.flags[f]]||'Not recorded')}</b></div>`).join('');w.document.open();w.document.write(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ACCU OPD Consultation</title><style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:11px Arial,sans-serif;color:#151515;margin:0;background:white}h1{font-size:19px;margin:0}h2{font-size:13px;margin:8px 0 4px;border-bottom:1px solid #34465a;padding-bottom:3px}h3{font-size:11px;margin:0 0 4px}p{margin:4px 0}.header{border-bottom:2px solid #174374;padding-bottom:6px}.meta,.grid{display:grid;grid-template-columns:1fr 1fr;gap:5px}.datum{border-bottom:1px solid #aaa;padding:4px;overflow-wrap:anywhere}.system,section{border:1px solid #999;padding:6px;break-inside:avoid;margin-bottom:4px;overflow-wrap:anywhere}.checks{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-top:4px}.pre{white-space:pre-wrap;overflow-wrap:anywhere}.flaggrid{display:grid;grid-template-columns:1fr 1fr;gap:4px}.sign{margin-top:22px;break-inside:avoid}.printbar{padding:8px;background:#eee;margin-bottom:10px}@media print{.printbar{display:none}}@media screen{body{max-width:820px;margin:15px auto;padding:15px}} </style></head><body><div class="printbar"><button onclick="window.print()">Print / Save as PDF</button> <button onclick="window.close()">Close</button></div><div class="header">${clinicalLetterhead("OPD CONSULTATION RECORD — INTERNAL CLINICAL FORM")}<p>Not an official PhilHealth claim or submission form. ${c.status==='Completed'?'Completed encounter':'Consultation not marked completed'} · Saved note revision ${esc(note.revision??'—')}</p></div><div class="meta">${field('Patient:',p.name)}${field('MRN:',p.mrn)}${field('DOB / Sex:',[p.dob,p.sex].filter(Boolean).join(' / '))}${field('Visit date:',c.date||'')}${field('Encounter:',c.encounterNo||c.id)}${field('Physician:',[c.doctor,c.specialty].filter(Boolean).join(' / '))}${field('Visit:',values.opdVisit)}${field('Consultation type:',values.opdType)}</div><h2>Intake</h2>${para('Chief complaint',c.chief)}${para('Vital signs / anthropometrics',vitalsHasData(c.vitals)?vitalsSummary(c.vitals):'')}${para('History of present illness',values.hpi)}${(values.opdPast||values.opdFamily||values.opdSocial)?`<div class="grid">${para('Past medical history',values.opdPast)}${para('Family history',values.opdFamily)}</div>${para('Social history',values.opdSocial)}`:''}<h2>Physical examination</h2>${structured?`<div class="grid">${systems}</div>${para('Additional examination notes',values.peNarrative)}<h2>Red flags</h2><section class="flaggrid">${flags}</section>`:para('Recorded examination narrative (older record)',values.physicalExam)}<h2>Assessment and management</h2>${para('Findings / diagnosis',values.assessment)}${para('Management / plan',values.plan)}${para('Follow-up',values.followup)}${(EMR_SPECIALTY_FIELDS[c.specialty]||[]).filter(([k])=>values[k]).map(([k,l])=>para(l,values[k])).join('')}<p>Diagnostic orders may be issued electronically or separately on paper. Unchecked findings are not documented negatives.</p><div class="sign">____________________________________<br>Physician signature / printed name / license number (as applicable)<br><br>Saved clinical note: ${esc(note.updated_at||'—')}</div></body></html>`);w.document.close();w.focus();}

function emrNoteFor(record,c){return (record.notes||[]).find(n=>n.encounter_local_id===c.id&&n.practitioner_local_id===c.practitionerId)}
function emrClinicalRole(){return ['Administrator','Physician'].includes(activeRole)}
function emrOrderHeading(o){return `<div class="record-row"><span>${esc(o.date||'—')} · ${esc(o.paperReference||o.id||'Diagnostic request')}</span><strong>${esc(o.status||'—')}</strong><small>${[...(o.tests||[])].sort(diagnosticCollator.compare).map(esc).join(', ')}${o.orderedBy?' · '+esc(o.orderedBy):''}${esc(packageLabel(o.serviceSnapshots||[]))}</small></div>`}
// ACCU 27.2+ result file UI. Metadata and PDF bytes are queried only on demand; never persisted in db/localStorage.
const RESULT_PDF_BUCKET='accu-result-reports',RESULT_PDF_LIMIT=10*1024*1024;
function resultFileDeptRoles(dept){return dept==='Laboratory'?['Medical Technologist']:['Radiologic Technologist','Radiologist'];}
function resultFileCanUpload(dept){return resultFileDeptRoles(dept).includes(activeRole);}
function resultFileCanReview(dept){return activeRole===(dept==='Laboratory'?'Medical Technologist':'Radiologist');}
function resultFileButton(dept,o,fromRecord=false){
 const readable=resultFileCanUpload(dept)||activeRole==='Administrator'||(activeRole==='Physician'&&o.status===(dept==='Laboratory'?'Released':'Final'));
 if(!readable)return '';
 return `<button class="small-btn" onclick="openDiagnosticFiles(${serviceIdArg(dept)},${serviceIdArg(o.id)},${fromRecord})">${resultFileCanUpload(dept)?(o.hasPendingReportFile?'PDF for review / Result Files':'Result Files / Upload PDF'):'Open Result Files'}</button>`;
}
function resultFileSession(){return {uid:currentStaffUserId(),role:activeRole};}
function resultFileSessionOK(s){return !!s.uid&&s.uid===currentStaffUserId()&&s.role===activeRole;}
async function resultFileRpc(dept,order,action,payload={}){
 const b=window.ACCUBackend,s=resultFileSession();
 if(!b?.client||!resultFileSessionOK(s))throw new Error('Sign in to access diagnostic files.');
 const {data,error}=await b.client.rpc('accu_diagnostic_files',{p_department:dept,p_order:order,p_action:action,p_payload:payload});
 if(!resultFileSessionOK(s))throw new Error('Session changed. Sign in again.');
 if(error)throw error;
 return data;
}
async function resultFileValidate(file){
 if(!file||!String(file.name).toLowerCase().endsWith('.pdf')||file.size<5||file.size>RESULT_PDF_LIMIT)throw new Error('Select a PDF up to 10 MB.');
 if(file.type&&file.type!=='application/pdf')throw new Error('Only PDF reports are allowed.');
 if(await file.slice(0,5).text()!=='%PDF-')throw new Error('File does not have a PDF header. Export a PDF from the source system.');
}
function resultFileHtml(dept,r,fromRecord){
 const upload=resultFileCanUpload(dept),review=resultFileCanReview(dept),final=r.order.status===(dept==='Laboratory'?'Released':'Final');
 const order=r.order.id,p=r.patient,files=r.files||[];
 return `<div class="summary-box"><strong>${esc(p.name||'Patient')}</strong><div>MRN: ${esc(p.mrn||'Not available')} · DOB: ${esc(p.dob||'—')}</div><div>Order: ${esc(order)} · ${esc(r.order.status)}</div><div>${(r.order.tests||[]).map(esc).join(', ')}</div></div>
 ${upload?`<div class="card" style="margin-top:12px"><h3>Attach original PDF report</h3><div class="field"><label for="accuPdfSource">Original report source / laboratory or interpreting physician</label><input id="accuPdfSource" maxlength="250" placeholder="Source on the report"></div><div class="field"><label for="accuPdfFile">PDF report (up to 10 MB)</label><input type="file" id="accuPdfFile" accept=".pdf,application/pdf"></div><label><input type="checkbox" id="accuPdfConfirmed"> I checked the patient identity, request and original report against this order.</label><div style="margin-top:10px"><button type="button" class="primary" id="accuPdfUpload">Upload for Review</button></div><p class="muted">Use a report exported directly from the source system. Do not attach unrelated files.</p></div>`:''}
 <h3 style="margin-top:15px">Uploaded reports</h3>${files.length?files.map((f,i)=>{
 const pending=f.state==='Pending review',reserved=f.state==='Awaiting upload',own=f.upload_by===currentStaffUserId();
 return `<div class="card" style="margin:10px 0"><div class="section-head"><strong>PDF report · ${esc(f.source)}</strong><span class="badge ${f.state==='Released'?'green':f.state==='Rejected'?'red':'amber'}">${esc(f.state)}</span></div><p class="muted">${esc(f.upload_name)} · ${esc(f.created_at?new Date(f.created_at).toLocaleString('en-PH',{timeZone:'Asia/Manila'}):'')} · ${(Number(f.byte_size)/1024/1024).toFixed(2)} MB</p>${f.reviewed_at?`<p>Reviewed by ${esc(f.reviewer_name||'—')} · ${esc(new Date(f.reviewed_at).toLocaleString('en-PH',{timeZone:'Asia/Manila'}))}${f.reviewer_license?' · Declared license '+esc(f.reviewer_license):''}</p>`:''}${f.rejection_reason?`<p>Return reason: ${esc(f.rejection_reason)}</p>`:''}
 ${!reserved?`<button class="secondary" data-pdf-action="download" data-pdf-index="${i}">Download / open PDF</button>`:own&&upload?`<button class="secondary" data-pdf-action="confirm" data-pdf-index="${i}">Confirm previous upload</button>`:'<p class="muted">Upload not confirmed.</p>'}
 ${pending&&review?`<div style="margin-top:10px"><label><input type="checkbox" id="accuPdfReviewed${i}"> I opened and reviewed the original report, verified the patient and order, and authorize its release.${dept==='Radiology'?' I personally reviewed the images and report.':''}</label>${final?'':`<div><label><input type="checkbox" id="accuPdfComplete${i}"> This report covers all ordered tests. Finalize this order using the attached PDF.</label></div>`}${dept==='Radiology'?`<div class="field"><label for="accuPdfLicense${i}">Reviewing radiologist PRC license</label><input id="accuPdfLicense${i}" maxlength="100"></div>`:''}<button class="primary" data-pdf-action="release" data-pdf-index="${i}">${dept==='Radiology'?'Verify & Release PDF':'Release PDF'}</button></div>`:''}
 ${(pending||reserved)&&upload&&(own||review)?`<div style="margin-top:10px"><div class="field"><label for="accuPdfReason${i}">Return / discard reason</label><input id="accuPdfReason${i}" maxlength="2000"></div><button class="secondary" data-pdf-action="reject" data-pdf-index="${i}">Reject / discard reservation</button></div>`:''}</div>`;
 }).join(''):`<div class="empty">No ${upload?'uploaded':'released'} PDF reports.</div>`}
 <p class="muted">To print, open the downloaded original PDF in your PDF viewer. Use only authorized clinic devices.</p>${fromRecord?`<button class="secondary" onclick="openPatientRecord(${serviceIdArg(r.order.patientId)},${serviceIdArg(dept==='Laboratory'?'lab':'radiology')})">Back to Patient Record</button>`:''}`;
}
window.openDiagnosticFiles=async function(dept,order,fromRecord=false){
 const session=resultFileSession();if(!resultFileSessionOK(session))return;
 modal('Diagnostic Result Files','<div class="empty">Loading authorized result files…</div>',null,'Close');
 const loading=document.querySelector('#modalRoot .modal');
 const same=()=>resultFileSessionOK(session)&&loading===document.querySelector('#modalRoot .modal');
 try{
  const info=await resultFileRpc(dept,order,'list');if(!same())return;
  modal('Diagnostic Result Files',resultFileHtml(dept,info,fromRecord),null,'Close');
  const root=document.querySelector('#modalRoot .modal'),alive=()=>resultFileSessionOK(session)&&root===document.querySelector('#modalRoot .modal');
  const mutate=async(btn,action,payload)=>{
   if(!alive()||btn.disabled)return;
   const controls=[...root.querySelectorAll('button,input')];controls.forEach(x=>x.disabled=true);
   try{
    const resp=await resultFileRpc(dept,order,action,{...payload,patientId:info.order.patientId});
    if(resultFileSessionOK(session)&&resp?.order){mergeDiagnosticOrder(dept==='Laboratory'?db.labOrders:db.radiologyOrders,resp.order);renderAll();}
    if(alive())await openDiagnosticFiles(dept,order,fromRecord);
   }catch(e){if(alive())alert(e.message||'Unable to update PDF status. Refresh and retry.');}
   finally{controls.forEach(x=>x.disabled=false);}
  };
  const up=root.querySelector('#accuPdfUpload');
  if(up)up.onclick=async()=>{
   if(!alive()||up.disabled)return;
   const file=root.querySelector('#accuPdfFile').files?.[0],source=root.querySelector('#accuPdfSource').value.trim(),confirmed=root.querySelector('#accuPdfConfirmed').checked;
   const controls=[...root.querySelectorAll('button,input')];controls.forEach(x=>x.disabled=true);let reserved;
   try{
    await resultFileValidate(file);if(!source||!confirmed)throw new Error('Enter source and confirm patient/order identity.');
    reserved=(await resultFileRpc(dept,order,'reserve',{patientId:info.order.patientId,size:file.size,source,confirmed})).file;
    if(!alive())return;
    const {error}=await window.ACCUBackend.client.storage.from(RESULT_PDF_BUCKET).upload(reserved.object_name,file,{contentType:'application/pdf',cacheControl:'0',upsert:false});
    if(error)throw error;if(!alive())return;
    const saved=await resultFileRpc(dept,order,'confirm',{patientId:info.order.patientId,id:reserved.id});
    if(resultFileSessionOK(session)&&saved?.order){mergeDiagnosticOrder(dept==='Laboratory'?db.labOrders:db.radiologyOrders,saved.order);renderAll();}
    if(alive())await openDiagnosticFiles(dept,order,fromRecord);
   }catch(e){if(alive()){alert((e.message||'Upload failed.')+(reserved?' Reopen Result Files. If the upload completed, use Confirm previous upload; otherwise reject the reservation and retry.':''));if(reserved)await openDiagnosticFiles(dept,order,fromRecord);}}
   finally{controls.forEach(x=>x.disabled=false);}
  };
  root.querySelectorAll('[data-pdf-action]').forEach(btn=>btn.onclick=async()=>{
   if(!alive()||btn.disabled)return;
   const i=Number(btn.dataset.pdfIndex),f=info.files[i];if(!f)return;const action=btn.dataset.pdfAction;
   if(action==='download'){
    btn.disabled=true;
    try{
     const {data,error}=await window.ACCUBackend.client.storage.from(RESULT_PDF_BUCKET).download(f.object_name);
     if(error)throw error;if(!alive())return;
     if(!data||await data.slice(0,5).text()!=='%PDF-')throw new Error('Invalid or unavailable PDF.');
     if(!alive())return;
     const url=URL.createObjectURL(new Blob([data],{type:'application/pdf'})),a=document.createElement('a');
     a.href=url;a.download='ACCU-diagnostic-report-'+f.id+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch(e){if(alive())alert(e.message||'Unable to download authorized PDF.');}finally{btn.disabled=false;}
   }else if(action==='confirm'){await mutate(btn,'confirm',{id:f.id});}
   else if(action==='reject'){const reason=root.querySelector('#accuPdfReason'+i)?.value.trim();if(!reason)return alert('Enter a reason.');await mutate(btn,'reject',{id:f.id,reason});}
   else if(action==='release'){
    const confirmed=root.querySelector('#accuPdfReviewed'+i)?.checked===true,completeOrder=root.querySelector('#accuPdfComplete'+i)?.checked===true,license=root.querySelector('#accuPdfLicense'+i)?.value.trim()||'';
    if(!confirmed||(!['Released','Final'].includes(info.order.status)&&!completeOrder)||(dept==='Radiology'&&!license))return alert('Confirm review, the complete order when required, and the radiologist license where applicable.');
    if(!confirm('Release this reviewed PDF to authorized physicians? Released files cannot be silently replaced.'))return;
    await mutate(btn,'release',{id:f.id,confirmed,completeOrder,license});
   }
  });
 }catch(e){if(same())modal('Diagnostic Result Files',`<div class="notice amber">${esc(e.message||'Result files unavailable.')}<p>Check the current order and migration 25 installation.</p></div>`,null,'Close');}
};

function emrLabResults(rows,showResults,includeFileActions=true){return rows.length?rows.map(o=>`<div class="card" style="margin:10px 0;box-shadow:none">${emrOrderHeading(o)}${showResults&&o.status==='Released'?`${(o.resultComponents||[]).length?`<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Test / component</th><th>Result</th><th>Reference range</th><th>Flag</th></tr></thead><tbody>${o.resultComponents.map(r=>`<tr><td data-label="Component">${esc(r.name||'—')}</td><td data-label="Result"><strong>${esc(r.value??'—')} ${esc(r.unit||'')}</strong></td><td data-label="Reference">${esc([r.low,r.high].filter(v=>v!==undefined&&v!==null&&v!=='').join(' – ')||'—')}</td><td data-label="Flag"><span class="badge ${['H','L','Critical'].includes(r.flag)?'amber':'blue'}">${esc(r.flag||'—')}</span></td></tr>`).join('')}</tbody></table></div>`:''}${o.resultNote?`<div style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px">${esc(o.resultNote)}</div>`:''}${!(o.resultComponents||[]).length&&!o.resultNote?(o.externalReportOnly?'<div>Verified original PDF report attached. Open the file for result values.</div>':'<div class="muted">No result values recorded.</div>'):''}`:showResults?'<div class="muted">Awaiting release.</div>':''}${showResults&&o.status==='Released'&&includeFileActions?resultFileButton('Laboratory',o,true):''}${!includeFileActions&&o.hasReleasedReportFile?'<p>Original PDF attachment(s) are separate from this summary.</p>':''}</div>`).join(''):'<div class="empty">No laboratory history.</div>'}
function emrRadResults(rows,showResults,includeFileActions=true){return rows.length?rows.map(o=>`<div class="card" style="margin:10px 0;box-shadow:none">${emrOrderHeading(o)}${showResults&&o.status==='Final'?`<p class="muted">Reported by ${esc(o.reportedBy||'—')} · ${esc(o.reportDate?String(o.reportDate).slice(0,10):'—')}${o.verifiedAt?`<br>Verified ${esc(o.verifiedAt)} · Declared PRC license ${esc(o.reviewLicense||'—')}`:''}${o.transcribedBy?`<br>Transcribed by ${esc(o.transcribedBy)}`:''}</p>${o.externalReportOnly?'<p>Verified original PDF report attached. Open the file for findings and impression.</p>':emrTextFields([['findings','Findings'],['impression','Impression']],o)}`:showResults?'<div class="muted">Awaiting final report.</div>':''}${showResults&&o.status==='Final'&&includeFileActions?resultFileButton('Radiology',o,true):''}${!includeFileActions&&o.hasReleasedReportFile?'<p>Original PDF attachment(s) are separate from this summary.</p>':''}</div>`).join(''):'<div class="empty">No radiology history.</div>'}
function emrRecordTabs(record,tab){const p=record.patient,clinical=emrClinicalRole(),rad=clinical||activeRole==='Radiologist';const consults=record.consultations;const nav=[['overview','Overview'],['consults','Consultations'],['lab','Lab Results'],['radiology','Radiology']];if(clinical){nav.splice(1,0,['history','Medical History']);nav.splice(3,0,['requests','Requests']);}const latest=consults.find(c=>vitalsHasData(c.vitals));const patientButton=can('addPatient')?`<button class="secondary" id="emrEditPatient">Edit Patient</button>`:'';
 let body='';
 if(tab==='overview')body=`<div class="patient-demographics">${[['Phone',p.phone],['Email',p.email],['Address',p.address],['Discount',p.discount],['Parent / guardian',p.guardian],['Emergency contact',p.emergencyContact]].map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value||'—')}</strong></div>`).join('')}</div><div class="record-section"><h3>Latest recorded vital signs</h3>${latest?`<div class="summary-box"><div>${esc(latest.date||'')}</div>${esc(vitalsSummary(latest.vitals))}</div>`:'<div class="empty">No vitals recorded.</div>'}</div><div class="record-section"><h3>Patient history</h3><p>${consults.length} consultation(s) · ${record.labs.filter(o=>o.status==='Released').length} released lab order(s) · ${record.rads.filter(o=>o.status==='Final').length} final radiology report(s)</p></div>`;
 if(tab==='history'&&clinical){const docs=[...new Map(consults.filter(c=>c.practitionerId).map(c=>[c.practitionerId,c])).values()];body=docs.length?docs.map(c=>{const h=record.histories.find(x=>x.practitioner_local_id===c.practitionerId);return `<div class="record-section"><h3>${esc(c.doctor||'Assigned physician')} · ${esc(c.specialty||'')}</h3>${h?`<small class="muted">Updated ${esc(String(h.updated_at).slice(0,10))}</small>`:''}${emrTextFields(EMR_HISTORY_FIELDS,h?.data||{})}<button class="secondary emr-history-edit" data-id="${esc(c.id)}">${h?'Edit Medical History':'Add Medical History'}</button></div>`}).join(''):'<div class="empty">An assigned consultation is required to record medical history.</div>'}
 if(tab==='consults')body=consults.length?consults.map(c=>{const note=emrNoteFor(record,c);const notes=note?.data||{assessment:c.assessment||''};return `<div class="record-section"><div class="record-row"><span>${esc(c.encounterNo||'')} · ${esc(c.date||'')} · ${esc(c.doctor||'Unassigned')} · ${esc(c.specialty||'')}</span><strong>${esc(c.status||'')}</strong><small>${esc(c.chief||'')}${vitalsHasData(c.vitals)?' · '+esc(vitalsSummary(c.vitals)):''}</small></div>${clinical?`${emrTextFields([...emrAllNoteFields,...OPD_EXTRA],notes)}${note?`<button class="secondary emr-opd-print" data-id="${esc(c.id)}">Print OPD Form</button>`:''}<button class="secondary emr-consult-edit" data-id="${esc(c.id)}">${c.status==='Completed'?'Edit Notes':'Open Consultation'}</button>`:''}</div>`}).join(''):'<div class="empty">No consultation history.</div>';
 if(tab==='requests'&&clinical)body=(record.requests||[]).length?record.requests.map(req=>{const c=consults.find(x=>x.id===req.encounter_local_id);return `<div class="record-section"><strong>${esc(c?.date||'')} · ${esc(req.destination)} request</strong><div>${sortedDiagnosticServices(req.items||[]).map(x=>esc(x.name)).join(', ')}</div><small>${req.destination==='Internal'?'Sent to Cashier and diagnostic worklist':'Outside facility — no ACCU diagnostic charge'}</small>${c?`<div><button class="secondary" onclick="printClinicalRecord(${serviceIdArg(p.id)},'request',${serviceIdArg(c.id)})">Print request</button></div>`:''}</div>`;}).join(''):'<div class="empty">No electronic or outside requests on record.</div>';
 if(tab==='lab')body=emrLabResults(record.labs,clinical)+(clinical&&record.labs.some(o=>o.status==='Released')?`<div class="inline-actions">${record.labs.filter(o=>o.status==='Released'&&!o.externalReportOnly).map(o=>`<button class="secondary" onclick="printClinicalRecord(${serviceIdArg(p.id)},'lab',${serviceIdArg(o.id)})">Print ${esc(o.paperReference||o.date||o.id)} · ${esc((o.tests||[]).join(', '))}</button>`).join('')}</div>`:'');
 if(tab==='radiology')body=emrRadResults(record.rads,rad)+(clinical&&record.rads.some(o=>o.status==='Final')?`<div class="inline-actions">${record.rads.filter(o=>o.status==='Final'&&!o.externalReportOnly).map(o=>`<button class="secondary" onclick="printClinicalRecord(${serviceIdArg(p.id)},'rad',${serviceIdArg(o.id)})">Print ${esc(o.paperReference||o.date||o.id)} · ${esc((o.tests||[]).join(', '))}</button>`).join('')}</div>`:'');
 modal('Patient Record',`<div class="patient-record-head"><div><h3>${esc(p.name)}</h3><p><strong>${esc(p.mrn||'MRN pending')}</strong></p><p>${esc(patientAge(p))} years · ${esc(p.sex||'—')} · DOB ${esc(p.dob||'—')}</p></div>${patientButton}${clinical?`<button class="secondary" onclick="printClinicalRecord(${serviceIdArg(p.id)},'record')">Print Patient Record</button><button class="secondary" onclick="openRxHistory(${serviceIdArg(p.id)})">Prescriptions</button>`:''}${can('addPatient')?`<button class="secondary" id="emrPrintCard">Print Patient Card</button>`:''}</div><div class="subtabs" style="display:flex;flex-wrap:wrap;gap:6px">${nav.map(([key,label])=>`<button class="subtab ${tab===key?'active':''}" data-emr-tab="${key}">${label}</button>`).join('')}</div>${body}`,null,'Close','<button class="secondary" id="emrRefresh">Refresh Record</button>');
 const root=document.getElementById('modalRoot');root.querySelectorAll('[data-emr-tab]').forEach(b=>b.onclick=()=>emrRecordTabs(record,b.dataset.emrTab));root.querySelector('#emrRefresh').onclick=()=>openPatientRecord(p.id,tab);const edit=root.querySelector('#emrEditPatient');if(edit)edit.onclick=()=>openPatientModal(p.id);const print=root.querySelector('#emrPrintCard');if(print)print.onclick=()=>{rememberPatient(p);printPatientCard(p.id);};root.querySelectorAll('.emr-opd-print').forEach(b=>b.onclick=()=>{const c=consults.find(x=>x.id===b.dataset.id),note=c&&emrNoteFor(record,c);if(!c||!note||!emrClinicalRole())return;const w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print the OPD form.');opdPrint(record,c,note,w);});root.querySelectorAll('.emr-consult-edit').forEach(b=>b.onclick=()=>{const c=consults.find(x=>x.id===b.dataset.id);if(c)openPaperConsultCompletion(c)});root.querySelectorAll('.emr-history-edit').forEach(b=>b.onclick=()=>{const c=consults.find(x=>x.id===b.dataset.id);if(c)openEmrHistory(record,c)});
}
function clinicalLetterhead(title){
  const clinic=entityCfg('clinic')||{},name=String(clinic.name||seed.clinic.name).trim()||seed.clinic.name;
  const address=String(clinic.address||'').trim()||'Doña Brigida, Tolosa, Leyte',contact=[String(clinic.servicePhone??'(0945) 168 5131').trim(),String(clinic.serviceEmail??'labdiagnosticcenteraccu@gmail.com').trim()].filter(Boolean).join(' · ');
  const logo=new URL('accu-logo.jpeg',document.baseURI||location.href).href;
  return `<div class="accu-letterhead" style="padding:0;margin:0 0 12px;break-inside:avoid;color:#17212b"><div class="accu-brandrow" style="display:flex;align-items:center;gap:16px;padding:0 0 8px;border-bottom:1.6px solid #183f69"><img src="${esc(logo)}" alt="ACCU logo" style="width:150px;max-height:80px;object-fit:contain;flex:none"><div style="flex:1;min-width:0"><h1 style="font:700 17px/1.2 Arial,sans-serif;margin:0;color:#163b64">${esc(name)}</h1>${address?`<div style="font:11px/1.4 Arial,sans-serif;margin-top:3px;white-space:pre-wrap">${esc(address)}</div>`:''}${contact?`<div style="font:11px/1.4 Arial,sans-serif;overflow-wrap:anywhere">${esc(contact)}</div>`:''}</div></div><div class="accu-form-title" style="font:700 20pt/1.15 Arial,sans-serif;text-align:center;letter-spacing:.025em;text-transform:uppercase;margin:12px 0 10px;color:#142132">${esc(title)}</div></div>`;
}
function clinicalPrintDocument(record,kind,id,w){const p=record.patient,section=(label,html)=>`<section><h2>${esc(label)}</h2>${html}</section>`;let body='',title='Patient Record';if(kind==='lab'){const o=record.labs.find(x=>x.id===id&&x.status==='Released');if(!o)throw new Error('Released laboratory result not found.');if(o.externalReportOnly)throw new Error('Open Result Files to print the original PDF.');title='Released Laboratory Result';body=emrLabResults([o],true,false);}else if(kind==='rad'){const o=record.rads.find(x=>x.id===id&&x.status==='Final');if(!o)throw new Error('Final radiology report not found.');if(o.externalReportOnly)throw new Error('Open Result Files to print the original PDF.');title='Final Radiology Report';body=emrRadResults([o],true,false);}else if(kind==='request'){const req=(record.requests||[]).find(x=>x.encounter_local_id===id),c=record.consultations.find(x=>x.id===id);if(!req||!c)throw new Error('Authorized request not found.');return printPhysicianDiagnosticRequest(record,c,req,w);}else if(kind==='record'){body=section('Medical history',(record.histories||[]).map(h=>emrTextFields(EMR_HISTORY_FIELDS,h.data||{})).join('<hr>')||'<p>Not recorded.</p>')+section('Consultations',record.consultations.map(c=>{const note=emrNoteFor(record,c);return `<article><h3>${esc([c.date,c.doctor,c.specialty,c.encounterNo,c.status].filter(Boolean).join(' · '))}</h3><div>Chief complaint: ${esc(c.chief||'Not recorded')}</div><div>Vitals: ${esc(vitalsSummary(c.vitals))}</div>${note?emrTextFields([...emrAllNoteFields,...OPD_EXTRA],note.data||{}):'<p>No saved clinical note.</p>'}</article>`;}).join('')||'<p>No consultations.</p>')+section('Released laboratory results',emrLabResults(record.labs.filter(x=>x.status==='Released'),true,false))+section('Final radiology reports',emrRadResults(record.rads.filter(x=>x.status==='Final'),true,false));}else throw new Error('Invalid print selection.');w.document.open();w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:A4;margin:14mm}body{font:12px Arial,sans-serif;color:#17212b;line-height:1.45;overflow-wrap:anywhere}h1{font-size:20px;margin:0}h2{font-size:16px;border-bottom:1px solid #718096;padding-bottom:4px}h3{font-size:13px}.record-row{display:grid;gap:4px}table{border-collapse:collapse;width:100%;margin:8px 0}td,th{border:1px solid #b9c1ca;padding:6px;text-align:left}thead{display:table-header-group}tr{break-inside:avoid}.card,article{border-bottom:1px solid #cbd5e1;padding:8px 0;margin:8px 0}.badge{font-weight:bold}.printbar{margin-bottom:12px}@media print{.printbar{display:none}}@media screen{body{max-width:800px;margin:20px auto;padding:16px}}</style></head><body><div class="printbar"><button onclick="window.print()">Print / Save as PDF</button> <button onclick="window.close()">Close</button></div><header>${clinicalLetterhead(title+' · Clinical copy')}<p><b>Patient:</b> ${esc(p.name)} &nbsp; <b>MRN:</b> ${esc(p.mrn||'—')}<br><b>DOB / Sex:</b> ${esc([p.dob,p.sex].filter(Boolean).join(' / '))}<br>Printed: ${esc(new Date().toLocaleString('en-PH',{timeZone:'Asia/Manila'}))}</p></header>${body}<p>Confidential clinical copy from saved records. Not a separately authenticated laboratory report or certificate.</p></body></html>`);w.document.close();w.focus();}
window.printReleasedLabResult=async function(orderId){
  if(activeRole!=='Medical Technologist')return alert('Laboratory access required.');
  const uid=currentStaffUserId(),w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print.');
  w.document.write('<p>Loading released laboratory result…</p>');
  try{const record=await window.ACCUBackend.loadReleasedLabPrint(orderId);if(uid!==currentStaffUserId()||activeRole!=='Medical Technologist'){w.close();return;}clinicalPrintDocument(record,'lab',orderId,w);}
  catch(e){w.close();alert(e.message||'Unable to print laboratory result.');}
};
window.printClinicalRecord=async function(patientId,kind,id=''){if(!emrClinicalRole()||(activeRole==='Physician'&&!physicianPatientIdSet().has(patientId)))return alert('Clinical record access denied.');const uid=currentStaffUserId(),role=activeRole,w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print.');w.document.write('<p>Loading authorized saved clinical record…</p>');try{const record=await window.ACCUBackend.loadPatientEmr(patientId);if(uid!==currentStaffUserId()||role!==activeRole||!emrClinicalRole()||(role==='Physician'&&!physicianPatientIdSet().has(patientId))){w.close();return;}clinicalPrintDocument(record,kind,id,w);}catch(e){w.close();alert(e.message||'Unable to print record.');}};
window.openPatientRecord=async function(id,tab='overview'){
 if(!canView('patients'))return;
 if(activeRole==='Physician'&&!physicianPatientIdSet().has(id))return alert('This patient is not assigned to your physician account.');
 const uid=currentStaffUserId();modal('Patient Record','<div class="empty">Loading patient record…</div>',null,'Close');const gate=document.querySelector('#modalRoot .modal');
 try{const record=await window.ACCUBackend.loadPatientEmr(id);if(uid!==currentStaffUserId()||gate!==document.querySelector('#modalRoot .modal'))return;emrRecordTabs(record,tab);}catch(e){if(gate===document.querySelector('#modalRoot .modal'))modal('Patient Record',`<div class="notice red">${esc(e.message||'Unable to load patient record.')}</div>`,null,'Close')}
};
function openEmrHistory(record,c){if(!emrClinicalRole())return;const old=record.histories.find(h=>h.practitioner_local_id===c.practitionerId);modal('Medical History',`<div class="summary-box"><strong>${esc(record.patient.name)}</strong><div>${esc(c.doctor||'')} · ${esc(c.specialty||'')}</div></div><div class="form-grid" style="margin-top:12px">${emrFields(EMR_HISTORY_FIELDS,old?.data||{},'emrh_')}</div>`,async()=>{const btn=document.getElementById('modalSave');btn.disabled=true;try{await window.ACCUBackend.saveEmrHistory(c.id,Object.fromEntries(EMR_HISTORY_FIELDS.map(([key])=>[key,v('emrh_'+key)])),old?.revision||0);await openPatientRecord(record.patient.id,'history')}catch(e){alert(e.message||'Unable to save history.');btn.disabled=false}},'Save History');}
function renderConsultations(){
  const add=can('createConsult')?`<button class="primary" onclick="openConsultModal()">${activeRole==='Receptionist'?'+ Add Patient':'+ New Consultation'}</button>`:'';
  const scoped=activeRole==='Physician'?physicianScopedConsultations(db.consultations):db.consultations;
  const todayRows=scoped.filter(c=>c.date===today());
  document.getElementById('consultations').innerHTML=`<div class="grid grid-3 kpi-strip">${CONSULT_SPECIALTIES.map(sp=>stat(sp,todayRows.filter(c=>c.specialty===sp).length,'Today')).join('')}</div><div class="section-head"><h2>${activeRole==='Physician'?'My Patient Queue':'Consultation Queue & Encounters'}</h2>${formsButton()}${activeRole==='Receptionist'?'':add}${correctionHistoryButton('Reception')}</div>${activeRole==='Receptionist'?doctorQueueTabs(db.consultations,true,'consult-queues'):consultationsTable(scoped)}${activeRole==='Receptionist'?'<div class="section-head"><h2>Today · Patients per Doctor</h2></div>'+doctorCensusTable():''}`;
}
function consultationsTable(rows){
  const showAssessment=false;const canQueue=can('queueStatus');const canClinical=can('completeConsult');const hasAction=canQueue||canClinical;
  const head=`<th>Queue</th><th>Date</th><th>Patient</th><th>Specialty</th><th>Doctor</th><th>Status</th><th>Vitals</th><th>Chief Complaint</th>${showAssessment?'<th>Assessment</th>':''}${hasAction?'<th>Action</th>':''}`;
  return `<div class="table-wrap"><table class="responsive-table"><thead><tr>${head}</tr></thead><tbody>${rows.map(c=>`<tr><td data-label="Queue"><strong>#${esc(displayQueueNumber(c))}</strong></td><td data-label="Date">${esc(c.date)}</td><td data-label="Patient"><button class="link-button" onclick="openPatientRecord('${c.patientId}')"><strong>${esc(patientName(c.patientId))}</strong></button>${patientMrnLine(c.patientId)}<br><span class="muted">${esc(c.encounterNo||'')}</span></td><td data-label="Specialty"><span class="badge blue">${esc(c.specialty||'—')}</span></td><td data-label="Doctor">${esc(c.doctor||'Unassigned')}</td><td data-label="Status"><span class="badge ${statusBadgeClass(c.status)}">${esc(c.status)}</span></td><td data-label="Vitals"><span class="muted">${esc(vitalsSummary(c.vitals))}</span></td><td data-label="Chief Complaint">${esc(c.chief||'—')}</td>${showAssessment?`<td data-label="Assessment">${esc(c.assessment||'—')}</td>`:''}${hasAction?`<td data-label="Action"><div class="inline-actions">${canQueue&&canCorrectIntake(c)?`<button class="small-btn" onclick="openQueueUpdateModal(${serviceIdArg(c.id)})">Edit / Vitals</button> <button class="small-btn" style="color:#b42318" onclick="openCancelEncounter(${serviceIdArg(c.id)})">Delete / Cancel</button>`:''}${activeRole==='Physician'&&!['Cancelled','No Show'].includes(c.status)?`<button class="small-btn" onclick="openRxHistory(${serviceIdArg(c.patientId)},${serviceIdArg(c.id)})">Rx</button>`:''}${canClinical?`<button class="small-btn primary-mini" onclick="openConsultModal('${c.id}')">${c.status==='Completed'?'Edit':'Open Encounter'}</button>${!['Completed','Cancelled','No Show'].includes(c.status)?` <button class="small-btn" onclick="openDiagnosticRequestFromQueue(${serviceIdArg(c.id)})">Lab / Imaging Request</button>`:''}`:''}</div></td>`:''}</tr>`).join('')||'<tr><td colspan="10" class="empty">No consultation encounters.</td></tr>'}</tbody></table></div>`;
}
function doctorQueueTabs(rows,allowAdd=false,groupId='doctor-queues'){
  if(activeRole==='Receptionist')rows=(rows||[]).filter(c=>c.status!=='Cancelled');
  const doctors=activeDoctors();
  const groups=doctors.map(d=>({id:d.id,name:d.name,specialty:d.specialty||'Physician',rows:(rows||[]).filter(c=>String(c.practitionerId||'')===String(d.id)).sort((a,b)=>Number(displayQueueNumber(a))-Number(displayQueueNumber(b)))}));
  const unassigned=(rows||[]).filter(c=>!c.practitionerId||!doctors.some(d=>String(d.id)===String(c.practitionerId)));
  if(unassigned.length)groups.push({id:'unassigned',name:'Unassigned',specialty:'Needs doctor assignment',rows:unassigned});
  if(!groups.length)return '<div class="empty">No physicians configured yet. Add physicians under Administration → Physician Directory.</div>';
  const first=(groups.find(g=>g.id!=='unassigned')||groups[0]).id;
  const safeGroup=String(groupId).replace(/[^a-zA-Z0-9_-]/g,'');
  const tabs=groups.map((g,i)=>`<button class="doctor-tab ${g.id===first?'active':''}" data-doctor-tab="${safeGroup}" data-target="${safeGroup}-${esc(g.id)}" onclick="switchDoctorQueueTab('${safeGroup}','${esc(g.id)}')"><span>${esc(g.specialty)}</span><strong>${esc(g.name)}</strong><em>${g.rows.length}</em></button>`).join('');
  const panels=groups.map(g=>`<section class="doctor-tab-panel ${g.id===first?'active':''}" data-doctor-panel="${safeGroup}" data-doctor-id="${esc(g.id)}"><div class="doctor-queue-head"><div><h3>${esc(g.name)}</h3><span>${esc(g.specialty)} · ${g.rows.length} patient${g.rows.length===1?'':'s'}</span></div>${allowAdd&&g.id!=='unassigned'?`<button class="primary" onclick="openConsultModal('', '${g.id}')">+ Add Patient</button>`:''}</div>${consultationsTable(g.rows)}</section>`).join('');
  return `<div class="doctor-queue-tabs-wrap"><div class="doctor-tabs" role="tablist">${tabs}</div><div class="doctor-tab-panels">${panels}</div></div>`;
}
window.switchDoctorQueueTab=function(groupId,doctorId){
  document.querySelectorAll(`[data-doctor-tab="${groupId}"]`).forEach(b=>b.classList.toggle('active',b.dataset.target===`${groupId}-${doctorId}`));
  document.querySelectorAll(`[data-doctor-panel="${groupId}"]`).forEach(p=>p.classList.toggle('active',String(p.dataset.doctorId)===String(doctorId)));
};
function doctorQueueSections(rows,allowAdd=false){return doctorQueueTabs(rows,allowAdd,'legacy-doctor-queues')}

function doctorOptionsHtml(specialty,selected=''){const docs=activeDoctors(specialty);return `<option value="">Unassigned / next available</option>${docs.map(d=>`<option value="${esc(d.id)}" ${selected===d.id?'selected':''}>${esc(d.name)}</option>`).join('')}`}
function emptyVitals(){return {bpSystolic:'',bpDiastolic:'',heartRate:'',respRate:'',temperature:'',spo2:'',heightCm:'',weightKg:'',bmi:'',painScore:'',notes:''}}
function normalizedVitals(v){return v&&typeof v==='object'?{...emptyVitals(),...v}:emptyVitals()}
function calculateBmi(weightKg,heightCm){const w=Number(weightKg),h=Number(heightCm)/100;return w>0&&h>0?(w/(h*h)).toFixed(1):''}
function vitalsHasData(v){const x=normalizedVitals(v);return ['bpSystolic','bpDiastolic','heartRate','respRate','temperature','spo2','heightCm','weightKg','painScore'].some(k=>String(x[k]||'').trim()!=='')}
function vitalsSummary(v){const x=normalizedVitals(v),parts=[];if(x.bpSystolic||x.bpDiastolic)parts.push(`BP ${x.bpSystolic||'—'}/${x.bpDiastolic||'—'}`);if(x.heartRate)parts.push(`HR ${x.heartRate}`);if(x.respRate)parts.push(`RR ${x.respRate}`);if(x.temperature)parts.push(`T ${x.temperature}°C`);if(x.spo2)parts.push(`SpO₂ ${x.spo2}%`);if(x.weightKg)parts.push(`${x.weightKg} kg`);if(x.heightCm)parts.push(`${x.heightCm} cm`);if(x.bmi)parts.push(`BMI ${x.bmi}`);if(x.painScore!=='')parts.push(`Pain ${x.painScore}/10`);return parts.join(' · ')||'Not recorded'}
function vitalsFields(v={},prefix='v'){const x=normalizedVitals(v);return `${field('BP systolic',prefix+'Bps','number',x.bpSystolic)}${field('BP diastolic',prefix+'Bpd','number',x.bpDiastolic)}${field('Heart rate',''+prefix+'Hr','number',x.heartRate)}${field('Respiratory rate',prefix+'Rr','number',x.respRate)}${field('Temperature (°C)',prefix+'Temp','number',x.temperature)}${field('SpO₂ (%)',prefix+'Spo2','number',x.spo2)}${field('Height (cm)',prefix+'Height','number',x.heightCm)}${field('Weight (kg)',prefix+'Weight','number',x.weightKg)}${field('Pain score (0–10)',prefix+'Pain','number',x.painScore)}<div class="field full"><label>Vitals note (optional)</label><input id="${prefix}Notes" value="${esc(x.notes||'')}" placeholder="e.g. taken seated, repeat BP"></div>`}
function readVitals(prefix='v'){const weightKg=v(prefix+'Weight'),heightCm=v(prefix+'Height');return {bpSystolic:v(prefix+'Bps'),bpDiastolic:v(prefix+'Bpd'),heartRate:v(prefix+'Hr'),respRate:v(prefix+'Rr'),temperature:v(prefix+'Temp'),spo2:v(prefix+'Spo2'),heightCm,weightKg,bmi:calculateBmi(weightKg,heightCm),painScore:v(prefix+'Pain'),notes:v(prefix+'Notes')}}
window.refreshConsultDoctorOptions=function(){const specialty=v('cSpecialty'),sel=document.getElementById('cPractitioner');if(sel)sel.innerHTML=doctorOptionsHtml(specialty,'')};
window.openConsultModal=function(id='',preselectedPractitionerId=''){
  if(id&&!guard('completeConsult'))return;if(!id&&!guard('createConsult'))return;
  const existing=id?db.consultations.find(c=>c.id===id):null;
  if(id&&!existing)return;
  if(activeRole==='Physician'&&(!existing||!physicianScopedConsultations().some(c=>c.id===id)))return alert('This encounter is not assigned to your account.');
  if(existing&&activeRole!=='Receptionist')return openPaperConsultCompletion(existing);
  if(!db.patients.length)return alert('Register a patient before creating a consultation encounter.');
  const preselected=db.practitioners.find(p=>String(p.id)===String(preselectedPractitionerId)),specialty=preselected?.specialty||'Internal Medicine',selectedPractitionerId=preselectedPractitionerId||'';
  modal('Add Patient to Doctor Queue',`<div class="form-grid">${patientSelect('cPatient')}<div class="field"><label>Specialty</label><select id="cSpecialty" onchange="refreshConsultDoctorOptions()">${CONSULT_SPECIALTIES.map(x=>`<option ${specialty===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Doctor</label><select id="cPractitioner">${doctorOptionsHtml(specialty,selectedPractitionerId)}</select></div>${field('Date','cDate','date',today())}${field('Chief complaint','cChief')}${vitalsFields({},'cV')}</div>`,async()=>{
    const sp=v('cSpecialty'),practitionerId=v('cPractitioner');if(!practitionerId||!v('cPatient'))return alert('Please select both the patient and the doctor.');
    const vitals=readVitals('cV');const record={id:'C-'+newUuid(),uuid:newUuid(),patientId:v('cPatient'),specialty:sp,practitionerId,doctor:doctorNameById(practitionerId),date:v('cDate')||today(),chief:v('cChief'),vitals,assessment:'',diagnosisCode:'',diagnosisCodeSystem:'',disposition:'',fee:0,pfAmount:0,status:vitalsHasData(vitals)?'Vitals Done':'For Vitals'};
    record.queueNo=nextDoctorQueueNo(practitionerId,record.date);const btn=document.getElementById('modalSave'),uid=currentStaffUserId();btn.disabled=true;try{const saved=await window.ACCUBackend.createEncounterIdentity(record);if(uid!==currentStaffUserId())return;db.consultations.unshift(saved);renderAll();if(btn.isConnected)closeModal();}catch(e){alert(e.message||'Unable to create encounter.');}finally{btn.disabled=false;}
  },'Add to Doctor Queue');
};
// Electronic diagnostic request: one destination per completed encounter.
window.openDiagnosticRequestFromQueue=function(id){if(!emrClinicalRole())return;const c=db.consultations.find(x=>x.id===id);if(!c||['Completed','Cancelled','No Show'].includes(c.status))return alert('Open an active assigned encounter to request tests.');return openPaperConsultCompletion(c,true);};
// Packages remain separate catalog records. Underlying service IDs and revisions are sent
// to the server; package price and allocated diagnostic snapshots are always server-authoritative.
let diagnosticPackages=[];
function diagnosticPackageMemberInfo(pkg,services){
  const map=new Map(services.map(s=>[String(s.id),s])),ids=pkg.service_ids||[],members=ids.map(id=>map.get(String(id)));
  if(members.length<2||members.some(x=>!x||!['Laboratory','Diagnostic','Radiology'].includes(x.type)||x.price===null||x.price===undefined||x.price===''||!Number.isFinite(Number(x.price))||Number(x.price)<0))return null;
  const regular=members.reduce((n,s)=>n+Math.round(Number(s.price)*100),0)/100;
  const price=pkg.pricing_mode==='Fixed'?Number(pkg.fixed_price):regular;
  if(!Number.isFinite(price)||price<0)return null;
  return {members:sortedDiagnosticServices(members),regular,price};
}
function packageChoices(services,packages,department=''){
  return [...packages].filter(p=>p.active).map(p=>({pkg:p,info:diagnosticPackageMemberInfo(p,services)})).filter(x=>x.info&&(!department||x.info.members.every(s=>department==='Radiology'?s.type==='Radiology':s.type!=='Radiology'))).sort((a,b)=>diagnosticCollator.compare(a.pkg.name,b.pkg.name));
}
function packageChecklist(services,packages,department=''){
  const choices=packageChoices(services,packages,department);
  return choices.length?`<div class="card" style="margin:8px 0;box-shadow:none"><h3>Diagnostic packages / combos</h3><input id="packageSearch" type="search" placeholder="Search packages or included tests" oninput="filterPackageChoices(this.value)"><div id="packageChecklist" style="max-height:240px;overflow:auto">${choices.map(({pkg,info})=>`<label data-package-label data-search="${esc([pkg.name,...info.members.map(s=>s.name)].join(' '))}" style="display:flex;gap:9px;align-items:flex-start;margin:10px 0"><input class="diagnosticPackageChoice" type="checkbox" value="${esc(pkg.id)}" style="width:auto;min-height:0;margin-top:4px"><span><strong>${esc(pkg.name)} · ${money(info.price)}</strong><br><small>${info.members.map(s=>esc(s.name)).join(', ')}${pkg.pricing_mode==='Fixed'?' · Fixed package price':''}</small></span></label>`).join('')}</div></div>`:'<p class="muted">No available packages for these services. Admin can configure packages in Services Offered.</p>';
}
window.filterPackageChoices=function(q){const needle=String(q||'').trim().toLowerCase();document.querySelectorAll('[data-package-label]').forEach(e=>{e.style.display=e.dataset.search.toLowerCase().includes(needle)?'flex':'none';});};
function selectedDiagnosticSelection(root,services,packages){
  const chosenIndividual=new Set([...root.querySelectorAll('.paperTest:checked')].map(x=>x.value));
  const chosenPackage=new Set([...root.querySelectorAll('.diagnosticPackageChoice:checked')].map(x=>x.value));
  const individual=sortedDiagnosticServices(services.filter(s=>chosenIndividual.has(String(s.id))));
  const packageRows=packageChoices(services,packages).filter(x=>chosenPackage.has(String(x.pkg.id)));
  const selection=individual.map(s=>({id:s.id,revision:Number(s.catalogRevision||0)})),items=[...individual],dupes=[];
  const seen=new Set(individual.map(s=>String(s.id)));
  let cents=individual.reduce((n,s)=>n+Math.round(Number(s.price||0)*100),0);
  for(const {pkg,info} of packageRows){
    selection.push({packageId:pkg.id,revision:Number(pkg.revision),members:info.members.map(s=>({id:s.id,revision:Number(s.catalogRevision||0)}))});cents+=Math.round(info.price*100);
    for(const s of info.members){if(seen.has(String(s.id)))dupes.push(s.name);seen.add(String(s.id));items.push(s);}
  }
  const invalid=chosenPackage.size!==packageRows.length||chosenIndividual.size!==individual.length;
  return {selection,items,dupes:[...new Set(dupes)],amount:cents/100,packageRows,invalid};
}
function validateDiagnosticSelection(picked){
  if(picked.invalid)throw new Error('Package or service is no longer available. Reopen the form.');
  if(picked.dupes.length)throw new Error('Duplicate included tests: '+picked.dupes.join(', ')+'. Untick overlapping services/packages.');
  if(picked.items.length>100)throw new Error('Select up to 100 actual tests.');
}
function packageNames(items=[]){return [...new Set(items.map(x=>x.packageName).filter(Boolean))].sort(diagnosticCollator.compare);}
function packageLabel(items=[]){const names=packageNames(items);return names.length?' · Package: '+names.join(', '):'';}
function posPackageGroups(items=[]){
  const groups=new Map();
  for(const item of items){if(!item.packageId)continue;const group=groups.get(item.packageId)||{name:item.packageName,items:[]};group.items.push(item);groups.set(item.packageId,group);}
  return groups;
}
function posValidatePackageCharges(items,sourceEncounterId){
  const groups=posPackageGroups(items);
  if(!groups.size)return;
  if(!sourceEncounterId)throw new Error('Use Load Charges for the original diagnostic package request.');
  for(const group of groups.values()){
    const actual=posSubtotalCents(group.items);
    // Older rows may lack packageTotal. Server still verifies all snapshot fields.
    const saved=group.items.filter(i=>i.packageTotal!==undefined&&i.packageTotal!==null);
    if(saved.some(i=>posCents(i.packageTotal,'Saved package price')!==actual))throw new Error('Saved package charges do not match the package total. Refresh Charges and load the original request; do not enter a new request.');
  }
}
function packageChargeSummary(items=[]){
  const groups=posPackageGroups(items);
  return groups.size?`<div class="summary-box" style="margin:8px 0"><strong>Package totals (included in line items)</strong>${[...groups.values()].map(g=>{let amount='Check saved charge';try{amount=money(posPeso(posSubtotalCents(g.items.map(i=>({...i,qty:i.qty??1})))));}catch{}return `<div class="summary-row"><span>${esc(g.name)}</span><strong>${esc(amount)}</strong></div>`;}).join('')}</div>`:'';
}

async function reloadPackageCatalog(){const uid=currentStaffUserId(),role=activeRole;const [services,packages]=await Promise.all([window.ACCUBackend.loadServiceCatalog(),window.ACCUBackend.loadDiagnosticPackages()]);if(uid!==currentStaffUserId()||role!==activeRole)throw new Error('Session changed. Reopen the catalog.');db.services=services;diagnosticPackages=packages;return packages;}
window.openPackageManager=async function(){
  if(activeRole!=='Administrator')return;
  modal('Diagnostic Packages / Combos','<div class="empty">Loading catalog…</div>',null,'Close');
  const uid=currentStaffUserId(),gate=document.querySelector('#modalRoot .modal');
  try{await reloadPackageCatalog();if(uid!==currentStaffUserId()||gate!==document.querySelector('#modalRoot .modal'))return;renderPackageManager();}
  catch(e){if(gate===document.querySelector('#modalRoot .modal'))modal('Diagnostic Packages',esc(e.message||'Unable to load packages; check migration 21.'),null,'Close');}
};
function renderPackageManager(){
  const rows=[...diagnosticPackages].sort((a,b)=>diagnosticCollator.compare(a.name,b.name)).map(p=>{
    const info=diagnosticPackageMemberInfo(p,activeServices());
    return `<div class="card" style="margin:8px 0;box-shadow:none"><div class="section-head"><div><strong>${esc(p.name)}</strong> <span class="badge ${p.active?'green':'amber'}">${p.active?'Active':'Inactive'}</span><br><small>${info?info.members.map(s=>esc(s.name)).join(', '):'Unavailable or archived member — edit before offering again'}</small></div><strong>${info?money(info.price):'—'}</strong></div><small>${p.pricing_mode==='Fixed'?'Fixed package price':'Sum of current member prices'}</small><div class="inline-actions"><button class="secondary" onclick="openPackageEditor(${serviceIdArg(p.id)})">${p.active?'Edit':'Edit / Reactivate'}</button>${p.active?`<button class="small-btn" onclick="deactivateDiagnosticPackage(${serviceIdArg(p.id)})">Deactivate</button>`:''}</div></div>`;
  }).join('');
  modal('Diagnostic Packages / Combos',`<div class="inline-actions"><button class="primary" onclick="openPackageEditor()">+ Create Package</button><button class="secondary" onclick="openPackageManager()">Refresh</button></div>${rows||'<div class="empty">No packages yet. Create your first package using existing services.</div>'}`,null,'Close');
}
window.openPackageEditor=function(id=''){
  if(activeRole!=='Administrator')return;
  const existing=id?diagnosticPackages.find(p=>p.id===id):null;
  if(id&&!existing)return alert('Refresh package catalog first.');
  const services=sortedDiagnosticServices(activeServices().filter(s=>['Laboratory','Diagnostic','Radiology'].includes(s.type)));
  const included=new Set(existing?.service_ids||[]);
  modal(existing?'Edit Diagnostic Package':'Create Diagnostic Package',`<div class="form-grid">${field('Package name','pkgName','text',existing?.name||'')}<div class="field"><label>Pricing</label><select id="pkgMode"><option value="Sum" ${existing?.pricing_mode==='Sum'?'selected':''}>Sum of current prices</option><option value="Fixed" ${existing?.pricing_mode==='Fixed'?'selected':''}>Fixed package price</option></select></div><div class="field"><label>Fixed selling price (PHP)</label><input id="pkgPrice" type="number" min="0" step="0.01" value="${esc(existing?.fixed_price??'')}"></div><div class="field full"><label>Included tests / studies</label><input id="pkgMemberSearch" type="search" placeholder="Search A–Z services"><div id="pkgMembers" style="max-height:320px;overflow:auto">${services.map(s=>`<label data-member-label data-search="${esc([s.name,s.type].join(' '))}" style="display:flex;gap:8px;align-items:center;margin:6px 0"><input class="pkgMember" type="checkbox" value="${esc(s.id)}" ${included.has(String(s.id))?'checked':''} style="width:auto;min-height:0"><span>${esc(s.name)} · ${esc(s.type)} · ${money(s.price)}</span></label>`).join('')}</div></div><div class="field full" id="pkgPreview"></div></div><small>Archived members are unavailable. Saving an inactive package reactivates it. Historical orders retain their saved prices.</small>`,async()=>{
    const root=document.getElementById('modalRoot'),btn=document.getElementById('modalSave'),members=services.filter(s=>[...root.querySelectorAll('.pkgMember:checked')].some(x=>x.value===String(s.id))),name=v('pkgName').trim(),mode=v('pkgMode'),raw=v('pkgPrice'),price=mode==='Fixed'?Number(raw):null;
    if(!name||name.length>200||members.length<2||members.length>100)return alert('Enter a name and 2–100 services.');
    if(mode==='Fixed'&&(!raw||!Number.isFinite(price)||price<0||price>999999999||Math.abs(price*100-Math.round(price*100))>0.00001))return alert('Enter a valid fixed price (up to 2 decimal places).');
    btn.disabled=true;try{const saved=await window.ACCUBackend.saveDiagnosticPackage(existing,{name,mode,price,members:members.map(s=>({id:s.id,revision:Number(s.catalogRevision||0)})),active:true});diagnosticPackages=diagnosticPackages.filter(x=>x.id!==saved.id).concat(saved);renderPackageManager();}catch(e){alert(e.message||'Unable to save package.');if(btn.isConnected)btn.disabled=false;}
  },existing?'Save / Activate':'Create Package');
  const root=document.getElementById('modalRoot');
  const update=()=>{const ids=new Set([...root.querySelectorAll('.pkgMember:checked')].map(x=>x.value)),sum=services.filter(s=>ids.has(String(s.id))).reduce((n,s)=>n+Math.round(Number(s.price||0)*100),0)/100,fixed=v('pkgMode')==='Fixed';root.querySelector('#pkgPrice').disabled=!fixed;const final=fixed?Number(v('pkgPrice')||0):sum;root.querySelector('#pkgPreview').textContent=`${ids.size} services · Regular ${money(sum)} · Package ${money(final)}`;};
  root.querySelector('.modal')?.addEventListener('change',update);root.querySelector('#pkgPrice').addEventListener('input',update);root.querySelector('#pkgMemberSearch').addEventListener('input',e=>{const q=e.target.value.toLowerCase();root.querySelectorAll('[data-member-label]').forEach(x=>x.style.display=x.dataset.search.toLowerCase().includes(q)?'flex':'none');});update();
};
window.deactivateDiagnosticPackage=async function(id){
  if(activeRole!=='Administrator')return;
  const row=diagnosticPackages.find(x=>x.id===id&&x.active);if(!row||!confirm('Deactivate '+row.name+' for new requests? Saved requests and bills remain unchanged.'))return;
  try{const saved=await window.ACCUBackend.saveDiagnosticPackage(row,{name:row.name,mode:row.pricing_mode,price:row.fixed_price,members:[],active:false});diagnosticPackages=diagnosticPackages.filter(x=>x.id!==id).concat(saved);renderPackageManager();}catch(e){alert(e.message||'Unable to deactivate package.');}
};
window.openWalkInPackage=async function(requestedDepartment='',selectedPackageId='',selectedPatientId=''){
  const role=activeRole,uid=currentStaffUserId();
  if(!['Administrator','Cashier','Receptionist','Medical Technologist','Radiologic Technologist'].includes(role))return;
  if(selectedPackageId&&(!['Administrator','Cashier'].includes(role)||activeView!=='pos'||currentSaleEntity()!=='clinic'||cart.length||saleDraft.sourceEncounterId))return alert('Finish or clear the current transaction first.');
  if(!db.patients.length)return alert('Register the patient before encoding a diagnostic request.');
  modal('Walk-in Diagnostics Only','<div class="empty">Loading active services…</div>',null,'Close');const gate=document.querySelector('#modalRoot .modal');
  try{await reloadPackageCatalog();if(uid!==currentStaffUserId()||role!==activeRole||gate!==document.querySelector('#modalRoot .modal'))return;
    const department=role==='Medical Technologist'?'Laboratory':role==='Radiologic Technologist'?'Radiology':['Laboratory','Radiology'].includes(requestedDepartment)?requestedDepartment:'',services=activeServices().filter(s=>['Laboratory','Diagnostic','Radiology'].includes(s.type)&&(!department||(department==='Radiology'?s.type==='Radiology':s.type!=='Radiology'))),packages=packageChoices(services,diagnosticPackages,department).map(x=>x.pkg);
    if(!services.length){modal('Walk-in Diagnostics Only','No active services in this department. Ask Admin to configure the service catalog.',null,'Close');return;}
    if(selectedPackageId&&!packages.some(p=>String(p.id)===String(selectedPackageId))){
      if(activeView==='pos')window.refreshCashierPackages?.(true);
      modal('Package unavailable','This package is no longer active or has an unavailable test. Refresh Packages and select another package.',null,'Close');return;
    }

    modal('Walk-in Diagnostics Only',`<div class="notice blue">No consultation required for this separate authorized written request. Do not re-encode an existing electronic or paid request. One pending charge goes to Cashier and each relevant department is notified.</div><div class="form-grid">${patientSelect('pkgPatient',selectedPatientId)}${field('Request date','pkgDate','date',today())}${field('Requesting clinician (as written)','pkgDoctor')}${field('Unique paper request reference','pkgReference')}<div class="field full"><small>If the original has no reference, assign a unique clinic reference and write it on the original before encoding.</small><label>Indication / instructions copied from the request (optional)</label><textarea id="pkgIndication" maxlength="4000"></textarea></div></div>${diagnosticChecklist(services)}${packages.length?packageChecklist(services,packages,department):''}<div id="pkgRequestSummary" class="summary-box" style="margin-top:10px"></div><label style="display:flex;gap:8px;margin-top:12px"><input type="checkbox" id="pkgPaperConfirmed" style="width:auto;min-height:0"> I checked the original authorized request and confirmed it has not already been encoded.</label>`,async()=>{
      const root=document.getElementById('modalRoot'),btn=document.getElementById('modalSave'),picked=selectedDiagnosticSelection(root,services,packages);
      try{validateDiagnosticSelection(picked);if(!picked.items.length||!v('pkgPatient')||!v('pkgDate')||!v('pkgDoctor').trim()||!v('pkgReference').trim()||!root.querySelector('#pkgPaperConfirmed').checked)throw new Error('Choose tests or a package, patient, date, clinician and unique reference; confirm the authorized request.');}
      catch(e){return alert(e.message);}
      if(btn.disabled)return;btn.disabled=true;try{const result=await window.ACCUBackend.createPackageHandoff(v('pkgPatient'),picked.selection,v('pkgDoctor').trim(),v('pkgReference').trim(),v('pkgDate'),v('pkgIndication'),root.querySelector('#pkgPaperConfirmed').checked);if(uid!==currentStaffUserId()||role!==activeRole)return;
      for(const [order,rows] of [[result.newLabOrder,db.labOrders],[result.newRadiologyOrder,db.radiologyOrders]])if(order&&(role==='Administrator'||(rows===db.labOrders&&canView('laboratory'))||(rows===db.radiologyOrders&&canView('radiology')))&&!rows.some(o=>o.id===order.id))rows.unshift(order);
      if(['Administrator','Cashier','Receptionist'].includes(role))await refreshCashierQueue();if(uid!==currentStaffUserId()||role!==activeRole)return;renderAll();if(btn.isConnected)closeModal();if(['Cashier','Administrator'].includes(role)&&activeView==='pos'&&currentSaleEntity()==='clinic'){
        const exists=(db.cashierQueue||[]).some(q=>String(q.encounterId||q.encounter_local_id)===String(result.handoffId)&&q.status==='Pending');
        if(exists)loadConsultationCharges(result.handoffId);
        else alert('Request saved ('+result.handoffId+'). Refresh Charges and load the pending charge. Do not encode it again.');
      }else alert('Diagnostic request saved. Cashier has one pending charge; department worklists have been updated.');}
      catch(e){alert(e.message||'Unable to encode request. Refresh pending worklists before retrying.');}finally{if(btn.isConnected)btn.disabled=false;}
    },['Cashier','Administrator'].includes(role)&&activeView==='pos'?'Save & Load Charges':'Send Request to Cashier');
    const root=document.getElementById('modalRoot');
    if(selectedPackageId){
      const checked=[...root.querySelectorAll('.diagnosticPackageChoice')].find(x=>String(x.value)===String(selectedPackageId));if(checked)checked.checked=true;
      root.querySelector('#packageChecklist')?.scrollIntoView?.({block:'nearest'});
    }
    const update=()=>{const picked=selectedDiagnosticSelection(root,services,packages);root.querySelector('#pkgRequestSummary').textContent=picked.dupes.length?'Duplicate tests: '+picked.dupes.join(', '):`${picked.items.length} tests · ${money(picked.amount)} total`;};root.querySelector('.modal')?.addEventListener('change',update);update();
  }catch(e){if(gate===document.querySelector('#modalRoot .modal'))modal('Walk-in Diagnostics Only',esc(e.message||'Unable to refresh diagnostic catalog. Check migration 23.'),null,'Close');}
};
function physicianRequestFields(services,packages=[]){
 return `<details id="physRequestSection" open style="margin:14px 0"><summary><strong>Laboratory / Radiology Request (optional)</strong></summary><div class="notice blue">Tick requested tests. Internal requests are sent on Complete Consultation; no need to re-encode them. Outside requests are saved for printing only.</div><div class="form-grid"><div class="field"><label>Destination</label><select id="physRequestDestination"><option value="Internal">Within ACCU</option><option value="External">Outside facility</option></select></div><div class="field" id="physExternalField" hidden><label>Outside facility (optional)</label><input id="physExternalFacility" maxlength="200"><label style="margin-top:8px">Other outside tests (one per line)</label><textarea id="physExternalTests" maxlength="4000" placeholder="Tests not offered in ACCU"></textarea></div><div class="field full"><label>Requested services</label>${packageChecklist(services,packages)}${diagnosticChecklist(services)}</div><div class="field full"><label>Clinical indication / instructions (optional)</label><textarea id="physRequestIndication" maxlength="4000"></textarea></div></div><div id="physRequestTotal" class="summary-box" style="margin-top:8px">No tests selected</div><small>For a paper request not encoded here, leave the checklist blank. Do not encode the same internal request twice.</small></details>`;
}
function selectedPhysicianServices(root,services){const ids=new Set([...root.querySelectorAll('.paperTest:checked')].map(x=>x.value));return sortedDiagnosticServices(services.filter(s=>ids.has(s.id)));}
function bindPhysicianRequest(root,services,packages=[]){const destination=root.querySelector('#physRequestDestination');if(!destination)return;function update(){const picked=selectedDiagnosticSelection(root,services,packages),external=destination.value==='External';root.querySelector('#physExternalField').hidden=!external;root.querySelector('#physExternalField').style.display=external?'':'none';const custom=external?root.querySelector('#physExternalTests').value.split(/\r?\n/).filter(x=>x.trim()).length:0;root.querySelector('#physRequestTotal').textContent=picked.dupes.length?'Duplicate tests: '+picked.dupes.join(', '):(picked.items.length+custom)?`${picked.items.length+custom} selected · ${external?'Outside facility — no ACCU diagnostic charge':money(picked.amount)+' diagnostic charges (PF separate)'}`:'No tests selected';}destination.addEventListener('change',update);root.querySelector('#physExternalTests')?.addEventListener('input',update);root.querySelector('.modal')?.addEventListener('change',e=>{if(e.target.matches('.paperTest,.diagnosticPackageChoice'))update()});update();}
function printPhysicianDiagnosticRequest(record,c,req,w){
 if(!req||!w||!emrClinicalRole())return;
 const p=record.patient,ext=req.destination==='External',items=sortedDiagnosticServices(req.items||[]),groups=[['Laboratory',items.filter(x=>x.kind==='Laboratory')],['Radiology',items.filter(x=>x.kind==='Radiology')],['Other requested tests',items.filter(x=>x.kind==='External')]];
 const body='<div class="pf-grid">'+formField('Patient:',p.name,true)+formField('MRN:',p.mrn)+formField('Encounter:',c.encounterNo||c.id)+formField('DOB / Sex:',[p.dob,p.sex].filter(Boolean).join(' / '))+formField('Request date:',c.date)+formField('Request ID:',req.request_id,true)+formField('Destination:',ext?(req.external_facility||'Outside facility — to be arranged'):'ACCU',true)+'</div>'+(packageNames(items).length?'<div class="pf-block"><b>Packages:</b> '+esc(packageNames(items).join(', '))+'</div>':'')+groups.filter(x=>x[1].length).map(([label,rows])=>'<h3 class="pf-title">'+esc(label)+'</h3><div class="pf-cols">'+rows.map(x=>formCheck(x.name,true)).join('')+'</div>').join('')+'<div class="pf-block"><b>Clinical indication / instructions:</b><br>'+esc(req.indication||'Not specified')+'</div>'+formSignature('Requesting physician',c.doctor||'')+'<div class="pf-ref">'+(ext?'External request · No ACCU order or charge':'Internal copy · Electronically submitted')+'</div>';
 clinicalFormWindow(w,'Diagnostic Request — '+(ext?'Outside Facility':'Internal Copy'),body,'A4',true,ext?'Review and sign before issue.':'Already submitted; do not re-encode this order or charge.');
}
window.checkDiagnosticPayment=async function(id){if(!['Administrator','Medical Technologist','Radiologic Technologist','Radiologist'].includes(activeRole))return;const uid=currentStaffUserId();try{const status=await window.ACCUBackend.diagnosticPaymentStatus(id);if(uid===currentStaffUserId())alert('Payment status: '+status+(status==='Pending'?' — coordinate with Cashier before proceeding according to clinic policy.':''));}catch(e){alert(e.message||'Unable to check payment.');}};
function electronicPaymentButton(o){return o.requestSource==='Electronic'?`<br><span class="badge blue">${o.walkInDiagnostic?'Walk-in · linked billing':'Electronic request'}</span>${packageNames(o.serviceSnapshots||[]).length?`<br><small>${esc(packageLabel(o.serviceSnapshots||[]).replace(/^ · /,''))}</small>`:''} ${['Administrator','Medical Technologist','Radiologic Technologist','Radiologist'].includes(activeRole)?`<button class="small-btn" onclick="checkDiagnosticPayment(${serviceIdArg(o.id)})">Check payment</button>`:''}`:'';}
async function openPaperConsultCompletion(c,jumpToRequest=false){
 if(!emrClinicalRole())return;
 if(activeRole==='Physician'&&!physicianScopedConsultations().some(x=>x.id===c.id))return alert('This encounter is not assigned to your account.');
 const uid=currentStaffUserId();modal('Consultation','<div class="empty">Loading consultation…</div>',null,'Close');const gate=document.querySelector('#modalRoot .modal');
 try{
  const rec=await window.ACCUBackend.loadPatientEmr(c.patientId);if(gate!==document.querySelector('#modalRoot .modal')||uid!==currentStaffUserId())return;
  c=rec.consultations.find(x=>x.id===c.id);if(!c)throw new Error('Assigned encounter not found.');
  const old=emrNoteFor(rec,c),values=old?.data||{assessment:c.assessment||''},completed=c.status==='Completed',closed=['Cancelled','No Show'].includes(c.status),disposition=c.disposition||'For Payment';
  const special=EMR_SPECIALTY_FIELDS[c.specialty]||[];
  let requestServices=[],savedRequest=null;
  if(completed){savedRequest=await window.ACCUBackend.loadPhysicianDiagnosticRequest(c.id);}
  else if(!closed){await reloadPackageCatalog();requestServices=activeServices().filter(s=>['Laboratory','Diagnostic','Radiology'].includes(s.type));}const requestPackages=[...diagnosticPackages];
  if(gate!==document.querySelector('#modalRoot .modal')||uid!==currentStaffUserId())return;
  const requestFields=completed?(savedRequest?`<div class="summary-box"><strong>Saved ${esc(savedRequest.destination)} diagnostic request</strong><div>${(savedRequest.items||[]).map(x=>esc(x.name)).join(', ')}</div><small>${savedRequest.destination==='Internal'?'Already sent to ACCU. Do not re-encode.':'External request only; no ACCU diagnostic charge.'}</small></div>`:''):closed?'':physicianRequestFields(requestServices,requestPackages);
  const completeFields=completed||closed?'':`<div class="form-grid"><div class="field"><label>Professional fee (PF)</label><input id="cPfAmount" type="number" min="0" step="0.01" value="${esc(c.pfAmount??c.fee??0)}"></div><div class="field"><label>After consultation</label><select id="cDisposition">${['For Payment','For Laboratory then Payment','For Radiology','For Pharmacy','Follow-up','Done / Home'].map(x=>`<option ${disposition===x?'selected':''}>${x}</option>`).join('')}</select></div></div><small>Internal selected requests will be sent with the consultation. Leave the checklist blank for the original paper workflow.</small>`;
  modal('Consultation · Patient #'+esc(displayQueueNumber(c)),`<div class="summary-box"><strong>${esc(rec.patient.name)}</strong><div>${esc(rec.patient.mrn||'')} · ${esc(c.encounterNo||'')}</div><div>${esc(c.doctor||'')} · ${esc(c.specialty||'')} · ${esc(c.date||'')}</div><div>Chief complaint: ${esc(c.chief||'—')}</div><div>${esc(vitalsSummary(c.vitals))}</div></div><div class="form-grid" style="margin-top:12px">${emrFields(EMR_NOTE_FIELDS.filter(([k])=>k==='hpi'),values,'emrn_')}</div>${opdFields(values)}<div class="form-grid">${emrFields(EMR_NOTE_FIELDS.filter(([k])=>!['hpi','physicalExam'].includes(k)),values,'emrn_')}</div>${special.length?`<details ${c.specialty==='OB-GYNE'?'open':''} style="margin:12px 0"><summary><strong>${esc(c.specialty)} history and focused examination (optional)</strong></summary>${c.specialty==='OB-GYNE'?'<p class="muted">Document only applicable, actually obtained findings. Intimate examinations require indication and consent; note when deferred or not performed. No findings are prefilled.</p>':''}<div class="form-grid" style="margin-top:10px">${emrFields(special,values,'emrn_')}</div></details>`:''}${requestFields}${completeFields}`,()=>saveEmr(!completed&&!closed),completed||closed?'Save Notes':'Complete Consultation',(completed||closed?'':'<button class="secondary" id="emrDraft">Save Notes Only</button><button class="secondary" id="emrSubmitPrintRequest">Complete &amp; Print Request</button>')+(savedRequest?'<button class="secondary" id="emrReprintRequest">Reprint Request</button>':'')+'<button class="secondary" id="emrPrintOpd">Save Notes &amp; Print OPD</button>');
  const opdRoot=document.getElementById('modalRoot');opdBind(opdRoot);bindPhysicianRequest(opdRoot,requestServices,requestPackages);if(jumpToRequest){opdRoot.querySelector("#physRequestSection")?.scrollIntoView({block:"start"});opdRoot.querySelector("#diagnosticServiceSearch")?.focus({preventScroll:true});}
  async function saveEmr(complete,print=false,requestPrint=false){const btn=document.getElementById('modalSave'),draft=document.getElementById('emrDraft'),printBtn=document.getElementById('emrPrintOpd');if(btn.disabled||uid!==currentStaffUserId()||!emrClinicalRole())return;let completion=null;if(complete){const pf=Number(v('cPfAmount')||0);if(!Number.isFinite(pf)||pf<0||pf>99999999)return alert('Enter a valid professional fee.');completion={status:'Completed',disposition:v('cDisposition'),pfAmount:pf,fee:pf};}const state=opdRead(opdRoot),narrative=v('opdNarrative'),summary=opdSummary(state,narrative);if(summary.length>12000||narrative.length>12000)return alert('Physical examination is too long. Shorten the narrative.');const data={...values,...Object.fromEntries([...EMR_NOTE_FIELDS.filter(([key])=>key!=='physicalExam'),...special,...OPD_EXTRA.slice(2)].map(([key])=>[key,v('emrn_'+key)])),physicalExam:summary,peNarrative:narrative,peChecklist:JSON.stringify(state),opdVisit:v('opdVisit'),opdType:v('opdType')};const picked=selectedDiagnosticSelection(opdRoot,requestServices,requestPackages),chosen=picked.selection;try{validateDiagnosticSelection(picked)}catch(e){return alert(e.message)}const destination=v('physRequestDestination')||'Internal',indication=v('physRequestIndication'),externalFacility=v('physExternalFacility'),externalTests=destination==='External'?v('physExternalTests'):'',hasRequest=chosen.length>0||!!externalTests;if(requestPrint&&!hasRequest)return alert('Select at least one requested service before printing.');if(!complete&&hasRequest&&!confirm('Save clinical notes only? Selected diagnostic tests are not submitted or saved until Complete Consultation.'))return;let w=null;if(print||requestPrint){w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print the OPD form.');w.document.write('<p>Saving consultation notes…</p>');}const requestBtn=document.getElementById('emrSubmitPrintRequest');btn.disabled=true;if(draft)draft.disabled=true;printBtn.disabled=true;if(requestBtn)requestBtn.disabled=true;try{const result=complete&&hasRequest?await window.ACCUBackend.completeWithDiagnostics(c.id,data,old?.revision||0,completion,chosen,destination,indication,externalFacility,externalTests):await window.ACCUBackend.saveEmrEncounter(c.id,data,old?.revision||0,completion);if(uid!==currentStaffUserId()||!emrClinicalRole()){if(w)w.close();return;}const target=db.consultations.find(x=>x.id===c.id);if(target&&result.encounter)Object.assign(target,result.encounter);for(const [order,rows] of [[result.newLabOrder,db.labOrders],[result.newRadiologyOrder,db.radiologyOrders]]){if(order&&!rows.some(x=>x.id===order.id))rows.unshift(order);}if(result.diagnosticRequest&&activeRole==='Administrator')refreshCashierQueue();if(w&&!w.closed){if(requestPrint){if(result.diagnosticRequest)printPhysicianDiagnosticRequest(rec,{...c,...result.encounter},result.diagnosticRequest,w);else{w.close();alert('Request not available for printing. Reopen the encounter.');}}else if(!result.note){w.close();alert('Notes saved but the print record could not be loaded. Reopen the patient record.');}else opdPrint(rec,{...c,...result.encounter},result.note,w);}renderAll();if(btn.isConnected)closeModal();if(result.diagnosticRequest&&!requestPrint)alert(result.diagnosticRequest.destination==='Internal'?'Electronic request saved and sent to Cashier and relevant diagnostic departments.':'Outside request saved. Reopen the encounter to print.');}catch(e){if(w&&!w.closed)w.close();if(uid===currentStaffUserId())alert(e.message||'Unable to save consultation.');}finally{btn.disabled=false;if(draft)draft.disabled=false;printBtn.disabled=false;if(requestBtn)requestBtn.disabled=false;}}
  const draft=document.getElementById('emrDraft');if(draft)draft.onclick=()=>saveEmr(false);document.getElementById('emrPrintOpd').onclick=()=>saveEmr(false,true);const submitPrint=document.getElementById('emrSubmitPrintRequest');if(submitPrint)submitPrint.onclick=()=>saveEmr(true,false,true);const reprint=document.getElementById('emrReprintRequest');if(reprint)reprint.onclick=()=>{if(uid!==currentStaffUserId()||!emrClinicalRole())return;const w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print.');printPhysicianDiagnosticRequest(rec,c,savedRequest,w);};
 }catch(e){if(gate===document.querySelector('#modalRoot .modal'))modal('Consultation',`<div class="notice red">${esc(e.message||'Unable to load consultation.')}</div>`,null,'Close')}
}
window.openQueueUpdateModal=function(id){if(!guard('queueStatus'))return;const c=db.consultations.find(x=>x.id===id);if(!c||!canCorrectIntake(c))return alert('Only visits before consultation can be corrected here.');const cv=normalizedVitals(c.vitals);modal(`Edit Queue & Vitals · ${c.queueNo||c.id}`,`<div class="form-grid"><div class="field"><label>Specialty</label><select id="qSpecialty" onchange="refreshQueueDoctorOptions('${c.practitionerId||''}')">${CONSULT_SPECIALTIES.map(x=>`<option ${c.specialty===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Doctor</label><select id="qPractitioner">${doctorOptionsHtml(c.specialty,c.practitionerId||'')}</select></div><div class="field full"><label>Chief complaint</label><input id="qChief" value="${esc(c.chief||'')}"></div>${vitalsFields(cv,'qV')}<div class="field full"><label>Status</label><select id="qStatus">${QUEUE_STATUSES.filter(x=>!['Completed','Cancelled'].includes(x)).map(x=>`<option ${c.status===x?'selected':''}>${x}</option>`).join('')}</select></div></div>${correctionReasonField('qEditReason')}`,async()=>{if(!v('qEditReason'))return alert('Enter a reason for editing.');const specialty=v('qSpecialty'),practitionerId=v('qPractitioner');if(activeRole==='Receptionist'&&!practitionerId)return alert('Please select the doctor for this patient.');const doctor=doctorNameById(practitionerId),chief=v('qChief'),vitals=readVitals('qV');let status=v('qStatus'),queueNo=String(practitionerId)!==String(c.practitionerId||'')?(practitionerId?nextDoctorQueueNo(practitionerId,c.date):c.queueNo):(c.queueNo||(practitionerId?nextDoctorQueueNo(practitionerId,c.date):nextQueueNo(specialty,c.date)));if(status==='For Vitals'&&vitalsHasData(vitals))status='Vitals Done';if(activeRole==='Receptionist'&&status==='Completed')return alert('Clinical completion should be recorded by the physician.');try{const btn=document.getElementById('modalSave');if(btn.disabled)return;btn.disabled=true;try{const updated=await window.ACCUBackend.updateConsultIntake({localId:c.id,specialty,practitionerId,doctor,status,queueNo,chief,vitals,reason:v('qEditReason'),version:c.rowVersion});Object.assign(c,updated);renderAll();closeModal()}finally{btn.disabled=false}}catch(e){alert(e.message||'Unable to update queue and vitals.')}},'Save Intake');};
window.refreshQueueDoctorOptions=function(selected=''){const sel=document.getElementById('qPractitioner');if(sel)sel.innerHTML=doctorOptionsHtml(v('qSpecialty'),selected)};
// ACCU clinical print center. Blank paper forms do not create clinical orders or charges.
const CLINICAL_FORMS=[['lab','Laboratory Request'],['radiology','Radiology / X-ray Request'],['rx','Prescription (Rx pad)'],['medcert','Medical Certificate'],['referral','Referral Form'],['instructions','Patient Instructions / Tagubilin'],['clearance','Fit-to-Work / School Clearance']];
const PRINT_FORM_TITLES={lab:'Laboratory Request',radiology:'Radiology / X-ray Request',rx:'Prescription',medcert:'Medical Certificate',referral:'Medical Referral Form',instructions:'Patient Instructions / Tagubilin',clearance:'Fit-to-Work / School Clearance'};
const ACCU_RX_FIELDS=[['generic','Generic medicine name'],['brand','Brand (optional)'],['strength','Strength'],['form','Dosage form'],['dose','Dose'],['route','Route'],['frequency','Frequency / timing'],['duration','Duration'],['quantity','Quantity to dispense']];
function canPrintForms(){return !!currentStaffUserId()&&['Administrator','Physician','Receptionist','Medical Technologist','Radiologic Technologist','Radiologist'].includes(activeRole);}
function formField(label,value='',wide=false){return '<div class="pf-field'+(wide?' pf-wide':'')+'"><b>'+esc(label)+'</b> <span>'+esc(value??'')+'</span></div>';}
function formLines(label,count=2){return '<div class="pf-write"><b>'+esc(label)+'</b>'+Array.from({length:count},()=>'<div></div>').join('')+'</div>';}
function blankPatientFields(){return '<div class="pf-grid">'+formField('Patient name:', '',true)+formField('Date:')+formField('MRN (if available):')+formField('DOB / Age:')+formField('Sex:')+formField('Address:', '',true)+'</div>';}
function rxPatientFields(p={},date='',age=''){
 const ageSex=[age,p.sex].filter(x=>x!==undefined&&x!==null&&String(x).trim()!=='').join(' / ');
 return '<div class="pf-grid pf-rx-patient">'+formField('Patient:',p.name||'',true)+formField('Age / Sex:',ageSex)+formField('Date:',date)+formField('Address:',p.address||'',true)+formField('MRN:',p.mrn||'')+formField('Date of birth:',p.dob||'')+'</div>';
}
function rxWritingArea(){return '<div class="pf-rx-symbol">℞</div><div class="pf-rx-writing">'+Array.from({length:9},()=>'<div></div>').join('')+'</div>';}
function formSignature(label='Physician',name='',license=''){return '<div class="pf-sign">'+formField(label+' name:',name,true)+formField('Signature:','',true)+formField('PRC license no.:',license)+formField('PTR no.:')+formField('Date:')+'</div>';}
function formCheck(text,ticked=false){return '<div class="pf-check"><span class="pf-box">'+(ticked?'✓':'')+'</span><span>'+esc(text)+'</span></div>';}
function formChoice(labels){return '<div class="pf-choices">'+labels.map(x=>formCheck(x)).join('')+'</div>';}
function clinicalFormWindow(w,title,body,initialPaper='A4',compact=false,screenReminder=''){
 if(!w)return;
 const paper=initialPaper==='letter'?'letter':'A4';
 w.document.open();w.document.write(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style id="pf-page">@page{size:${paper};margin:10mm}</style><style>
 *{box-sizing:border-box}body{margin:0;color:#17212b;font:11pt/1.3 Arial,sans-serif;background:#edf1f5}.pf-sheet{background:#fff;margin:14px auto;padding:0;width:190mm;overflow-wrap:anywhere}.pf-sheet .accu-letterhead{margin-bottom:10px!important}.pf-sheet .accu-letterhead img{width:148px!important;max-height:75px!important}.pf-sheet .accu-letterhead h1{font-size:17px!important}.pf-sheet .accu-form-title{font-size:20pt!important}.pf-compact .accu-brandrow{padding-bottom:5px!important}.pf-compact .accu-form-title{font-size:18pt!important;margin:8px 0 6px!important}.pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:5px 12px;margin:6px 0 10px}.pf-field{display:flex;align-items:baseline;gap:5px;min-height:20px;margin:2px 0;break-inside:avoid}.pf-field b{flex:none;font-size:10pt}.pf-field span{display:block;flex:1;min-width:0;border-bottom:1px solid #8a9299;white-space:pre-wrap;min-height:18px}.pf-wide{grid-column:1/-1}.pf-write{margin:8px 0}.pf-write b{font-size:10pt}.pf-write div{height:22px;border-bottom:1px solid #999}.pf-title{font-size:11pt;margin:10px 0 5px;border-bottom:1px solid #8896a5;padding-bottom:3px}.pf-sign{display:grid;grid-template-columns:1fr 1fr;gap:3px 16px;margin:17px 0 0;break-inside:avoid}.pf-sign .pf-field{min-height:23px}.pf-sign .pf-field:nth-child(2) span{min-height:29px}.pf-rx-symbol{font:700 34pt/1.05 Georgia,'Times New Roman',serif;color:#183f69;margin:8px 0 2px}.pf-rx-writing{margin:0 0 16px}.pf-rx-writing>div{height:34px;border-bottom:1px solid #b8bec5}.pf-rx-list{margin-bottom:14px}.pf-rx-item{padding:9px 0;border-bottom:1px solid #c3c9d0;break-inside:avoid;white-space:pre-wrap}.pf-rx-item-head{display:flex;gap:16px;justify-content:space-between;align-items:baseline}.pf-rx-item-head strong{font-size:12pt;flex:1}.pf-rx-qty{white-space:normal;text-align:right;min-width:70px;font-size:10pt;font-weight:bold}.pf-rx-details{margin:4px 0}.pf-ref{font-size:9pt;margin:6px 0;color:#414a55}.pf-cert-statement{line-height:1.55;margin:14px 0 5px}.pf-compact .pf-sign .pf-field:nth-child(2) span{min-height:20px}.pf-check{display:flex;align-items:flex-start;gap:5px;margin:3px 0;break-inside:avoid;font-size:10pt;line-height:1.22}.pf-check span:last-child{min-width:0;overflow-wrap:anywhere}.pf-box{display:inline-flex;align-items:center;justify-content:center;flex:none;border:1px solid #34465a;width:11px;height:11px;margin-top:2px;font-size:11px;line-height:1}.pf-cols{columns:2;column-gap:14px;column-rule:1px solid #d6dde4}.pf-choices{display:flex;flex-wrap:wrap;gap:7px 15px;margin:5px 0}.pf-note{font-size:9pt;color:#354352;margin:9px 0;white-space:pre-wrap;break-inside:avoid}.pf-block{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0}.pf-rx-table{border-collapse:collapse;width:100%;table-layout:fixed}.pf-rx-table td,.pf-rx-table th{border:1px solid #929da9;padding:6px;vertical-align:top;text-align:left}.pf-rx-table th{background:#f3f5f7;font-size:10pt}.pf-rx-table tr{break-inside:avoid}.pf-rx-table thead{display:table-header-group}.pf-bar{position:sticky;top:0;z-index:1;padding:10px;background:#f5f7fb;border-bottom:1px solid #c0ccd8;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font:13px Arial}.pf-bar button,.pf-bar select{padding:7px 10px}.pf-msg{color:#805416}.pf-compact .pf-grid{margin:4px 0 6px;gap:2px 10px}.pf-compact .pf-field{min-height:17px;margin:0}.pf-compact .pf-write{margin:5px 0}.pf-compact .pf-write div{height:17px}.pf-compact .pf-sign{margin-top:9px;gap:2px 10px}.pf-compact .pf-check{margin:2px 0}.pf-compact .pf-title{margin:5px 0}.pf-compact .pf-note{margin:5px 0}.pf-compact .pf-choices{margin:4px 0}@media print{body{background:#fff}.pf-bar{display:none!important}.pf-sheet{margin:0;width:auto!important;padding:0}.pf-rx-table th{background:none} .pf-sign{break-inside:avoid}.pf-rx-item{break-inside:avoid}}@media screen{.pf-sheet{box-shadow:0 1px 5px #b8c4d2;padding:0}.pf-bar{min-width:300px}}
 </style></head><body><div class="pf-bar"><label>Paper <select id="pfPaper"><option value="A4">A4</option><option value="letter">Short bond / Letter</option></select></label><button id="pfPrint">Print / Save as PDF</button><button id="pfClose">Close</button><span id="pfMessage" class="pf-msg"></span><span class="pf-msg">${esc(screenReminder)}</span></div><main id="pfSheet" class="pf-sheet ${compact?'pf-compact':''}">${clinicalLetterhead(title)}${body}</main></body></html>`);w.document.close();
 const d=w.document,sheet=d.getElementById('pfSheet'),select=d.getElementById('pfPaper'),message=d.getElementById('pfMessage'),cols=[...sheet.querySelectorAll('.pf-cols')];select.value=paper;
 const layout=()=>{const letter=select.value==='letter';d.getElementById('pf-page').textContent='@page{size:'+(letter?'letter':'A4')+';margin:10mm}';sheet.style.width=(letter?195.9:190)+'mm';const limit=(letter?259.4:277)*96/25.4-10;for(const n of [2,3,4]){cols.forEach(x=>x.style.columnCount=String(n));if(sheet.scrollHeight<=limit)break;if(!cols.length)break;}
 message.textContent=sheet.scrollHeight>limit?'Long form: may use extra pages. For blank requests select a category or reduce the test list; no entries are hidden.':'Designed for one page at 100% scale. Check print preview.';};
 select.onchange=layout;d.getElementById('pfPrint').onclick=()=>{layout();w.print();};d.getElementById('pfClose').onclick=()=>w.close();layout();w.addEventListener('load',layout);sheet.querySelectorAll('img').forEach(img=>img.addEventListener('load',layout));w.focus();
}
function diagnosticFormServices(kind,source=activeServices(),category='all'){
 return sortedDiagnosticServices((source||[]).filter(s=>!s.archivedAt&&String(s.name||'').trim()&&(kind==='lab'?['Laboratory','Diagnostic'].includes(s.type):s.type==='Radiology'))).filter(s=>category==='all'||diagnosticCategory(s)===category);
}
function blankDiagnosticBody(kind,category='all',source=activeServices()){
 const services=diagnosticFormServices(kind,source,category);
 const checklist=services.length?'<h3 class="pf-title">Requested tests / studies'+(category==='all'?'':' — '+esc(category))+'</h3><div class="pf-cols">'+services.map(s=>formCheck(s.name)).join('')+'</div>'+formLines('Other tests / studies',2):formLines('Requested tests / studies',8);
 return blankPatientFields()+formChoice(['ACCU (internal)','Outside facility'])+formField('Outside facility / referred to:','',true)+formLines('Clinical indication / relevant findings',1)+checklist+formLines('Special instructions / precautions',1)+formField('Paper reference:','',true)+formSignature('Requesting physician');
}
function blankFormBody(kind,category,source=activeServices()){
 if(kind==='lab'||kind==='radiology')return blankDiagnosticBody(kind,category,source);
 const p=blankPatientFields();
 if(kind==='rx')return rxPatientFields()+rxWritingArea()+formSignature('Prescribing physician');
 if(kind==='medcert')return p+'<p class="pf-cert-statement">This is to certify that the above-named patient was medically evaluated on:</p>'+formField('Date / time:','',true)+formLines('Clinical findings / diagnosis',4)+formLines('Medical recommendation / advised period of rest',4)+formField('Purpose of certificate:','',true)+formSignature('Attending physician');
 if(kind==='clearance')return p+formChoice(['Work','School','Other'])+formField('Activity / position / school:','',true)+formField('Evaluation date:','',true)+formLines('Relevant findings / assessment',3)+formChoice(['Fit','Fit with restrictions','Not fit at present','Further evaluation required'])+formLines('Restrictions / recommendations / reassessment date',4)+formSignature('Evaluating physician');
 if(kind==='referral')return p+formField('Referred to (clinician / facility):','',true)+formChoice(['Routine','Urgent','Other / specify'])+formLines('Reason for referral / clinical question',3)+formLines('Pertinent history and examination / vital signs',4)+formLines('Relevant investigations / results',2)+formLines('Assessment / management already provided',3)+formSignature('Referring physician');
 return p+formLines('Medicines / treatment',4)+formLines('Home care / activity / diet instructions',4)+formLines('Follow-up: date, time, location / tests',3)+formLines('Warning signs and where to seek help',3)+formSignature('Attending physician');
}
function formScreenReminder(kind){
 if(kind==='rx')return 'Ordinary prescriptions only. Physician must complete, review and sign before issue; use special forms where required.';
 if(kind==='medcert'||kind==='clearance')return 'Complete after medical evaluation and sign before issue. A blank or unsigned form is not a certification or clearance.';
 if(kind==='lab'||kind==='radiology')return 'Blank request form only; printing does not create an order or charge.';
 return 'Complete and sign before issuing the form.';
}
function formsButton(){return canPrintForms()?'<button class="secondary" onclick="openClinicalForms()">Print Forms</button>':'';}
function diagnosticCatalogCsv(source){
 const cell=x=>'"'+String(x??'').replace(/^[=+@\-\t\r]/,m=>"'"+m).replace(/"/g,'""')+'"';
 return ['department,category,service_name',...['lab','radiology'].flatMap(k=>diagnosticFormServices(k,source).map(s=>[k==='lab'?'Laboratory':'Radiology',diagnosticCategory(s),s.name].map(cell).join(',')))].join('\r\n');
}
window.openClinicalForms=function(preselect='lab'){
 if(!canPrintForms())return alert('Clinical forms access required.');
 const uid=currentStaffUserId(),role=activeRole;
 let catalog=null,loadError='',loading=true;
 modal('Print Clinical Forms / Request Checklists',`<p class="muted">Print blank patient fields with pre-listed diagnostic services and empty checkboxes. Printing does not create an order or charge.</p><div class="form-grid"><div class="field full"><label>Form</label><select id="pfKind">${CLINICAL_FORMS.map(([k,l])=>'<option value="'+k+'" '+(k===preselect?'selected':'')+'>'+esc(l)+'</option>').join('')}</select></div><div class="field"><label>Paper size</label><select id="pfSize"><option value="A4">A4</option><option value="letter">Short bond / Letter (8.5 × 11 in)</option></select></div><div id="pfCatField" class="field"><label>Checklist scope</label><select id="pfCategory"></select></div></div><p id="pfCatalogStatus" class="muted" role="status"></p><p class="muted">Choose a category if the full checklist is too long. Tests not offered at ACCU may be written in the Other tests lines.</p><button id="pfExportCatalog" type="button" class="secondary" disabled>Export current lab & radiology service list (CSV)</button>`,()=>{
  if(uid!==currentStaffUserId()||role!==activeRole||!canPrintForms())return alert('Session changed. Reopen Print Forms.');
  const k=v('pfKind'),cat=v('pfCategory')||'all',p=v('pfSize'),diag=['lab','radiology'].includes(k);
  if(diag&&(!catalog||!diagnosticFormServices(k,catalog,cat).length))return alert('No verified active services in this selection. Check the service catalog and reopen Print Forms.');
  const w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print.');clinicalFormWindow(w,PRINT_FORM_TITLES[k],blankFormBody(k,cat,catalog||[]),p,diag,formScreenReminder(k));
 },'Open Print Preview');
 const form=document.getElementById('pfKind'),scope=document.getElementById('pfCategory'),status=document.getElementById('pfCatalogStatus'),preview=document.getElementById('modalSave'),exporter=document.getElementById('pfExportCatalog');
 const dialogActive=()=>document.getElementById('pfKind')===form&&uid===currentStaffUserId()&&role===activeRole&&canPrintForms();
 const update=()=>{const k=form.value,diag=['lab','radiology'].includes(k),count=catalog&&diag?diagnosticFormServices(k,catalog,scope.value||'all').length:0;preview.disabled=diag&&(loading||!catalog||!count);exporter.disabled=loading||!catalog||!['lab','radiology'].some(x=>diagnosticFormServices(x,catalog).length);status.textContent=loading?'Refreshing active service catalog…':loadError?loadError:diag?count+' active services in this checklist. Tick on the printed paper.':'Active service catalog loaded.';};
 const choose=()=>{const kind=form.value,diag=['lab','radiology'].includes(kind);document.getElementById('pfCatField').style.display=diag?'':'none';const cats=diag&&catalog?diagnosticGroups(diagnosticFormServices(kind,catalog)).map(([cat])=>cat):[];scope.innerHTML='<option value="all">All active services A–Z</option>'+cats.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');update();};form.onchange=choose;scope.onchange=update;choose();
 exporter.onclick=()=>{if(!dialogActive()||!catalog)return;const url=URL.createObjectURL(new Blob(['\ufeff',diagnosticCatalogCsv(catalog)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='ACCU_Active_Diagnostic_Services.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);};
 (async()=>{try{if(!window.ACCUBackend?.configured||!window.ACCUBackend?.loadServiceCatalog)throw new Error('Live catalog unavailable. Sign in and reconnect to ACCU.');const rows=await window.ACCUBackend.loadServiceCatalog();if(!Array.isArray(rows))throw new Error('Unable to verify service catalog.');catalog=rows;}catch(e){loadError='Service catalog cannot be verified. Reopen Print Forms after reconnecting. Other blank forms remain available.';catalog=null;}finally{loading=false;if(dialogActive())choose();}})();
};
window.printDiagnosticRequestForm=function(kind){window.openClinicalForms(kind);};
function rxAccess(patientId){return emrClinicalRole()&&!!currentStaffUserId()&&(activeRole!=='Physician'||physicianPatientIdSet().has(patientId));}
function rxRow(){return '<fieldset style="border:1px solid #bcc8d4;padding:10px;margin:10px 0;border-radius:8px" data-rx-row><legend>Medicine</legend><div class="form-grid">'+ACCU_RX_FIELDS.map(([k,l])=>'<div class="field"><label>'+esc(l)+'</label><input data-rx-key="'+k+'" maxlength="180" type="text" autocomplete="off"></div>').join('')+'</div><button type="button" class="secondary" onclick="this.closest(\'[data-rx-row]\').remove()">Remove medicine</button></fieldset>';}
function rxAgeAtIssue(dob,issued){const b=String(dob||'').slice(0,10),i=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Manila'}).format(new Date(issued));if(!/^\d{4}-\d{2}-\d{2}$/.test(b)||b>i)return '';return String(Number(i.slice(0,4))-Number(b.slice(0,4))-(i.slice(5)<b.slice(5)?1:0));}
function rxPrint(w,r){
 if(!r||r.voided_at){w.close();return alert('Voided prescription cannot be reprinted.');}
 const p=r.patient_snapshot||{},d=r.physician_snapshot||{},date=new Date(r.created_at).toLocaleDateString('en-PH',{timeZone:'Asia/Manila'});
 const body=rxPatientFields(p,date,rxAgeAtIssue(p.dob,r.created_at))+'<div class="pf-rx-symbol">℞</div><div class="pf-rx-list">'+r.items.map(x=>'<div class="pf-rx-item"><div class="pf-rx-item-head"><strong>'+esc(x.generic)+(x.brand?' ('+esc(x.brand)+')':'')+' '+esc(x.strength)+'</strong><span class="pf-rx-qty">Qty: '+esc(x.quantity)+'</span></div><div class="pf-rx-details">'+esc(x.form)+'</div><div><b>Sig:</b> '+esc([x.dose,x.route,x.frequency,x.duration].join(' · '))+'</div></div>').join('')+'</div>'+(r.instructions?'<div class="pf-block"><b>Patient instructions:</b><br>'+esc(r.instructions)+'</div>':'')+formSignature('Prescribing physician',d.name,d.licenseNo)+'<div class="pf-ref">Rx reference: '+esc(r.id)+'</div>';
 clinicalFormWindow(w,'Prescription',body,'A4',false,formScreenReminder('rx'));
}
window.openRxHistory=async function(patientId,encounterId=''){
 if(!rxAccess(patientId))return alert('Clinical record access denied.');
 const uid=currentStaffUserId(),role=activeRole,allowed=()=>uid===currentStaffUserId()&&role===activeRole&&rxAccess(patientId);
 modal('Prescriptions','<p>Loading prescription records…</p>',null,'Close');const gate=document.querySelector('#modalRoot .modal');
 try{const rows=await window.ACCUBackend.loadPrescriptions(patientId);if(!allowed()||gate!==document.querySelector('#modalRoot .modal'))return;
 const encounters=(role==='Physician'?physicianScopedConsultations():db.consultations).filter(c=>c.patientId===patientId&&!['Cancelled','No Show'].includes(c.status));
 const canNew=role==='Physician'&&encounters.length>0;
 modal('Prescriptions',`<div class="inline-actions">${canNew?'<button class="primary" id="rxNew">+ New Prescription</button>':''}</div><p class="muted">Saved unsigned print copies. No medicines are dispensed or charged automatically.</p>${rows.map((r,i)=>`<div class="record-section"><strong>${esc(new Date(r.created_at).toLocaleString('en-PH',{timeZone:'Asia/Manila'}))} · ${esc(r.physician_snapshot?.name||'')}</strong><p>${r.items.map(x=>esc(x.generic+' '+x.strength)).join(', ')}</p><small>${esc(r.id)} · ${r.voided_at?'VOIDED — '+esc(r.void_reason):'Saved for manual signature'}</small>${!r.voided_at&&role==='Physician'?'<div class="inline-actions"><button class="secondary" data-rx-print="'+i+'">Print saved Rx</button><button class="secondary" data-rx-void="'+i+'">Void with reason</button></div>':''}</div>`).join('')||'<div class="empty">No prescriptions yet.</div>'}`,null,'Close');
 const root=document.getElementById('modalRoot');if(canNew)root.querySelector('#rxNew').onclick=()=>openRxEntry(patientId,encounterId,encounters);
 root.querySelectorAll('[data-rx-print]').forEach(b=>b.onclick=async()=>{const w=window.open('','_blank');if(!w)return alert('Allow pop-ups.');try{const latest=await window.ACCUBackend.loadPrescriptions(patientId);const row=latest.find(x=>x.id===rows[Number(b.dataset.rxPrint)].id);if(!allowed()||!row||row.voided_at){w.close();return alert('Prescription unavailable or voided.');}rxPrint(w,row);}catch(e){w.close();alert(e.message||'Unable to print.');}});
 root.querySelectorAll('[data-rx-void]').forEach(b=>b.onclick=async()=>{const reason=prompt('Reason for voiding this prescription (required). Notify the patient/pharmacy and retrieve or correct any existing printed copies.');if(!reason?.trim()||!allowed())return;try{await window.ACCUBackend.voidPrescription(rows[Number(b.dataset.rxVoid)].id,reason.trim());if(allowed())window.openRxHistory(patientId,encounterId);}catch(e){alert(e.message||'Unable to void.');}});
 }catch(e){if(allowed()&&gate===document.querySelector('#modalRoot .modal'))modal('Prescriptions','<p class="notice red">'+esc(e.message||'Unable to load prescriptions.')+'</p>',null,'Close');}
};
function openRxEntry(patientId,encounterId,encounters){
 if(activeRole!=='Physician'||!rxAccess(patientId))return;
 const uid=currentStaffUserId(),id=crypto.randomUUID(),doctor=currentPhysicianPractitioner();if(!doctor?.licenseNo)return alert('Ask Admin to record your PRC license number in Physician Directory first.');
 modal('New Prescription',`<p><strong>${esc(patientName(patientId))}</strong></p><div class="field"><label>Assigned encounter</label><select id="rxEncounter">${encounters.map(c=>'<option value="'+esc(c.id)+'" '+(c.id===encounterId?'selected':'')+'>'+esc([c.date,c.encounterNo,c.status].filter(Boolean).join(' · '))+'</option>').join('')}</select></div><p class="muted">Enter the prescription yourself. No clinical decision support, dosing, or interaction validation is provided. This is for ordinary prescriptions only, not special prescription forms.</p><div id="rxRows">${rxRow()}</div><button id="rxAdd" class="secondary">+ Add medicine</button><div class="field"><label>Additional patient instructions</label><textarea id="rxInstructions" maxlength="4000" rows="3"></textarea></div><label style="display:flex;gap:8px;margin-top:10px"><input type="checkbox" id="rxConfirm" style="width:auto"> I verified patient identity, allergies, medicines, doses, directions and quantities. I will review and sign the printed prescription before issue.</label>`,async()=>{
 const writeId=currentStaffUserId();if(uid!==writeId||activeRole!=='Physician'||!rxAccess(patientId))return;
 const items=[...document.querySelectorAll('[data-rx-row]')].map(row=>Object.fromEntries([...row.querySelectorAll('[data-rx-key]')].map(el=>[el.dataset.rxKey,el.value.trim()])));
 if(!items.length||items.length>15||items.some(x=>ACCU_RX_FIELDS.some(([k])=>k!=='brand'&&!x[k])))return alert('Complete all required fields for every medicine (1–15 items).');
 if(!document.getElementById('rxConfirm').checked)return alert('Please verify the prescription first.');
 const selected=v('rxEncounter'),instructions=v('rxInstructions');if(!encounters.some(c=>c.id===selected))return alert('Select an assigned encounter.');
 const w=window.open('','_blank');if(!w)return alert('Allow pop-ups to save and print.');const btn=document.getElementById('modalSave');btn.disabled=true;w.document.write('<p>Saving prescription…</p>');
 try{const r=await window.ACCUBackend.savePrescription(id,selected,items,instructions);if(uid!==currentStaffUserId()||activeRole!=='Physician'||!rxAccess(patientId)){w.close();return;}rxPrint(w,r);window.openRxHistory(patientId,selected);}catch(e){w.close();alert(e.message||'Save failed. Check prescription history before retrying.');btn.disabled=false;}
 },'Save & Open Print Preview','<button class="secondary" id="rxBack">Back to history</button>');
 document.getElementById('rxAdd').onclick=()=>{const rows=document.getElementById('rxRows');if(rows.children.length>=15)return alert('Maximum 15 items.');rows.insertAdjacentHTML('beforeend',rxRow());};document.getElementById('rxBack').onclick=()=>window.openRxHistory(patientId,encounterId);
}

function renderLab(){
  const canSupplies=['Administrator','Medical Technologist'].includes(activeRole);
  if(!canSupplies) labActiveTab='orders';
  const addOrder=can('createLab')?`<div class="inline-actions"><button class="secondary" onclick="printDiagnosticRequestForm('lab')">Print Request Checklist</button><button class="primary" onclick="openLabModal()">+ Walk-in Request</button></div>`:'';
  const tabs=canSupplies?`<div class="subtabs"><button class="subtab ${labActiveTab==='orders'?'active':''}" onclick="setLabTab('orders')">Orders</button><button class="subtab ${labActiveTab==='supplies'?'active':''}" onclick="setLabTab('supplies')">Lab Supplies</button></div>`:'';
  const target=document.getElementById('laboratory');
  if(labActiveTab==='supplies'&&canSupplies){
    const low=db.labSupplies.filter(i=>i.qty<=i.reorder).length;
    const expSoon=db.labSupplies.filter(i=>i.expiry&&daysUntil(i.expiry)>=0&&daysUntil(i.expiry)<=90).length;
    target.innerHTML=`${tabs}<div class="grid grid-3 kpi-strip">${stat('Supply Batches',db.labSupplies.length,'Tracked laboratory supply batches')}${stat('Low Stock',low,'At or below reorder level')}${stat('Expiring ≤90 Days',expSoon,'Batches needing attention')}</div><div class="section-head"><div><h2>Laboratory Supplies</h2></div>${can('addLabSupply')?'<button class="primary" onclick="openLabSupplyModal()">+ Add Supply Batch</button>':''}</div>${labSuppliesTable(db.labSupplies)}`;
    return;
  }
  target.innerHTML=`${tabs}<div class="section-head"><h2>${activeRole==='Physician'?'Laboratory · My Patients':'Laboratory Orders'}</h2><div class="inline-actions">${addOrder}<button class="secondary" onclick="refreshLabWorklist()">Refresh orders</button></div></div><div class="toolbar"><input id="labOrderSearch" type="search" class="search-input" placeholder="Search patient, MRN, order, test or requesting clinician" value="${esc(labOrderSearch)}" oninput="setLabOrderSearch(this.value)"><select aria-label="Laboratory order filter" onchange="setLabOrderFilter(this.value)">${[['all','All orders'],['electronic','Electronic requests'],['paper','Paper / other requests'],['released','Released results'],['pending','Not released']].map(([k,l])=>`<option value="${k}" ${labOrderFilter===k?'selected':''}>${l}</option>`).join('')}</select></div><div id="labOrderList">${labTable(filteredLabOrders())}</div>`;
}
window.setLabTab=function(tab){labActiveTab=tab;renderLab()};
function filteredLabOrders(){const q=labOrderSearch.trim().toLowerCase();return roleVisibleLabOrders(db.labOrders).filter(o=>{const p=db.patients.find(x=>x.id===o.patientId);const ok=labOrderFilter==='all'||labOrderFilter==='electronic'&&o.requestSource==='Electronic'||labOrderFilter==='paper'&&o.requestSource!=='Electronic'||labOrderFilter==='released'&&o.status==='Released'||labOrderFilter==='pending'&&o.status!=='Released';return ok&&(!q||[p?.name,p?.mrn,o.id,o.paperReference,o.orderedBy,o.status,...(o.tests||[]),...packageNames(o.serviceSnapshots||[])].join(' ').toLowerCase().includes(q));}).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||diagnosticCollator.compare(patientName(a.patientId),patientName(b.patientId)));}
function redrawLabOrderList(){const el=document.getElementById('labOrderList');if(el)el.innerHTML=labTable(filteredLabOrders());}
window.setLabOrderSearch=function(q){labOrderSearch=String(q||'');redrawLabOrderList();};
window.setLabOrderFilter=function(k){labOrderFilter=k;redrawLabOrderList();};
window.refreshLabWorklist=async function(){if(!['Administrator','Physician','Medical Technologist'].includes(activeRole)||!canView('laboratory'))return;const uid=currentStaffUserId(),role=activeRole;try{if(role==='Physician'){const fresh=scopePhysicianClinicalData(await window.ACCUBackend.loadPhysicianClinical());if(uid!==currentStaffUserId()||role!==activeRole)return;Object.assign(db,fresh);}else{const fresh=await window.ACCUBackend.loadLabWorklist();if(uid!==currentStaffUserId()||role!==activeRole)return;db.labOrders=fresh.orders;for(const p of fresh.patients)rememberPatient(p);}if(activeView==='laboratory')renderLab();}catch(e){alert(e.message||'Unable to refresh laboratory orders.');}};
function labTable(rows){
  const showAmount=activeRole==='Administrator',showResult=['Administrator','Physician','Medical Technologist'].includes(activeRole);const hasActions=can('labStatus')||can('labResult')||can('sendResultEmail')||emrClinicalRole();
  const head=`<th>Order</th><th>Date</th><th>Patient</th><th>Tests</th>${showAmount?'<th>Amount</th>':''}<th>Status</th>${showResult?'<th>Result</th>':''}${hasActions?'<th>Actions</th>':''}`;
  return `<div class="table-wrap"><table class="responsive-table"><thead><tr>${head}</tr></thead><tbody>${rows.map(o=>{const email=patientEmail(o.patientId);return `<tr><td data-label="Order">${esc(o.paperReference|| (o.requestSource==='Paper'?'Paper request':o.id))}</td><td data-label="Date">${o.date}</td><td data-label="Patient"><strong>${esc(patientName(o.patientId))}</strong>${patientMrnLine(o.patientId)}${o.orderedBy?`<br><span class="muted">Requesting clinician: ${esc(o.orderedBy)}</span>`:''}${email?`<br><span class="muted">${esc(email)}</span>`:''}</td><td data-label="Tests">${[...(o.tests||[])].sort(diagnosticCollator.compare).map(t=>`<span class="badge blue">${esc(t)}</span>`).join(' ')}</td>${showAmount?`<td data-label="Amount">${money(o.amount)}</td>`:''}<td data-label="Status"><span class="badge ${statusBadgeClass(o.status)}">${esc(o.status)}</span>${electronicPaymentButton(o)}</td>${showResult?`<td data-label="Result">${activeRole==='Physician'&&o.status!=='Released'?'<span class="muted">Awaiting release</span>':o.externalReportOnly?'<span class="badge green">Original PDF</span>':(o.resultComponents||[]).length?`<strong>${o.resultComponents.length} structured result${o.resultComponents.length===1?'':'s'}</strong>${o.resultNote?`<br><span class="muted">${esc(o.resultNote)}</span>`:''}`:(o.resultNote?esc(o.resultNote):'<span class="muted">Not encoded</span>')}</td>`:''}${hasActions?`<td data-label="Actions"><div class="inline-actions">${resultFileButton('Laboratory',o)}${can('labStatus')&&!o.externalReportOnly?labStatusControl(o):''}${can('labResult')&&!o.externalReportOnly?`<button class="small-btn" onclick="openLabResultModal('${o.id}')">Encode Result</button>`:''}${can('sendResultEmail')&&o.status==='Released'&&email&&!o.hasReleasedReportFile?`<button class="small-btn" onclick="emailPatientResult('lab','${o.id}')">Email Result</button>`:''}${emrClinicalRole()&&o.status==='Released'&&!o.externalReportOnly?`<button class="small-btn" onclick="printClinicalRecord(${serviceIdArg(o.patientId)},'lab',${serviceIdArg(o.id)})">Print Result</button>`:''}${activeRole==='Medical Technologist'&&o.status==='Released'&&!o.externalReportOnly?`<button class="small-btn" onclick="printReleasedLabResult(${serviceIdArg(o.id)})">Print Result</button>`:''}</div></td>`:''}</tr>`}).join('')||'<tr><td colspan="8" class="empty">No laboratory orders.</td></tr>'}</tbody></table></div>`;
}
window.emailPatientResult=async function(kind,id){if(!guard('sendResultEmail'))return;const order=(kind==='lab'?db.labOrders:db.radiologyOrders).find(o=>o.id===id);if(order?.hasReleasedReportFile)return alert('Original PDF attachments cannot be sent by the legacy result-email feature. Use the authorized clinic release process.');const label=kind==='lab'?'laboratory result':'radiology report';if(!confirm(`Send this ${label} to the patient email on file?`))return;try{const r=await window.ACCUBackend.sendPatientResult(kind,id);alert(`Sent to ${r?.to||'patient email'}.`)}catch(e){alert(e.message||'Unable to send result email.')}};
function labStatusControl(o){
  const statuses=['For Collection','Collected','Processing','For Validation','Released'];
  return `<select class="small-select" aria-label="Lab status" onchange="setLabStatus('${o.id}',this.value)">${statuses.map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select>`;
}
window.setLabStatus=async function(id,status){if(!guard('labStatus'))return;const o=db.labOrders.find(x=>x.id===id),uid=currentStaffUserId(),role=activeRole;if(!o)return;try{const saved=await window.ACCUBackend.updateLabWorkflow(o,'status',status,'',[]);if(uid!==currentStaffUserId()||role!==activeRole)return;mergeDiagnosticOrder(db.labOrders,saved);renderAll();}catch(e){if(uid===currentStaffUserId()&&role===activeRole){alert(e.message||'Status not saved. Refresh orders.');renderLab();}}};
function resultComponentRow(c={},idx=0){return `<div class="result-component-row" data-result-row><div><label>Analyte / Component</label><input data-f="name" value="${esc(c.name||'')}" placeholder="Hemoglobin"></div><div><label>Standard code</label><input data-f="code" value="${esc(c.code||'')}" placeholder="LOINC if mapped"></div><div><label>Value</label><input data-f="value" value="${esc(c.value??'')}"></div><div><label>Unit</label><input data-f="unit" value="${esc(c.unit||'')}"></div><div><label>Ref. low</label><input data-f="low" value="${esc(c.low??'')}"></div><div><label>Ref. high</label><input data-f="high" value="${esc(c.high??'')}"></div><div><label>Flag</label><select data-f="flag">${['','N','L','H','Critical'].map(x=>`<option ${c.flag===x?'selected':''}>${x}</option>`).join('')}</select></div><button type="button" class="small-btn result-remove" onclick="this.closest('[data-result-row]').remove()">Remove</button></div>`}
window.appendResultRow=function(){document.getElementById('resultComponents')?.insertAdjacentHTML('beforeend',resultComponentRow({},Date.now()))};
window.openLabResultModal=function(id){
  if(!guard('labResult'))return;
  const o=db.labOrders.find(x=>x.id===id);if(!o)return;
  const rows=(o.resultComponents?.length?o.resultComponents:[{}]).map(resultComponentRow).join('');
  modal(`Laboratory Result · ${o.id}`,`<div class="summary-box"><div class="summary-row"><span>Patient</span><strong>${esc(patientName(o.patientId))}</strong>${patientMrnLine(o.patientId)}</div><div class="summary-row"><span>Tests</span><strong>${o.tests.map(esc).join(', ')}</strong></div></div><div class="section-head" style="margin-top:14px"><div><h3>Structured result components</h3><p class="muted">Optional standard code is intended for a validated LOINC mapping.</p></div><button type="button" class="small secondary" onclick="appendResultRow()">+ Component</button></div><div id="resultComponents" class="result-components">${rows}</div><div class="field" style="margin-top:14px"><label>Result summary / comment</label><textarea id="labResultNote" placeholder="Human-readable interpretation or note">${esc(o.resultNote||'')}</textarea></div><div class="notice blue" style="margin-top:12px">FHIR export uses each structured row as an Observation. Blank standard codes remain local/unmapped rather than being guessed.</div>`,async()=>{const comps=[...document.querySelectorAll('[data-result-row]')].map(row=>{const get=f=>row.querySelector(`[data-f="${f}"]`)?.value?.trim()||'';return {uuid:newUuid(),name:get('name'),codeSystem:get('code')?'http://loinc.org':'',code:get('code'),value:get('value'),unit:get('unit'),low:get('low'),high:get('high'),flag:get('flag')}}).filter(x=>x.name||x.value);const btn=document.getElementById('modalSave'),uid=currentStaffUserId(),role=activeRole;if(btn.disabled)return;btn.disabled=true;try{const saved=await window.ACCUBackend.updateLabWorkflow(o,'result','',v('labResultNote'),comps);if(uid!==currentStaffUserId()||role!==activeRole)return;mergeDiagnosticOrder(db.labOrders,saved);renderAll();if(btn.isConnected)closeModal();}catch(e){if(uid===currentStaffUserId()&&role===activeRole)alert(e.message||'Result not saved. Refresh orders and reopen.');}finally{if(btn.isConnected)btn.disabled=false;}},'Save Result');
};
window.openLabModal=function(){if(guard('createLab'))return openWalkInPackage('Laboratory');};
function labSuppliesTable(rows){
  return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Supply</th><th>Category</th><th>Supplier</th><th>Lot</th><th>Expiry</th><th>Stock</th><th>Reorder</th><th>Cost</th><th>Actions</th></tr></thead><tbody>${rows.map(i=>{const low=i.qty<=i.reorder;const exp=i.expiry&&daysUntil(i.expiry)<0;const soon=i.expiry&&daysUntil(i.expiry)>=0&&daysUntil(i.expiry)<=90;return `<tr><td data-label="Supply"><strong>${esc(i.name)}</strong><br><span class="muted">${esc(i.brand||'')} · ${esc(i.unit||'unit')}</span></td><td data-label="Category"><span class="badge blue">${esc(i.category||'Other')}</span></td><td data-label="Supplier">${esc(i.supplier||'—')}</td><td data-label="Lot">${esc(i.lot||'—')}</td><td data-label="Expiry">${i.expiry||'—'}</td><td data-label="Stock"><strong>${i.qty}</strong> ${esc(i.unit||'')}</td><td data-label="Reorder">${i.reorder}</td><td data-label="Cost">${money(i.cost)}</td><td data-label="Actions"><div class="inline-actions">${can('useLabSupply')?`<button class="small-btn" onclick="openLabSupplyMovement('${i.id}','use')">Use</button><button class="small secondary" onclick="openLabSupplyMovement('${i.id}','stockin')">+ Stock</button>`:''}${exp?'<span class="badge red">Expired</span>':low?'<span class="badge red">Low</span>':soon?'<span class="badge amber">Expiring</span>':'<span class="badge green">OK</span>'}</div></td></tr>`}).join('')||'<tr><td colspan="9" class="empty">No laboratory supplies yet.</td></tr>'}</tbody></table></div>`;
}
window.openLabSupplyModal=function(){
  if(!guard('addLabSupply'))return;
  modal('Add Laboratory Supply Batch',`<div class="form-grid">${field('Supply name','lsName')}${field('Category','lsCategory','select',['Reagent','Collection','Consumable','PPE','Cleaning','Other'])}${field('Brand / Manufacturer','lsBrand')}${field('Supplier','lsSupplier')}${field('Lot / Batch','lsLot')}${field('Unit','lsUnit','text','piece')}${field('Expiry','lsExpiry','date')}${field('Quantity','lsQty','number',0)}${field('Reorder level','lsReorder','number',10)}${field('Cost per unit','lsCost','number',0)}</div>`,()=>{const name=v('lsName');if(!name)return alert('Supply name is required.');{const id=`LS-${Date.now()}`;db.labSupplies.unshift({id,uuid:newUuid(),name,category:v('lsCategory'),brand:v('lsBrand'),supplier:v('lsSupplier'),lot:v('lsLot'),unit:v('lsUnit')||'unit',expiry:v('lsExpiry'),qty:+v('lsQty')||0,reorder:+v('lsReorder')||0,cost:+v('lsCost')||0});}save(`Added lab supply batch: ${name}`);closeModal()},'Add Supply');
};
window.openLabSupplyMovement=function(id,mode){
  if(!guard('useLabSupply'))return;const i=db.labSupplies.find(x=>x.id===id);if(!i)return;const use=mode==='use';
  modal(`${use?'Use':'Stock In'} · ${i.name}`,`<div class="summary-box"><div class="summary-row"><span>Current stock</span><strong>${i.qty} ${esc(i.unit||'')}</strong></div><div class="summary-row"><span>Lot</span><strong>${esc(i.lot||'—')}</strong></div></div><div class="form-grid" style="margin-top:14px">${field(use?'Quantity used':'Quantity received','lsMoveQty','number',1)}<div class="field full"><label>Note / purpose</label><input id="lsMoveNote" placeholder="e.g. CBC run, restock PO, damaged stock"></div></div>`,()=>{const qty=Math.max(0,Number(v('lsMoveQty')||0));if(!qty)return alert('Enter a quantity.');if(use&&qty>i.qty)return alert('Not enough stock.');i.qty+=use?-qty:qty;db.labSupplyMovements.unshift({id:`LSM-${Date.now()}`,supplyId:i.id,type:use?'Use':'Stock In',qty,date:new Date().toISOString(),note:v('lsMoveNote'),user:activeRole});save(`${use?'Used':'Stocked in'} ${qty} ${i.unit||'unit'} of ${i.name}`);closeModal()},use?'Record Usage':'Add Stock');
};


let radSearch='',radFilter='all';
const radReviewRoles=['Administrator','Radiologic Technologist','Radiologist'];
function radiologyReportAllowed(){return ['Administrator','Physician','Radiologist'].includes(activeRole);}
function radReviewOpenAllowed(o){return radReviewRoles.includes(activeRole)&&['Performed','For Reading','For Verification','Returned for Correction','Final'].includes(o.status);}
function filteredRadiologyOrders(){
 const q=radSearch.trim().toLowerCase();return roleVisibleRadiologyOrders(db.radiologyOrders).filter(o=>{
  const p=db.patients.find(x=>x.id===o.patientId);
  return (radFilter==='all'||(radFilter==='final'?o.status==='Final':radFilter==='review'?['For Reading','Performed','For Verification','Returned for Correction'].includes(o.status):o.status!=='Final'))&&(!q||[p?.name,p?.mrn,o.paperReference,o.id,o.orderedBy,o.status,...(o.tests||[])].join(' ').toLowerCase().includes(q));
 }).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||diagnosticCollator.compare(patientName(a.patientId),patientName(b.patientId)));
}
window.setRadFilter=function(k){radFilter=k;document.getElementById('radOrderList').innerHTML=radiologyTable(filteredRadiologyOrders());};
window.setRadSearch=function(q){radSearch=String(q||'');document.getElementById('radOrderList').innerHTML=radiologyTable(filteredRadiologyOrders());};
window.refreshRadiologyWorklist=async function(){
 const role=activeRole,uid=currentStaffUserId();if(!canView('radiology'))return;
 try{
  if(role==='Physician'){const fresh=scopePhysicianClinicalData(await window.ACCUBackend.loadPhysicianClinical());if(uid!==currentStaffUserId()||role!==activeRole)return;Object.assign(db,fresh);}
  else{const fresh=await window.ACCUBackend.loadRadiologyWorklist();if(uid!==currentStaffUserId()||role!==activeRole)return;db.radiologyOrders=fresh.orders;for(const p of fresh.patients)rememberPatient(p);}
  if(activeView==='radiology')renderRadiology();
 }catch(e){alert(e.message||'Unable to refresh radiology orders.');}
};
function renderRadiology(){
 const all=roleVisibleRadiologyOrders(db.radiologyOrders),review=all.filter(o=>['Performed','For Reading','For Verification','Returned for Correction'].includes(o.status));
 const add=can('createRadiology')?'<button class="secondary" onclick="printDiagnosticRequestForm(\'radiology\')">Print Request Checklist</button><button class="primary" onclick="openRadiologyModal()">+ Walk-in Request</button>':'';
 document.getElementById('radiology').innerHTML=`<div class="grid grid-3 kpi-strip">${stat('Open Orders',all.filter(o=>o.status!=='Final').length,'Not yet final')}${stat('For Reading / Review',review.length,'Awaiting interpretation or verification')}${stat('Final Today',all.filter(o=>o.status==='Final'&&String(o.reportDate||o.date).slice(0,10)===today()).length,'Reports completed')}</div><div class="section-head"><h2>${activeRole==='Physician'?'Radiology · My Patients':'Radiology Worklist'}</h2><div class="inline-actions">${add}<button class="secondary" onclick="refreshRadiologyWorklist()">Refresh orders</button></div></div><div class="toolbar"><input class="search-input" type="search" placeholder="Search patient, MRN, order, study or clinician" value="${esc(radSearch)}" oninput="setRadSearch(this.value)"><select aria-label="Radiology order filter" onchange="setRadFilter(this.value)">${[['all','All orders'],['open','Not final'],['review','Reading / verification'],['final','Final reports']].map(([k,l])=>`<option value="${k}" ${radFilter===k?'selected':''}>${l}</option>`).join('')}</select></div><div id="radOrderList">${radiologyTable(filteredRadiologyOrders())}</div>`;
}
function radiologyTable(rows){
 const showReport=radiologyReportAllowed(),actions=can('radiologyStatus')||showReport||radReviewRoles.includes(activeRole);
 const head=`<th>Order</th><th>Date</th><th>Patient</th><th>Study</th><th>Status</th>${showReport?'<th>Report</th>':''}${actions?'<th>Actions</th>':''}`;
 return `<div class="table-wrap"><table class="responsive-table"><thead><tr>${head}</tr></thead><tbody>${rows.map(o=>{
 const id=serviceIdArg(o.id),email=patientEmail(o.patientId),final=o.status==='Final',locked=final||['For Verification','Returned for Correction'].includes(o.status);
 return `<tr><td data-label="Order"><strong>${esc(o.paperReference||o.id)}</strong></td><td data-label="Date">${esc(o.date||'')}</td><td data-label="Patient"><strong>${esc(patientName(o.patientId))}</strong>${patientMrnLine(o.patientId)}${o.orderedBy?`<br><small>Requesting clinician: ${esc(o.orderedBy)}</small>`:''}</td><td data-label="Study">${[...(o.tests||[])].sort(diagnosticCollator.compare).map(t=>`<span class="badge blue">${esc(t)}</span>`).join(' ')}</td><td data-label="Status"><span class="badge ${final?'green':locked||['For Reading','Performed'].includes(o.status)?'amber':'blue'}">${esc(o.status)}</span>${electronicPaymentButton(o)}</td>${showReport?`<td data-label="Report">${final?esc(o.externalReportOnly?'Verified original PDF':o.impression||'Final report'):'Awaiting final report'}</td>`:''}${actions?`<td data-label="Actions"><div class="inline-actions">${resultFileButton('Radiology',o)}${can('radiologyStatus')&&!locked?radiologyStatusControl(o):''}${radReviewOpenAllowed(o)&&!final?`<button class="small-btn" onclick="openRadiologyReportModal(${id})">${activeRole==='Radiologic Technologist'?(o.status==='For Verification'?'View submission':'Encode transcript'):activeRole==='Radiologist'?'Review report':'Review status'}</button>`:''}${radReviewRoles.includes(activeRole)&&final&&!o.externalReportOnly?`<button class="small-btn" onclick="openRadiologyReportModal(${id})">Review History</button>`:''}${showReport&&final&&!o.externalReportOnly?`<button class="small-btn" onclick="openRadiologyViewModal(${id})">View Report</button><button class="small-btn" onclick="printFinalRadiologyReport(${id})">Print Report</button>`:''}${can('sendResultEmail')&&final&&email&&!o.hasReleasedReportFile?`<button class="small-btn" onclick="emailPatientResult('radiology',${id})">Email Report</button>`:''}</div></td>`:''}</tr>`;}).join('')||'<tr><td colspan="7" class="empty">No radiology orders.</td></tr>'}</tbody></table></div>`;
}
function radiologyStatusControl(o){return `<select class="small-select" aria-label="Radiology status" onchange="setRadiologyStatus(${serviceIdArg(o.id)},this.value)">${['Ordered','Scheduled','For Imaging','Performed','For Reading'].map(x=>`<option ${o.status===x?'selected':''}>${x}</option>`).join('')}</select>`;}
window.setRadiologyStatus=async function(id,status){
 if(!guard('radiologyStatus'))return;const o=db.radiologyOrders.find(x=>x.id===id),uid=currentStaffUserId(),role=activeRole;if(!o)return;
 try{const saved=await window.ACCUBackend.updateRadiologyStatus(o,status);if(uid!==currentStaffUserId()||role!==activeRole)return;mergeDiagnosticOrder(db.radiologyOrders,saved);renderAll();}
 catch(e){if(uid===currentStaffUserId()&&role===activeRole){alert(e.message||'Status not saved. Refresh orders.');renderRadiology();}}
};
window.openRadiologyModal=function(){if(guard('createRadiology'))return openWalkInPackage('Radiology');};
window.printFinalRadiologyReport=async function(id){
 if(!radiologyReportAllowed())return;const uid=currentStaffUserId(),role=activeRole,w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print.');
 w.document.write('<p>Loading final radiology report…</p>');try{const record=await window.ACCUBackend.loadFinalRadiologyPrint(id);if(uid!==currentStaffUserId()||role!==activeRole){w.close();return;}clinicalPrintDocument(record,'rad',id,w);}catch(e){w.close();alert(e.message||'Unable to print final report.');}
};
window.openRadiologyViewModal=async function(id){
 if(!radiologyReportAllowed())return;const uid=currentStaffUserId(),role=activeRole;
 try{const record=await window.ACCUBackend.loadFinalRadiologyPrint(id);if(uid!==currentStaffUserId()||role!==activeRole)return;modal('Final Radiology Report',`<div class="summary-box"><strong>${esc(record.patient.name||'Patient')}</strong><br>${esc(record.patient.mrn||'MRN unavailable')}</div>`+emrRadResults(record.rads,true)+`<button class="secondary" onclick="printFinalRadiologyReport(${serviceIdArg(id)})">Print / Save as PDF</button>`,null,'Close');}catch(e){alert(e.message||'Final report unavailable.');}
};
window.openRadiologyReportModal=async function(id){
 if(!radReviewRoles.includes(activeRole))return;const uid=currentStaffUserId(),role=activeRole;
 modal('Radiology Review','<div class="empty">Loading current report…</div>',null,'Close');const loading=document.querySelector('#modalRoot .modal');
 try{
  const record=await window.ACCUBackend.loadRadiologyReview(id);if(uid!==currentStaffUserId()||role!==activeRole||loading!==document.querySelector('#modalRoot .modal'))return;
  const o=record.order,dr=record.draft||{},state=dr.state||'Not submitted',isTech=role==='Radiologic Technologist',reviewer=role==='Radiologist';
  const canSubmit=isTech&&['Performed','For Reading','Returned for Correction'].includes(o.status)&&(!dr.state||dr.state==='Returned for Correction');
  const canVerify=reviewer&&['Performed','For Reading','For Verification'].includes(o.status)&&(!dr.state||dr.state==='Pending Verification');
  const header=`<div class="summary-box"><strong>${esc(patientName(o.patientId))}</strong>${patientMrnLine(o.patientId)}<p>${esc((o.tests||[]).join(', '))} · ${esc(o.paperReference||o.id)}</p><p>${esc(o.status)} · ${esc(state)}</p>${dr.encoded_by_name?`<small>Transcribed by ${esc(dr.encoded_by_name)} · ${esc(dr.encoded_at||'')}</small>`:''}${dr.reviewed_by_name?`<br><small>Reviewed by ${esc(dr.reviewed_by_name)} · ${esc(dr.reviewed_at||'')}</small>`:''}</div>`;
  const history=(record.history||[]).length?`<details style="margin:10px 0"><summary>Review activity</summary>${record.history.map(e=>`<p><small>Revision ${esc(e.revision)} · ${esc(e.action)} · ${esc(e.actor_name)} · ${esc(e.created_at)}</small></p>`).join('')}</details>`:'';
  const reason=dr.return_reason?`<div class="notice amber"><strong>Correction note:</strong> ${esc(dr.return_reason)}</div>`:'';
  const textArea=(label,id,value,max)=>`<div class="field"><label for="${id}">${esc(label)}</label><textarea id="${id}" maxlength="${max}" rows="4">${esc(value||'')}</textarea></div>`;
  const readOnly=`<div class="card" style="box-shadow:none"><p><strong>Technical notes</strong></p><p style="white-space:pre-wrap">${esc(dr.technical_notes||'—')}</p><p>Source interpreting physician: ${esc(dr.source_physician||'—')}</p><p><strong>Findings</strong></p><p style="white-space:pre-wrap">${esc(dr.findings||'—')}</p><p><strong>Impression</strong></p><p style="white-space:pre-wrap">${esc(dr.impression||'—')}</p></div>`;
  if(!canSubmit&&!canVerify){modal('Radiology Review · '+state,header+reason+history+'<div class="notice blue">Not editable here. Only a Radiologist can verify the report. Unverified text must not be released.</div>'+readOnly,null,'Close');return;}
  const confirmText=canSubmit?'I transcribed the report supplied by the listed interpreting physician; I did not independently interpret the images.':'I personally reviewed the relevant images and report and authorize this final interpretation.';
  const form=header+reason+history+(canSubmit?`<div class="notice blue">Transcribe only physician-supplied findings and impression. No independent RadTech diagnosis. Technical notes are separate.</div>${field('Source interpreting physician','radSource','text',dr.source_physician||'')}${textArea('Technical notes (positioning, image quality, procedure)','radTech',dr.technical_notes,10000)}`:`<div class="notice blue">Review the actual images using the clinic’s approved imaging viewer before verifying. Draft source: ${esc(dr.source_physician||'Direct radiologist interpretation')}. Technical notes: ${esc(dr.technical_notes||'—')}</div>`)+textArea(canSubmit?'Transcribed findings':'Findings','radFindings',dr.findings,20000)+textArea(canSubmit?'Transcribed impression':'Final impression','radImpression',dr.impression,20000)+(canVerify?field('Your PRC license number (declared)','radLicense','text',''):'')+`<label style="display:flex;gap:8px;margin:12px 0"><input type="checkbox" id="radReviewConfirmed" style="width:auto;min-height:0">${esc(confirmText)}</label>`+(canVerify&&dr.state==='Pending Verification'?'<div class="field"><label>Reason to return for correction</label><textarea id="radReturnReason" maxlength="2000"></textarea></div><button type="button" class="secondary" id="radReturn">Return for Correction</button>':'');
  let busy=false;
  async function commit(action){
   if(busy||role!==activeRole||uid!==currentStaffUserId())return;
   const payload={technicalNotes:canSubmit?v('radTech'):dr.technical_notes||'',sourcePhysician:canSubmit?v('radSource'):dr.source_physician||'',findings:v('radFindings'),impression:v('radImpression'),license:canVerify?v('radLicense'):'',reason:action==='return'?v('radReturnReason'):'',confirmed:!!document.getElementById('radReviewConfirmed')?.checked};
   if(action==='return'?!payload.reason.trim():!payload.confirmed||(canSubmit?(!payload.sourcePhysician.trim()||(!payload.findings.trim()&&!payload.impression.trim())):(!payload.impression.trim()||!payload.license.trim())))return alert(action==='return'?'Enter a reason to return the report.':'Complete the required fields and confirmation.');
   if(action==='verify'&&!confirm('Finalize and release this verified report? It will be locked.'))return;
   busy=true;const saveBtn=document.getElementById('modalSave'),returnBtn=document.getElementById('radReturn');if(saveBtn)saveBtn.disabled=true;if(returnBtn)returnBtn.disabled=true;
   try{const saved=await window.ACCUBackend.saveRadiologyReview(o,dr,action,payload);if(uid!==currentStaffUserId()||role!==activeRole)return;mergeDiagnosticOrder(db.radiologyOrders,saved.order);renderAll();if(saveBtn?.isConnected)closeModal();alert(action==='verify'?'Verified final report released.':action==='submit'?'Transcribed report submitted for verification.':'Report returned for correction.');}
   catch(e){if(uid===currentStaffUserId()&&role===activeRole)alert(e.message||'Report not saved. Refresh and reopen.');}
   finally{busy=false;if(saveBtn?.isConnected)saveBtn.disabled=false;if(returnBtn?.isConnected)returnBtn.disabled=false;}
  }
  modal(canSubmit?'Encode Physician-supplied Report':'Verify Radiology Report',form,()=>commit(canSubmit?'submit':'verify'),canSubmit?'Submit for Verification':'Verify & Finalize');
  document.getElementById('radReturn')?.addEventListener('click',()=>commit('return'));
 }catch(e){if(loading===document.querySelector('#modalRoot .modal'))modal('Radiology Review',esc(e.message||'Unable to load report.'),null,'Close');}
};


const INVENTORY_FILTERS=[['all','All products'],['expired','Expired'],['soon','Expires within 90 days'],['out','Out of stock'],['reorder','Reorder'],['noPrice','No selling price']];
function productSort(a,b){return diagnosticCollator.compare(pharmacyProductName(a),pharmacyProductName(b))||diagnosticCollator.compare(a.brand||'',b.brand||'')||String(a.expiry||'9999').localeCompare(String(b.expiry||'9999'))||diagnosticCollator.compare(String(a.id||''),String(b.id||''));}
function missingSellingPrice(p){return p.sell===null||p.sell===undefined||String(p.sell).trim()===''||!Number.isFinite(Number(p.sell))||Number(p.sell)<=0;}
function inventoryMatches(p,key){const d=daysUntil(p.expiry),qty=Number(p.qty),threshold=Number(p.reorder);switch(key){case 'expired':return Number.isFinite(d)&&d<0;case 'soon':return Number.isFinite(d)&&d>=0&&d<=90;case 'out':return Number.isFinite(qty)&&qty<=0;case 'reorder':return Number.isFinite(qty)&&Number.isFinite(threshold)&&p.reorder!==null&&p.reorder!==undefined&&String(p.reorder).trim()!==''&&qty<=threshold;case 'noPrice':return missingSellingPrice(p);default:return true;}}
function inventoryFilterBar(rows){return '<div class="inline-actions" style="flex-wrap:wrap;gap:8px;margin:10px 0">'+INVENTORY_FILTERS.map(([key,label])=>`<button type="button" class="${inventoryFilter===key?'primary':'secondary'}" aria-pressed="${inventoryFilter===key}" onclick="setInventoryFilter('${key}')">${label} (${rows.filter(p=>inventoryMatches(p,key)).length})</button>`).join('')+'</div><p class="muted">Counts by stock record / batch. Reorder includes out of stock when at or below the configured threshold; no price includes zero and blank prices for review.</p>';}
window.setInventoryFilter=function(key){if(!INVENTORY_FILTERS.some(x=>x[0]===key))return;inventoryFilter=key;renderPharmacy();};
function inventoryStatus(p){const flags=[['expired','Expired','red'],['soon','Expires ≤90 days','amber'],['out','Out of stock','red'],['reorder','Reorder','amber'],['noPrice','No price','amber']].filter(([key])=>inventoryMatches(p,key));return flags.length?flags.map(([,label,color])=>`<span class="badge ${color}">${label}</span>`).join(' '):'<span class="badge green">OK</span>';}
function renderPharmacy(){
  const tabs=`<div class="subtabs"><button class="subtab ${pharmacyActiveTab==='inventory'?'active':''}" onclick="setPharmacyTab('inventory')">Products & Inventory</button>${accuBarcodeRole()?`<button class="subtab ${pharmacyActiveTab==='barcodes'?'active':''}" onclick="setPharmacyTab('barcodes')">Barcode Management</button>`:''}${accuBarcodeRole()?`<button class="subtab ${pharmacyActiveTab==='deleted'?'active':''}" onclick="setPharmacyTab('deleted')">Recently Deleted</button>`:''}<button class="subtab ${pharmacyActiveTab==='returns'?'active':''}" onclick="setPharmacyTab('returns')">Returns & Adjustments</button><button class="subtab ${pharmacyActiveTab==='online'?'active':''}" onclick="setPharmacyTab('online')">Online Orders</button></div>`;
  const target=document.getElementById('pharmacy');
  if(pharmacyActiveTab==='deleted'){renderPharmacyArchive(target,tabs);return;}
  if(pharmacyActiveTab==='barcodes'){accuRenderBarcodeManager(target,tabs);return;}
  if(pharmacyActiveTab==='returns'){
    const returns=db.pharmacyReturns||[];
    const refunded=returns.reduce((a,b)=>a+Number(b.refundAmount||0),0);
    target.innerHTML=`${tabs}<div class="grid grid-3 kpi-strip">${stat('Return Records',returns.length,'Documented pharmacy returns')}${stat('Financial Adjustments',money(refunded),'Refund / store-credit value')}${stat('Restocked Units',returns.filter(r=>r.restock).reduce((a,b)=>a+Number(b.qty||0),0),'Returned to saleable inventory')}</div><div class="section-head"><div><h2>Pharmacy Returns</h2></div>${can('pharmacyReturn')?'<button class="primary" onclick="openPharmacyReturnModal()">+ Process Return</button>':''}</div>${pharmacyReturnsTable(returns)}`;
    return;
  }
  if(pharmacyActiveTab==='online'){
    const orders=db.onlineOrders||[];
    const active=orders.filter(o=>!['Completed','Cancelled'].includes(o.status));
    const rx=active.filter(o=>o.requiresPrescriptionReview&&!o.rxApproved).length;
    target.innerHTML=`${tabs}<div class="grid grid-3 kpi-strip">${stat('Active Online Orders',active.length,'Awaiting fulfillment')}${stat('Prescription Review',rx,'Requires pharmacist approval')}${stat('Completed',orders.filter(o=>o.status==='Completed').length,'Storefront orders completed')}</div><div class="section-head"><div><h2>Online Store Orders</h2></div><div class="inline-actions"><button class="secondary" onclick="refreshOnlineOrders()">Refresh Orders</button><a class="secondary button-link" href="store.html" target="_blank" rel="noopener">Open Public Store ↗</a></div></div>${onlineOrdersTable(orders)}`;
    return;
  }
  const add=can('addMedicine')?'<button class="primary" onclick="openMedicineModal()">+ Add Pharmacy Product</button>':'';
  const q=pharmacySearch.trim().toLowerCase();
  const rows=db.inventory.filter(i=>inventoryMatches(i,inventoryFilter)&&(!q||[i.productName,i.generic,i.brand,i.category,i.strength,i.form,i.batch,i.sku,i.barcode,i.supplier].join(' ').toLowerCase().includes(q))).sort(productSort);
  const showCost=activeRole==='Administrator'||activeRole==='Pharmacist';
  const costHead=showCost?'<th>Cost</th>':'';
  const tableCols=showCost?11:10;
  target.innerHTML=`${tabs}<div class="section-head"><div><h2>Pharmacy Products & Inventory</h2></div><div class="toolbar"><input class="search-input" value="${esc(pharmacySearch)}" placeholder="Search product, generic, brand, category, SKU, batch…" oninput="setPharmacySearch(this.value)">${add}</div></div>${inventoryFilterBar(db.inventory)}<div class="muted" style="margin:6px 0">${rows.length} matching stock records · A–Z</div><div class="table-wrap"><table class="responsive-table"><thead><tr><th>Product</th><th>Type / Category</th><th>Batch / SKU</th><th>Supplier</th><th>Expiry</th><th>Stock</th>${costHead}<th>Selling Price</th><th>Online</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows.map(i=>{const days=i.expiry?daysUntil(i.expiry):9999;const low=i.qty<=i.reorder;const exp=i.expiry&&days<0;const soon=i.expiry&&days>=0&&days<=90;const costCell=showCost?`<td data-label="Cost">${money(i.cost)}</td>`:'';return `<tr><td data-label="Product"><strong>${esc(pharmacyProductName(i))}</strong><br><span class="muted">${esc(pharmacyProductMeta(i)||'—')}</span></td><td data-label="Type / Category"><span class="badge ${isMedicineProduct(i)?'blue':'green'}">${esc(i.productType||'Medicine')}</span><br><span class="muted">${esc(i.category||'—')}</span></td><td data-label="Batch / SKU">${esc(i.batch||i.sku||i.barcode||'—')}</td><td data-label="Supplier">${esc(i.supplier||'—')}</td><td data-label="Expiry">${i.expiry||'—'}</td><td data-label="Stock">${i.qty}<br><span class="muted">Reorder ${i.reorder}</span></td>${costCell}<td data-label="Selling Price">${missingSellingPrice(i)?'<span class="badge amber">Needs price</span>':money(i.sell)}</td><td data-label="Online">${i.onlineEnabled?`<span class="badge green">Published</span>${i.prescriptionRequired?'<br><span class="badge amber">Rx review</span>':''}`:'<span class="muted">Not listed</span>'}</td><td data-label="Status">${inventoryStatus(i)}</td><td data-label="Action">${can('addMedicine')?`<button class="small-btn" onclick="openMedicineModal('${i.id}')">Edit</button>${accuBarcodeRole()?` <button class="small-btn" style="color:#b42318" data-archive-id="${esc(i.id)}" onclick="openPharmacyArchiveModal(this.dataset.archiveId,false)">Delete</button>`:''}`:'—'}</td></tr>`}).join('')||`<tr><td colspan="${tableCols}" class="empty">No pharmacy products match your search.</td></tr>`}</tbody></table></div>`;
}
window.setPharmacyTab=function(tab){pharmacyActiveTab=tab;showView('pharmacy');renderPharmacy();if(tab==='online')refreshOnlineOrders();if(tab==='barcodes')accuBarcodeRefresh();if(tab==='deleted')refreshPharmacyArchive()};

function renderPharmacyArchive(target,tabs){
  if(!accuBarcodeRole()){target.innerHTML=tabs;return;}
  const q=pharmacyArchiveQuery.toLowerCase();
  const rows=pharmacyArchiveRows.filter(r=>!q||[pharmacyProductName(r.data),r.data.brand,r.data.batch,r.data.barcode,r.archived_reason,r.archived_by_name].join(' ').toLowerCase().includes(q)).sort((a,b)=>productSort(a.data,b.data));
  target.innerHTML=`${tabs}<div class="section-head"><div><h2>Recently Deleted</h2><p class="muted">Archived stock records are retained until restored. No automatic permanent deletion.</p></div><button class="secondary" onclick="refreshPharmacyArchive()" ${pharmacyArchiveLoading||pharmacyArchiveBusy?'disabled':''}>Refresh</button></div><div class="notice blue">Archived products are unavailable for sales, barcode scanning and online orders. Existing transactions remain on file. Restore and verify physical stock before selling again.</div><div class="toolbar"><input id="pharmacyArchiveSearch" class="search-input" value="${esc(pharmacyArchiveQuery)}" placeholder="Search deleted product, batch, barcode or reason" oninput="setPharmacyArchiveSearch(this.value)"></div>${pharmacyArchiveError?`<div class="notice" role="alert">${esc(pharmacyArchiveError)}</div>`:''}${pharmacyArchiveLoading?'<p>Loading archived records…</p>':`<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Product / Batch</th><th>Barcode</th><th>Stock at deletion</th><th>Deleted at / by</th><th>Reason</th><th>Action</th></tr></thead><tbody>${rows.map(r=>`<tr><td data-label="Product"><strong>${esc(pharmacyProductName(r.data))}</strong><br>${esc(r.data.brand||'')} · ${esc(r.data.batch||'No batch')}</td><td data-label="Barcode">${esc(r.data.barcode||'—')}</td><td data-label="Stock">${esc(r.data.qty??0)}</td><td data-label="Deleted">${esc(new Date(r.archived_at).toLocaleString('en-PH'))}<br>${esc(r.archived_by_name||'Staff account')}</td><td data-label="Reason">${esc(r.archived_reason||'—')}</td><td data-label="Action"><button class="small-btn" data-archive-id="${esc(r.local_id)}" onclick="openPharmacyArchiveModal(this.dataset.archiveId,true)" ${pharmacyArchiveBusy?'disabled':''}>Restore</button></td></tr>`).join('')||'<tr><td colspan="6" class="empty">No matching deleted records.</td></tr>'}</tbody></table></div>`}`;
}
window.setPharmacyArchiveSearch=function(value){pharmacyArchiveQuery=value;renderPharmacy();const el=document.getElementById('pharmacyArchiveSearch');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}};
window.refreshPharmacyArchive=async function(){
  if(!accuBarcodeRole()||pharmacyArchiveLoading)return;
  pharmacyArchiveLoading=true;pharmacyArchiveError='';pharmacyArchiveRows=[];renderPharmacy();
  try{pharmacyArchiveRows=await window.ACCUBackend.listArchivedPharmacy();}catch(e){pharmacyArchiveError=e.message||'Unable to load archived records.';}finally{pharmacyArchiveLoading=false;if(pharmacyActiveTab==='deleted')renderPharmacy();}
};
window.openPharmacyArchiveModal=function(id,restore){
  if(!accuBarcodeRole()||pharmacyArchiveBusy)return;
  const p=restore?pharmacyArchiveRows.find(r=>r.local_id===id)?.data:db.inventory.find(x=>x.id===id);if(!p)return alert('Record not found. Refresh inventory first.');
  if(!restore&&cart.some(x=>x.kind==='Pharmacy'&&x.refId===id))return alert('Remove this batch from the current cart before deleting.');
  const qty=Number(p.qty||0);
  modal(restore?'Restore Pharmacy Product':'Delete Pharmacy Product',`<p><strong>${esc(pharmacyProductName(p))}</strong> · Batch ${esc(p.batch||'—')}</p><p>Barcode: ${esc(p.barcode||'—')} · Stock: ${esc(qty)}</p>${restore?'<div class="notice blue">The same record, barcode and stock quantity will return to inventory. Verify physical stock and expiry before selling. Online listing stays disabled until you publish it again.</div>':`<div class="notice ${qty>0?'':'blue'}">${qty>0?'This record still has stock. Reconcile the physical stock before proceeding. ':''}This is a recoverable deletion, not a stock disposal or refund. The record and past transactions are retained.</div><div class="field"><label>Reason for deletion (required)</label><textarea id="pharmacyArchiveReason" maxlength="500" placeholder="Duplicate encoding, incorrect batch, discontinued product…"></textarea></div>`}<p id="pharmacyArchiveModalError" role="alert"></p>`,async()=>{
    if(pharmacyArchiveBusy)return;const reason=restore?'':v('pharmacyArchiveReason'),err=document.getElementById('pharmacyArchiveModalError'),btn=document.getElementById('modalSave');
    if(!restore&&!reason){err.textContent='Enter a reason for deletion.';return;}
    pharmacyArchiveBusy=true;btn.disabled=true;
    try{const r=await window.ACCUBackend.archivePharmacyProduct(id,restore,reason);
      db.inventory=await window.ACCUBackend.refreshOpsInventory();
      if(typeof accuBarcodeState!=='undefined'){accuBarcodeState.rows=accuBarcodeState.rows.filter(x=>x.id!==id);accuBarcodeState.selected.delete(id);accuBarcodeState.loaded=false;}
      closeModal();pharmacyActiveTab=restore?'inventory':'deleted';renderAll();updateRoleUI();if(!restore)await refreshPharmacyArchive();
    }catch(e){const el=document.getElementById('pharmacyArchiveModalError');if(el)el.textContent=e.message||'Operation failed.';else alert(e.message||'Refresh inventory to check the operation.');}finally{pharmacyArchiveBusy=false;if(btn.isConnected)btn.disabled=false;renderPharmacy();}
  },restore?'Restore Product':'Move to Recently Deleted');
};
window.refreshOnlineOrders=async function(){if(!window.ACCUBackend?.configured)return;try{const fresh=await window.ACCUBackend.refreshPharmacyState();db.inventory=fresh.inventory;db.onlineOrders=fresh.onlineOrders;renderPharmacy();updateRoleUI()}catch(e){console.error(e);alert(e.message||'Unable to refresh online orders.')}};
window.setPharmacySearch=function(value){pharmacySearch=value;renderPharmacy();const el=document.querySelector('#pharmacy .search-input');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}};
window.openMedicineModal=function(id=''){
  if(!guard('addMedicine'))return;const existing=id?db.inventory.find(x=>x.id===id):null,type=existing?.productType||'Medicine';
  modal(existing?'Edit Pharmacy Product':'Add Pharmacy Product',`<div class="form-grid"><div class="field"><label>Product type</label><select id="mProductType"><option ${type==='Medicine'?'selected':''}>Medicine</option><option ${type==='Vaccine'?'selected':''}>Vaccine</option><option ${type==='Merchandise'?'selected':''}>Merchandise</option></select></div>${field('Category','mCategory','text',existing?.category||(type==='Vaccine'?'Vaccines':'Medicine'))}${field('Product / display name','mProductName','text',existing?.productName||'')}${field('Generic name','mGeneric','text',existing?.generic||'')}${field('Brand name','mBrand','text',existing?.brand||'')}${field('Strength','mStrength','text',existing?.strength||'')}${field('Dosage form / presentation','mForm','text',existing?.form||'')}${field('Batch / Lot','mBatch','text',existing?.batch||'')}${field('SKU','mSku','text',existing?.sku||'')}${existing?`<div class="field"><label>Barcode</label><input id="mBarcode" readonly value="${esc(existing.barcode||'')}"><small class="muted">Change in Barcode Management.</small></div>`:field('Barcode','mBarcode','text','')}${field('Supplier','mSupplier','text',existing?.supplier||'')}${field('Expiry','mExpiry','date',existing?.expiry||'')}${field('Quantity','mQty','number',existing?.qty??0)}${field('Reorder level','mReorder','number',existing?.reorder??20)}${field('Cost per unit','mCost','number',existing?.cost??0)}${field('Selling price','mSell','number',existing?.sell??0)}${field('Storage requirement (vaccine)','mStorage','text',existing?.storageRequirement||'')}${field('Route (vaccine)','mRoute','text',existing?.route||'')}<div class="field"><label>Prescription required?</label><select id="mRx"><option value="no" ${!existing?.prescriptionRequired?'selected':''}>No</option><option value="yes" ${existing?.prescriptionRequired?'selected':''}>Yes</option></select></div><div class="field"><label>Online store</label><select id="mOnline"><option value="no" ${!existing?.onlineEnabled?'selected':''}>Not published</option><option value="yes" ${existing?.onlineEnabled?'selected':''}>Publish online</option></select></div><div class="field full"><label>Online description</label><textarea id="mDescription">${esc(existing?.onlineDescription||'')}</textarea></div><div class="field full"><label>Product image URL</label><input id="mImageUrl" type="url" value="${esc(existing?.imageUrl||'')}"></div></div>`,()=>{const productType=v('mProductType')||'Medicine',generic=v('mGeneric'),productName=v('mProductName')||(['Medicine','Vaccine'].includes(productType)?`${generic} ${v('mStrength')}`.trim():v('mBrand'));if(['Medicine','Vaccine'].includes(productType)&&!generic)return alert('Generic / vaccine name is required.');if(!productName)return alert('Product/display name is required.');const proposedBarcode=accuBarcodeValue({barcode:v('mBarcode')});if(!existing&&proposedBarcode&&(!accuBarcodeValid(proposedBarcode)||accuBarcodeReserved(proposedBarcode)||db.inventory.some(p=>accuBarcodeValue(p)===proposedBarcode)))return alert('Invalid, reserved or duplicate barcode. Use Barcode Management to generate internal codes.');const values={productType,productName,category:v('mCategory')||(productType==='Vaccine'?'Vaccines':productType==='Medicine'?'Medicine':'General Merchandise'),generic,brand:v('mBrand'),strength:v('mStrength'),form:v('mForm'),batch:v('mBatch'),sku:v('mSku'),barcode:existing?accuBarcodeRaw(existing):proposedBarcode,supplier:v('mSupplier'),expiry:v('mExpiry'),qty:+v('mQty')||0,reorder:+v('mReorder')||0,cost:+v('mCost')||0,sell:+v('mSell')||0,storageRequirement:v('mStorage')||(productType==='Vaccine'?'2–8°C':''),route:v('mRoute'),prescriptionRequired:v('mRx')==='yes',onlineEnabled:v('mOnline')==='yes',onlineDescription:v('mDescription'),imageUrl:v('mImageUrl')};if(existing){Object.assign(existing,values);save(`Updated pharmacy product: ${productName}`)}else{const pid=`PRD-${Date.now()}`;db.inventory.push({id:pid,uuid:newUuid(),localCode:pid,taxClass:'Unclassified',standardCodeSystem:'',standardCode:'',...values});save(`Added pharmacy product: ${productName}`)}closeModal()},existing?'Save Changes':'Add Product');
};
function onlineOrdersTable(rows){
  const sorted=[...rows].sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Fulfillment</th><th>Total</th><th>Rx</th><th>Status</th><th>Actions</th></tr></thead><tbody>${sorted.map(o=>`<tr><td data-label="Order"><strong>${esc(o.id)}</strong><br><span class="muted">${o.createdAt?new Date(o.createdAt).toLocaleString('en-PH'):''}</span></td><td data-label="Customer"><strong>${esc(o.customer?.name||'')}</strong><br><span class="muted">${esc(o.customer?.mobile||'')}</span></td><td data-label="Items">${(o.items||[]).map(i=>`${esc(i.name)} ×${i.qty}`).join('<br>')}</td><td data-label="Fulfillment">${esc(o.fulfillment||'Pickup')}<br><span class="muted">${esc(o.paymentMethod||'')}</span></td><td data-label="Total"><strong>${money(o.total)}</strong></td><td data-label="Rx">${o.requiresPrescriptionReview?(o.rxApproved?'<span class="badge green">Approved</span>':'<span class="badge amber">Review required</span>'):'<span class="muted">Not required</span>'}</td><td data-label="Status"><span class="badge ${o.status==='Completed'?'green':o.status==='Cancelled'?'red':o.status==='Received'?'blue':'amber'}">${esc(o.status||'Received')}</span></td><td data-label="Actions"><div class="inline-actions">${can('approveRxOrder')&&o.requiresPrescriptionReview&&!o.rxApproved?`<button class="small-btn" onclick="approveOnlineOrderRx('${o.id}')">Approve Rx</button>`:''}${can('onlineOrderStatus')?onlineOrderStatusControl(o):''}</div></td></tr>`).join('')||'<tr><td colspan="8" class="empty">No online orders yet.</td></tr>'}</tbody></table></div>`;
}
function onlineOrderStatusControl(o){
  const blocked=o.requiresPrescriptionReview&&!o.rxApproved;
  const statuses=blocked?['Received','Cancelled']:['Received','Preparing','Ready for Pickup','Out for Delivery','Completed','Cancelled'];
  return `<select class="small-select" onchange="setOnlineOrderStatus('${o.id}',this.value)">${statuses.map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select>`;
}
window.setOnlineOrderStatus=async function(id,status){
  if(!guard('onlineOrderStatus'))return;const o=db.onlineOrders.find(x=>x.id===id);if(!o)return;
  if(o.requiresPrescriptionReview&&!o.rxApproved&&!['Received','Cancelled'].includes(status))return alert('A pharmacist must approve the prescription before this order can move to fulfillment.');
  try{await window.ACCUBackend.updateOnlineOrderState(id,status,null);const fresh=await window.ACCUBackend.refreshPharmacyState();db.inventory=fresh.inventory;db.onlineOrders=fresh.onlineOrders;db.audit.unshift({ts:new Date().toISOString(),user:activeRole,action:`Online order ${id} changed to ${status}`});renderAll();updateRoleUI()}catch(e){alert(e.message||'Unable to update order.');renderPharmacy()}
};
window.approveOnlineOrderRx=async function(id){
  if(!guard('approveRxOrder'))return;const o=db.onlineOrders.find(x=>x.id===id);if(!o)return;if(!confirm('Confirm that an authorized pharmacist has reviewed the prescription requirement for this order?'))return;
  try{await window.ACCUBackend.updateOnlineOrderState(id,o.status||'Received',true);const fresh=await window.ACCUBackend.refreshPharmacyState();db.inventory=fresh.inventory;db.onlineOrders=fresh.onlineOrders;db.audit.unshift({ts:new Date().toISOString(),user:activeRole,action:`Approved prescription review for online order ${id}`});renderAll();updateRoleUI()}catch(e){alert(e.message||'Unable to approve prescription review.');renderPharmacy()}
};



function returnedQtyFor(txnId,refId){return (db.pharmacyReturns||[]).filter(r=>r.transactionId===txnId&&r.refId===refId).reduce((a,b)=>a+Number(b.qty||0),0)}
function pharmacyReturnsTable(rows){return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Return Ref.</th><th>Date</th><th>Transaction</th><th>Product</th><th>Qty</th><th>Reason</th><th>Disposition</th><th>Financial Adjustment</th><th>Processed By</th></tr></thead><tbody>${rows.map(r=>`<tr><td data-label="Return Ref."><strong>${esc(r.id)}</strong></td><td data-label="Date">${new Date(r.createdAt).toLocaleString('en-PH')}</td><td data-label="Transaction">${esc(r.officialInvoiceRef||r.transactionId)}</td><td data-label="Product">${esc(r.itemName)}</td><td data-label="Qty">${r.qty}</td><td data-label="Reason">${esc(r.reason)}</td><td data-label="Disposition"><span class="badge ${r.restock?'green':'amber'}">${esc(r.disposition)}</span></td><td data-label="Financial">${r.financialAction==='No Refund'?esc(r.financialAction):`${esc(r.financialAction)} · ${money(r.refundAmount)}`}</td><td data-label="Processed By">${esc(r.operator||'—')}</td></tr>`).join('')||'<tr><td colspan="9" class="empty">No pharmacy returns recorded.</td></tr>'}</tbody></table></div>`}
function returnEligibleTransactions(){return db.transactions.filter(t=>t.entity==='pharmacy'&&(t.items||[]).some(i=>Number(i.qty||0)>returnedQtyFor(t.id,i.refId||i.ref)))}
window.populateReturnItems=function(){const txn=db.transactions.find(t=>t.id===v('retTxn'));const sel=document.getElementById('retItem');if(!sel)return;sel.innerHTML=txn?(txn.items||[]).map((i,idx)=>{const ref=i.refId||i.ref;const left=Math.max(0,Number(i.qty||0)-returnedQtyFor(txn.id,ref));return left?`<option value="${idx}">${esc(i.name)} · ${left} returnable</option>`:''}).join(''):'';updateReturnPreview()};
window.updateReturnPreview=function(){const txn=db.transactions.find(t=>t.id===v('retTxn'));const idx=Number(v('retItem')||0);const line=txn?.items?.[idx];const qty=Math.max(1,Number(v('retQty')||1));if(!txn||!line)return;const factor=Number(txn.subtotal||0)>0?Number(txn.total||0)/Number(txn.subtotal||1):1;const suggested=+(Number(line.price||0)*qty*factor).toFixed(2);const el=document.getElementById('retRefund');if(el&&!el.dataset.touched)el.value=suggested.toFixed(2);const left=Math.max(0,Number(line.qty||0)-returnedQtyFor(txn.id,line.refId||line.ref));const max=document.getElementById('retMax');if(max)max.textContent=`Maximum returnable: ${left}`};
window.openPharmacyReturnModal=function(transactionId=''){
  if(!guard('pharmacyReturn'))return;const eligible=returnEligibleTransactions();if(!eligible.length)return alert('No pharmacy transaction currently has returnable items.');
  const chosen=eligible.find(t=>t.id===transactionId)||eligible[0];
  modal('Process Pharmacy Return',`<div class="notice blue">Link every return to the original pharmacy transaction. Only restore stock when the returned product is verified as saleable under pharmacy policy. This internal return record does not replace any accounting or tax document required by the clinic's procedures.</div><div class="form-grid" style="margin-top:14px"><div class="field full"><label>Original pharmacy transaction</label><select id="retTxn" onchange="populateReturnItems()">${eligible.map(t=>`<option value="${t.id}" ${chosen.id===t.id?'selected':''}>${esc(t.officialInvoiceRef||t.id)} · ${esc(t.buyerName||patientName(t.patientId))} · ${money(t.total)}</option>`).join('')}</select></div><div class="field full"><label>Product</label><select id="retItem" onchange="updateReturnPreview()"></select><small id="retMax" class="muted"></small></div>${field('Quantity to return','retQty','number',1)}<div class="field"><label>Financial action</label><select id="retFinancial" onchange="updateReturnPreview()"><option>Refund</option><option>Store Credit</option><option>No Refund</option></select></div><div class="field"><label>Refund / credit amount</label><input id="retRefund" type="number" min="0" step="0.01" oninput="this.dataset.touched='1'"></div><div class="field"><label>Refund payment method (if refund)</label><select id="retRefundMethod"><option>Cash</option><option>GCash / Maya Reversal</option><option>Bank Transfer</option><option>Original Payment Method</option><option>Other</option></select></div><div class="field"><label>Inventory disposition</label><select id="retDisposition"><option>Quarantine / Do Not Restock</option><option>Restock to Saleable Inventory</option><option>Dispose / Damaged</option></select></div><div class="field full"><label>Return reason</label><input id="retReason" placeholder="e.g. wrong item dispensed, approved unopened return"></div><div class="field full"><label>Notes</label><textarea id="retNotes" placeholder="Condition, authorization, replacement details, etc."></textarea></div></div>`,async()=>{const txn=db.transactions.find(t=>t.id===v('retTxn'));const idx=Number(v('retItem')||0);const line=txn?.items?.[idx];if(!txn||!line)return alert('Select an invoice item.');const refId=line.refId||line.ref;const max=Math.max(0,Number(line.qty||0)-returnedQtyFor(txn.id,refId));const qty=Math.max(1,Number(v('retQty')||1));if(qty>max)return alert(`Only ${max} unit(s) remain returnable for this line.`);if(!v('retReason'))return alert('Return reason is required.');const financialAction=v('retFinancial');const refundAmount=financialAction==='No Refund'?0:Math.max(0,Number(v('retRefund')||0));const factor=Number(txn.subtotal||0)>0?Number(txn.total||0)/Number(txn.subtotal||1):1;const maxFinancial=+(Number(line.price||0)*qty*factor).toFixed(2);if(refundAmount>maxFinancial+0.01)return alert(`Financial adjustment cannot exceed ${money(maxFinancial)} for the returned quantity.`);const disposition=v('retDisposition');const restock=disposition==='Restock to Saleable Inventory';if(restock){const med=db.inventory.find(i=>i.id===refId);if(!med)return alert('Original pharmacy product was not found. Do not restock until the inventory record is reconciled.');if(!window.ACCUBackend?.configured)med.qty+=qty;}const r={id:'RET-'+newUuid(),uuid:newUuid(),transactionId:txn.id,invoiceNo:txn.officialInvoiceRef||'',refId,itemName:line.name,qty,unitPrice:Number(line.price||0),reason:v('retReason'),notes:v('retNotes'),financialAction,refundAmount,refundMethod:financialAction==='Refund'?v('retRefundMethod'):'',disposition,restock,operator:window.ACCUBackend?.status?.profile?.full_name||activeRole,createdAt:new Date().toISOString()};if(window.ACCUBackend?.configured){
      const btn=document.getElementById('modalSave');if(btn?.disabled)return;if(btn)btn.disabled=true;
      try{await ops27SyncQueue;const {data,error}=await window.ACCUBackend.client.rpc('accu27_pharmacy_return',{t:r});if(error)throw error;Object.assign(r,data);db.inventory=await window.ACCUBackend.refreshOpsInventory();}
      catch(e){alert('Return not confirmed. Verify return '+r.id+' in history and refresh before retrying: '+(e.message||''));if(btn)btn.disabled=false;return;}
    }
    db.pharmacyReturns.unshift(r);const totalSold=(txn.items||[]).reduce((a,i)=>a+Number(i.qty||0),0);const totalReturned=(txn.items||[]).reduce((a,i)=>a+returnedQtyFor(txn.id,i.refId||i.ref),0);txn.returnStatus=totalReturned>=totalSold?'Returned':'Partially Returned';save(`Processed pharmacy return ${r.id} for ${txn.officialInvoiceRef||txn.id}`);closeModal();pharmacyActiveTab='returns';showView('pharmacy')},'Record Return');
  setTimeout(populateReturnItems,0);
};


function captureSaleDraft(){
  const entity=document.getElementById('saleEntity');
  const p=document.getElementById('salePatient');
  const pay=document.getElementById('payMethod');
  const tendered=document.getElementById('amountTendered');
  const buyerName=document.getElementById('buyerName');
  const buyerTin=document.getElementById('buyerTin');
  const buyerAddress=document.getElementById('buyerAddress');
  const discountType=document.getElementById('discountType');
  const discountId=document.getElementById('discountId');
  const discountPercent=document.getElementById('discountPercent');
  const officialInvoiceRef=document.getElementById('officialInvoiceRef');
  if(entity)saleDraft.entity=entity.value;
  if(p)saleDraft.patientId=p.value;
  if(pay)saleDraft.payment=pay.value;
  if(tendered)saleDraft.tendered=tendered.value;
  if(buyerName)saleDraft.buyerName=buyerName.value;
  if(buyerTin)saleDraft.buyerTin=buyerTin.value;
  if(buyerAddress)saleDraft.buyerAddress=buyerAddress.value;
  if(discountType)saleDraft.discountType=discountType.value;
  if(discountId)saleDraft.discountId=discountId.value;
  if(discountPercent)saleDraft.discountPercent=discountPercent.value;
  if(officialInvoiceRef)saleDraft.officialInvoiceRef=officialInvoiceRef.value;
}
function cartTotal(){return posPeso(posSubtotalCents(cart))}
function paymentFields(){
  const sale=computeSale();
  const isCash=saleDraft.payment==='Cash';
  const changeText=posChangeLabel(saleDraft.tendered,sale);
  return `<div class="payment-panel">
    <div class="field"><label>Payment method</label><select id="payMethod" onchange="changePaymentMethod(this.value)">${['Cash','GCash','Maya','Bank Transfer','Other'].map(m=>`<option ${saleDraft.payment===m?'selected':''}>${m}</option>`).join('')}</select></div>
    ${isCash?`<div class="field"><label>Amount tendered</label><input id="amountTendered" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(saleDraft.tendered)}" placeholder="0.00" oninput="updateChangePreview(this.value)"></div>
    <div class="cash-change-box"><span>Change</span><strong id="changePreview">${changeText}</strong></div>`:`<div class="cash-change-box noncash"><span>Amount due</span><strong>${sale.error?"—":money(sale.total)}</strong></div>`}
    <div class="field full"><label>Official BIR invoice no. <span class="muted">(optional)</span></label><input id="officialInvoiceRef" value="${esc(saleDraft.officialInvoiceRef||'')}" placeholder="Enter the separately issued official invoice number" oninput="saleDraft.officialInvoiceRef=this.value"></div>
  </div>`;
}
function buyerAndDiscountFields(){
  const p=db.patients.find(x=>x.id===saleDraft.patientId);
  return `<details class="invoice-details">
    <summary>Buyer & discount details</summary>
    <div class="form-grid invoice-form">
      <div class="field"><label>Buyer / patient name</label><input id="buyerName" value="${esc(saleDraft.buyerName||'')}" placeholder="${p?esc(p.name):'Optional'}" oninput="saleDraft.buyerName=this.value"></div>
      <div class="field"><label>Discount type</label><select id="discountType" onchange="changeDiscountType(this.value)">${['None','Senior Citizen','PWD','Custom'].map(x=>`<option ${saleDraft.discountType===x?'selected':''}>${x}</option>`).join('')}</select></div>
      <div class="field"><label>Discount ID / reference</label><input id="discountId" value="${esc(saleDraft.discountId||'')}" placeholder="If applicable" oninput="saleDraft.discountId=this.value"></div>
      <div class="field"><label>Discount %</label><input id="discountPercent" type="number" min="0" max="100" step="0.01" value="${esc(saleDraft.discountPercent||'0')}" onchange="saleDraft.discountPercent=this.value;renderPOS()"></div>
    </div>
  </details>`;
}
function pendingCashierQueue(){return (db.cashierQueue||[]).filter(x=>!['Paid','Cancelled'].includes(x.status||'Pending')).sort((a,b)=>String(a.createdAt||a.created_at||'').localeCompare(String(b.createdAt||b.created_at||'')))}
function cashierHandoffPanel(){
  if(!['Administrator','Cashier'].includes(activeRole)||currentSaleEntity()!=='clinic')return '';
  const rows=pendingCashierQueue();
  return `<div class="card cashier-handoff-card"><div class="section-head"><div><h2>Pending Consultation &amp; Diagnostic Charges</h2><span>${rows.length} waiting for payment</span></div>${correctionHistoryButton('Cashier')}<button class="secondary" onclick="refreshCashierQueue()">Refresh Charges</button></div>${rows.length?`<div class="cashier-handoff-list">${rows.map(r=>{const labs=r.labItems||r.lab_items||[];const total=Number(r.totalDue??r.total_due??(Number(r.pfAmount??r.pf_amount??0)+Number(r.labAmount??r.lab_amount??0)));return `<article class="cashier-handoff-row"><div><strong>Patient #${esc(r.queueNo||r.queue_no||'—')} · ${esc(r.patientName||r.patient_name||patientName(r.patientId||r.patient_local_id))}</strong><span>${esc(r.doctorName||r.doctor_name||'Physician')} · ${esc(r.specialty||'')}</span><small>${esc(r.billingInstruction||r.billing_instruction||'PF Payment Only')}${!labs.length&&['For Laboratory then Payment','For Radiology'].includes(r.billingInstruction||r.billing_instruction)?' · PF only; encode/charge paper tests separately':''}${labs.length?` · ${[...labs].sort((a,b)=>diagnosticCollator.compare(a.name||a,b.name||b)).map(x=>esc(x.name||x)).join(', ')}${esc(packageLabel(labs))}`:''}</small></div><div class="cashier-handoff-amount"><span>PF ${money(r.pfAmount??r.pf_amount??0)}</span>${Number(r.labAmount??r.lab_amount??0)>0?`<span>Diagnostics ${money(r.labAmount??r.lab_amount??0)}</span>`:''}<strong>${money(total)}</strong></div><div class="inline-actions"><button class="primary" onclick="loadConsultationCharges(${serviceIdArg(r.encounterId||r.encounter_local_id)})">Load Charges</button>${String(r.encounterId||r.encounter_local_id).startsWith("PKG-")?"":`<button class="small-btn" onclick="openCashierCorrection(${serviceIdArg(r.encounterId||r.encounter_local_id)},false)">Edit</button>`}${r.billingInstruction==='Electronic diagnostic request'?'<small>Linked diagnostic request — contact Admin for cancellation</small>':`<button class="small-btn" style="color:#b42318" onclick="openCashierCorrection(${serviceIdArg(r.encounterId||r.encounter_local_id)},true)">Delete / Cancel</button>`}</div></article>`}).join('')}</div>`:'<div class="empty">No consultation or diagnostic charges waiting for Cashier.</div>'}</div>`;
}
window.loadConsultationCharges=function(encounterId){
  if(pharmacyCheckoutChecking)return;if(cart.length&&!confirm('Replace the current cart with this pending charge?'))return;
  const r=(db.cashierQueue||[]).find(x=>String(x.encounterId||x.encounter_local_id)===String(encounterId));if(!r||r.status!=='Pending')return alert('Pending cashier handoff not found. Refresh and try again.');
  const savedItems=r.labItems||r.lab_items||[];
  try{for(const item of savedItems.filter(x=>x.packageId))posCents(item.price,'Saved package line price');}catch(e){return alert('Package charge has a missing or invalid saved price. Refresh Charges. If it persists, contact admin before taking payment.');}
  saleDraft.entity='clinic';saleDraft.patientId=r.patientId||r.patient_local_id||'';saleDraft.buyerName=r.patientName||r.patient_name||patientName(saleDraft.patientId);saleDraft.sourceEncounterId=encounterId;saleDraft.handoffVersion=r.rowVersion;saleDraft.tendered='';cart=[];
  const pf=Number(r.pfAmount??r.pf_amount??0);if(pf>0){const svc=activeServices().find(s=>s.type==='Consultation');cart.push({kind:'Consultation',refId:svc?.id||`PF-${encounterId}`,name:`Professional Fee — ${r.doctorName||r.doctor_name||'Physician'}`,qty:1,price:pf,taxClass:svc?.taxClass||'Unclassified'});}
  const labs=r.labItems||r.lab_items||[];for(const item of labs){const svc=db.services.find(s=>String(s.id)===String(item.id));cart.push({kind:item.kind==='Radiology'?'Radiology':'Laboratory',refId:item.id||svc?.id||`LAB-${Date.now()}`,name:item.name||svc?.name||'Laboratory Service',qty:1,price:Number(item.price??svc?.price??0),taxClass:item.taxClass||svc?.taxClass||'Unclassified',...(item.packageId?{packageId:item.packageId,packageName:item.packageName,packageTotal:item.packageTotal,packageRevision:item.packageRevision,regularPrice:item.regularPrice}:{})});}
  renderPOS();document.getElementById('salePatient')?.scrollIntoView({behavior:'smooth',block:'center'});
};
// Transaction-first pharmacy catalog: render at most one page, and never
// mount the complete inventory in the POS on entry.
function resetPharmacyPosCatalog(){medicinePosSearch='';pharmacyPosBrowse=false;pharmacyPosPage=0;}
function pharmacyPosCatalogMode(){return window.accuPharmacyScannerMode?.()==='price'?'price':'sales';}
function pharmacyPosMatches(){
  const q=medicinePosSearch.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!q.length&&!pharmacyPosBrowse)return [];
  const price=pharmacyPosCatalogMode()==='price';
  return (db.inventory||[]).filter(p=>{
    if(!price && (!(Number(p.qty)>0)||(p.expiry&&daysUntil(p.expiry)<0)))return false;
    const hay=[p.productName,p.generic,p.brand,p.category,p.strength,p.form,p.batch,p.sku,p.barcode].join(' ').toLowerCase();
    return q.every(word=>hay.includes(word));
  }).sort(productSort);
}
function pharmacyPosCatalogMarkup(){
  const searching=!!medicinePosSearch.trim();
  const price=pharmacyPosCatalogMode()==='price';
  if(!searching&&!pharmacyPosBrowse)return '<div class="empty" style="padding:22px 10px;text-align:center"><strong>Ready to scan</strong><br>Scan a product barcode or search by generic name, brand or strength.</div>';
  const rows=pharmacyPosMatches();
  const maxPage=Math.max(0,Math.ceil(rows.length/PHARMACY_POS_PAGE_SIZE)-1);
  pharmacyPosPage=Math.max(0,Math.min(pharmacyPosPage,maxPage));
  const offset=pharmacyPosPage*PHARMACY_POS_PAGE_SIZE;
  const page=rows.slice(offset,offset+PHARMACY_POS_PAGE_SIZE);
  if(!rows.length)return `<div class="empty">No ${price?'matching':'saleable'} pharmacy products found.</div>`;
  return `<p class="muted" style="font-size:12px;margin:8px 0">Showing ${offset+1}–${offset+page.length} of ${rows.length} ${searching?'matches':'products'} · ${price?'Price check only':'Select to add'}</p><div class="catalog">${page.map(i=>`<button type="button" class="catalog-item" data-product-id="${esc(i.id)}" onclick="selectPharmacyPosProduct(this.dataset.productId)" ${can('checkout')?'':'disabled'}><strong>${esc(pharmacyProductName(i))}</strong><span>${esc(pharmacyProductMeta(i)||'Pharmacy product')}<br>${esc(i.batch||i.sku||'')} · Stock ${esc(i.qty)} · ${money(i.sell)}${i.prescriptionRequired?' · Rx':''}${i.expiry&&daysUntil(i.expiry)<0?' · Expired':''}</span><br><strong>${price?'Check price':'Add to cart'}</strong></button>`).join('')}</div>${maxPage?`<div class="inline-actions" style="margin-top:12px;justify-content:space-between;align-items:center"><button type="button" class="secondary" onclick="changePharmacyPosPage(-1)" ${pharmacyPosPage===0?'disabled':''}>Previous</button><span class="muted">Page ${pharmacyPosPage+1} of ${maxPage+1}</span><button type="button" class="secondary" onclick="changePharmacyPosPage(1)" ${pharmacyPosPage===maxPage?'disabled':''}>Next</button></div>`:''}`;
}
function refreshPharmacyPosCatalog(){
  const el=document.getElementById('pharmacyPosCatalog');if(!el||currentSaleEntity()!=='pharmacy')return;
  el.innerHTML=pharmacyPosCatalogMarkup();
  const browse=document.getElementById('pharmacyPosBrowse');
  if(browse){browse.textContent=pharmacyPosBrowse?'Hide products':'Browse all products';browse.setAttribute('aria-expanded',String(pharmacyPosBrowse));}
}
window.refreshPharmacyPosCatalog=refreshPharmacyPosCatalog;
window.togglePharmacyPosBrowse=function(){
  if(currentSaleEntity()!=='pharmacy'||!can('checkout'))return;
  pharmacyPosBrowse=!pharmacyPosBrowse;pharmacyPosPage=0;medicinePosSearch='';
  const input=document.getElementById('pharmacyPosSearch');if(input)input.value='';
  refreshPharmacyPosCatalog();
};
window.changePharmacyPosPage=function(delta){if(currentSaleEntity()!=='pharmacy'||!can('checkout'))return;pharmacyPosPage+=delta===1?1:-1;refreshPharmacyPosCatalog();};
window.selectPharmacyPosProduct=function(id){
  if(currentSaleEntity()!=='pharmacy'||!can('checkout'))return;
  if(typeof window.accuPharmacySelectProduct!=='function')return alert('Please refresh the POS to load the updated barcode scanner.');
  window.accuPharmacySelectProduct(id);
};
window.filterCashierServices=function(q){const root=document.getElementById('cashierServiceCatalog');if(!root)return;let matches=0;for(const btn of root.querySelectorAll('[data-cashier-service]')){const show=btn.dataset.cashierService.toLowerCase().includes(String(q||'').trim().toLowerCase());btn.hidden=!show;btn.style.display=show?'':'none';if(show)matches++;}document.getElementById('cashierServiceEmpty').hidden=matches!==0;};
// Cashier package catalog. Read only, session scoped, independently refreshed.
// All billing still runs through the linked diagnostic request / cashier handoff RPCs.
let cashierPackageState={key:'',status:'idle',rows:[],loadedAt:0,search:'',error:''};
let cashierPackageRequest=0;
function canBrowseCashierPackages(){return ['Administrator','Cashier'].includes(activeRole)&&canView('pos')&&currentSaleEntity()==='clinic';}
function cashierPackageSessionKey(){return currentStaffUserId()?String(currentStaffUserId())+'|'+activeRole:'';}
function cashierPackageCatalogState(){
  const key=cashierPackageSessionKey();
  if(cashierPackageState.key!==key){cashierPackageRequest++;cashierPackageState={key,status:'idle',rows:[],loadedAt:0,search:'',error:''};}
  return cashierPackageState;
}
function cashierPackageRowsMarkup(){
  const s=cashierPackageCatalogState();
  if(!window.ACCUBackend?.configured||!s.key)return '<p class="muted">Sign in to the live clinic database to load packages.</p>';
  if(s.status==='idle'||s.status==='loading')return '<p class="muted">Loading diagnostic packages…</p>';
  if(s.status==='error')return '<p class="notice amber">Unable to load packages. Use Refresh Packages to retry. '+esc(s.error)+'</p>';
  if(!s.rows.length)return '<p class="muted">No available packages. Admin can configure active packages in Services Offered.</p>';
  const terms=s.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const rows=s.rows.filter(({pkg,info})=>terms.every(t=>[pkg.name,...info.members.map(x=>x.name),...info.members.map(x=>x.type)].join(' ').toLowerCase().includes(t)));
  if(!rows.length)return '<p class="muted">No matching packages.</p>';
  return '<div class="catalog">'+rows.map(({pkg,info})=>`<button type="button" class="catalog-item" onclick="selectCashierPackage(this.dataset.packageId)" data-package-id="${esc(pkg.id)}"><strong>${esc(pkg.name)}</strong><span>${money(info.price)} · ${info.members.length} tests${pkg.pricing_mode==='Fixed'?' · Fixed package price':''}</span><small style="display:block;white-space:normal">${info.members.map(x=>esc(x.name)).join(', ')}</small><span>Choose package</span></button>`).join('')+'</div>';
}
function cashierPackagePanel(){
  if(!canBrowseCashierPackages())return '';
  const s=cashierPackageCatalogState();
  return `<div class="card" style="margin-bottom:14px"><div class="section-head"><h2>Diagnostic Packages / Combos · A–Z</h2><button type="button" class="secondary" onclick="refreshCashierPackages(true)">Refresh Packages</button></div><div class="field"><label for="cashierPackageSearch">Search packages</label><input type="search" id="cashierPackageSearch" placeholder="Search by package or included test" value="${esc(s.search)}" oninput="filterCashierPackages(this.value)"></div><div id="cashierPackageCatalog" aria-live="polite">${cashierPackageRowsMarkup()}</div><small class="muted">For a new authorized request, choose a package. If already encoded by Reception or Physician, use Load Charges above instead.</small></div>`;
}
function redrawCashierPackageRows(){const el=document.getElementById('cashierPackageCatalog');if(el&&activeView==='pos'&&canBrowseCashierPackages())el.innerHTML=cashierPackageRowsMarkup();}
window.filterCashierPackages=function(q){if(!canBrowseCashierPackages())return;cashierPackageCatalogState().search=String(q||'');redrawCashierPackageRows();};
window.refreshCashierPackages=async function(force=false){
  if(activeView!=='pos'||!canBrowseCashierPackages()||!window.ACCUBackend?.configured)return;
  const s=cashierPackageCatalogState(),key=s.key;
  if(!key||s.status==='loading'||(!force&&(s.status==='error'||(s.status==='ready'&&Date.now()-s.loadedAt<60000))))return;
  const request=++cashierPackageRequest;
  s.status='loading';s.rows=[];s.error='';redrawCashierPackageRows();
  try{
    const [services,packages]=await Promise.all([window.ACCUBackend.loadServiceCatalog(),window.ACCUBackend.loadDiagnosticPackages()]);
    if(request!==cashierPackageRequest||key!==cashierPackageSessionKey())return;
    s.rows=packageChoices(services.filter(x=>!x.archivedAt),packages);
    s.status='ready';s.loadedAt=Date.now();
  }catch(e){
    if(request!==cashierPackageRequest||key!==cashierPackageSessionKey())return;
    s.status='error';s.error=String(e?.message||'Refresh catalog failed');s.rows=[];
  }
  redrawCashierPackageRows();
};
window.selectCashierPackage=function(id){
  if(activeView!=='pos'||!canBrowseCashierPackages()||!can('checkout')||pharmacyCheckoutChecking)return;
  const state=cashierPackageCatalogState();
  if(state.status!=='ready'||!state.rows.some(x=>String(x.pkg.id)===String(id)))return alert('Package not available. Refresh Packages and try again.');
  captureSaleDraft();
  if(cart.length||saleDraft.sourceEncounterId)return alert('Finish or clear the existing transaction before creating a new diagnostic request. For an existing request, use Load Charges.');
  return window.openWalkInPackage('',String(id),saleDraft.patientId||'');
};

function renderPOS(){
  if(!canView('pos'))return;
  const entity=currentSaleEntity();
  saleDraft.entity=entity;
  const canChooseEntity=['Administrator','Cashier'].includes(activeRole);
  const services=entity==='clinic'?activeServices():[];
  const entitySelector=canChooseEntity?`<div class="entity-switch"><span>Transaction entity</span><div class="segmented"><button class="${entity==='clinic'?'active':''}" onclick="changeSaleEntity('clinic')">Clinic / Lab</button><button class="${entity==='pharmacy'?'active':''}" onclick="changeSaleEntity('pharmacy')">Pharmacy</button></div></div>`:`<div class="entity-chip">${entityLabel(entity)}</div>`;
  const serviceCard=services.length?`<div class="card"><div class="section-head"><h2>Clinic & Diagnostic Services · A–Z</h2><button class="secondary" onclick="openWalkInPackage()">+ Walk-in Diagnostics</button></div><div class="field"><label for="cashierServiceSearch">Search services</label><input id="cashierServiceSearch" type="search" placeholder="Search by service, department or category" oninput="filterCashierServices(this.value)"></div><div id="cashierServiceCatalog" class="catalog">${sortedDiagnosticServices(services).map(s=>`<button class="catalog-item" data-cashier-service="${esc([s.name,s.type,diagnosticCategory(s)].join(' '))}" onclick="addService(${esc(JSON.stringify(String(s.id)))})"><strong>${esc(s.name)}</strong><span>${esc(s.type)} · ${money(s.price)}</span></button>`).join('')}</div><p id="cashierServiceEmpty" class="muted" hidden>No matching services.</p></div>`:'';
  const medicineCard=entity==='pharmacy'?`<div class="card"><div class="section-head"><div><h2>Pharmacy Products</h2><span>Scan or search to start</span></div></div><div class="field"><label for="pharmacyPosSearch">Manual product search</label><input id="pharmacyPosSearch" class="search-input" value="${esc(medicinePosSearch)}" placeholder="Search generic, brand, strength, SKU or barcode…" autocomplete="off" oninput="setMedicinePosSearch(this.value)"></div><div class="inline-actions" style="margin-bottom:10px"><button type="button" class="secondary" id="pharmacyPosBrowse" aria-controls="pharmacyPosCatalog" aria-expanded="${pharmacyPosBrowse}" onclick="togglePharmacyPosBrowse()">${pharmacyPosBrowse?'Hide products':'Browse all products'}</button></div><div id="pharmacyPosCatalog">${pharmacyPosCatalogMarkup()}</div></div>`:'';
  const entityNotice=entity==='pharmacy'?`<div class="notice blue"><strong>Pharmacy transaction.</strong> Pharmacy products are recorded separately from clinic and diagnostic services.</div>`:`<div class="notice blue"><strong>Clinic / diagnostic transaction.</strong> Pharmacy products are recorded separately.</div>`;
  document.getElementById('pos').innerHTML=`${entitySelector}${entityNotice}${cashierHandoffPanel()}<div class="pos-layout"><div>${cashierPackagePanel()}${serviceCard}${medicineCard}</div><div class="card"><div class="section-head"><div><h2>${entityLabel(entity)} Transaction</h2></div><button class="ghost" onclick="clearCart()">Clear</button></div><div class="field"><label>Patient / Buyer</label><select id="salePatient" onchange="changeSalePatient(this.value)"><option value="">Walk-in</option>${db.patients.map(p=>`<option value="${p.id}" ${saleDraft.patientId===p.id?'selected':''}>${esc(p.name)} (${p.id})</option>`).join('')}</select></div>${buyerAndDiscountFields()}${packageChargeSummary(cart)}<div id="cartLines">${cart.length?cart.map((x,idx)=>`<div class="cart-line"><div><strong>${esc(x.name)}</strong><br><span class="muted">${esc(x.kind)}${x.packageName?" · "+esc(x.packageName):""}</span></div><input type="number" min="1" value="${x.qty}" onchange="updateCartQty(${idx},this.value)"><div>${money(x.price*x.qty)}</div><button class="close-x" onclick="removeCartItem(${idx})">×</button></div>`).join(''):'<div class="empty">Add items to this transaction.</div>'}</div>${saleSummary()}${paymentFields()}<button class="primary checkout-btn" onclick="checkout()" ${cart.length?'':'disabled'}>Complete Transaction</button><p class="transaction-disclaimer">Internal record only. The official BIR invoice, when applicable, is issued separately by ACCU.</p></div></div>`;
  if(activeView==='pos'&&canBrowseCashierPackages())window.refreshCashierPackages();
}
window.changeSaleEntity=function(entity){if(!['Administrator','Cashier'].includes(activeRole))return;captureSaleDraft();if(saleDraft.entity!==entity&&cart.length&&!confirm('Changing billing entity will clear the current cart. Continue?'))return;saleDraft.entity=entity;cart=[];saleDraft.tendered='';saleDraft.sourceEncounterId='';resetPharmacyPosCatalog();renderPOS()};
window.setMedicinePosSearch=function(value){if(currentSaleEntity()!=='pharmacy')return;medicinePosSearch=String(value||'');pharmacyPosPage=0;refreshPharmacyPosCatalog()};

window.changeSalePatient=function(value){
  if(saleDraft.sourceEncounterId){alert('Clear the consultation charge first to change patient.');renderPOS();return;}
  captureSaleDraft();
  saleDraft.patientId=value;
  saleDraft.sourceEncounterId='';
  const p=db.patients.find(x=>x.id===value);
  if(p && !saleDraft.buyerName) saleDraft.buyerName=p.name;
  renderPOS();
};
window.changePaymentMethod=function(value){captureSaleDraft();saleDraft.payment=value;if(value!=='Cash')saleDraft.tendered='';renderPOS()};
window.changeDiscountType=function(value){captureSaleDraft();saleDraft.discountType=value;if(value==='Senior Citizen'||value==='PWD'){if(!Number(saleDraft.discountPercent))saleDraft.discountPercent='20'}else if(value==='None'){saleDraft.discountPercent='0';saleDraft.discountId=''}renderPOS()};
window.updateChangePreview=function(value){saleDraft.tendered=value;const el=document.getElementById('changePreview');if(el)el.textContent=posChangeLabel(value,computeSale())};
window.addService=function(id){if(!can('checkout'))return;if(saleDraft.sourceEncounterId)return alert('Complete the consultation charge separately. Add other services in a new transaction.');captureSaleDraft();if(currentSaleEntity()!=='clinic')return alert('Switch to Clinic / Lab billing first.');const s=activeServices().find(x=>x.id===id);if(!s)return alert('Service no longer available. Refresh the catalog.');if(['Laboratory','Diagnostic','Radiology'].includes(s.type)&&saleDraft.patientId&&(db.cashierQueue||[]).some(q=>q.patientId===saleDraft.patientId&&q.billingInstruction==='Electronic diagnostic request'&&(q.labItems||[]).some(x=>x.id===id))&&!confirm('This patient has an electronic request for this service. Use Load Charges for that request; continue manually only for a separate service not already billed.'))return;addCartLine({kind:s.type,refId:s.id,name:s.name,qty:1,price:s.price,taxClass:s.taxClass||'Unclassified',catalogSelection:true});renderPOS()};
window.addMedicine=function(id){if(!can('checkout'))return false;if(currentSaleEntity()!=='pharmacy')return false;const m=db.inventory.find(x=>x.id===id);if(!m)return false;const inCart=cart.filter(x=>x.kind==='Pharmacy'&&x.refId===id).reduce((n,x)=>n+Number(x.qty||0),0);if(!(Number(m.qty)>inCart)||(m.expiry&&daysUntil(m.expiry)<0))return false;if(m.sell===null||m.sell===undefined||m.sell===''||!Number.isFinite(Number(m.sell))||Number(m.sell)<0)return false;captureSaleDraft();addCartLine({kind:'Pharmacy',refId:m.id,name:pharmacyProductName(m),qty:1,price:Number(m.sell),taxClass:m.taxClass||'Unclassified'});resetPharmacyPosCatalog();renderPOS();return true};
function addCartLine(line){const existing=cart.find(x=>x.kind===line.kind&&x.refId===line.refId);if(existing)existing.qty+=1;else cart.push(line)}
window.updateCartQty=function(idx,value){if(!can('checkout'))return;if(saleDraft.sourceEncounterId){alert('Edit the pending charge first.');renderPOS();return;}captureSaleDraft();cart[idx].qty=Math.max(1,+value||1);renderPOS()};
window.removeCartItem=function(idx){if(!can('checkout'))return;if(saleDraft.sourceEncounterId)return alert('Clear the cart or edit the pending charge instead.');captureSaleDraft();cart.splice(idx,1);renderPOS()};
window.clearCart=function(){if(!can('checkout'))return;captureSaleDraft();cart=[];saleDraft.tendered='';saleDraft.sourceEncounterId='';renderPOS()};
function saleSummary(){
  const x=computeSale();
  if(x.error)return `<div class="notice amber" style="margin-top:14px">${esc(x.error)} Check the cart or reload the pending charge.</div>`;
  return `<div class="summary-box" style="margin-top:14px"><div class="summary-row"><span>Subtotal</span><strong>${money(x.subtotal)}</strong></div>${x.discountAmount?`<div class="summary-row"><span>${esc(saleDraft.discountType)} discount (${Number(saleDraft.discountPercent||0)}%)</span><strong>− ${money(x.discountAmount)}</strong></div>`:''}<div class="summary-row total"><span>Total Amount Due</span><span>${money(x.total)}</span></div></div>`;
}
let pharmacyCheckoutChecking=false;
window.checkout=async function(){
  if(!guard('checkout')||!cart.length||pharmacyCheckoutChecking)return;
  const pharmacyLines=cart.filter(x=>x.kind==='Pharmacy');
  if(pharmacyLines.length&&window.ACCUBackend?.configured){
    pharmacyCheckoutChecking=true;const signature=JSON.stringify(cart);
    try{await window.ACCUBackend.checkActivePharmacyCart(pharmacyLines);if(signature!==JSON.stringify(cart))return alert('Cart changed while checking stock. Please check out again.');}
    catch(e){return alert(e.message||'Unable to verify active stock. Try again.');}finally{pharmacyCheckoutChecking=false;}
  }
  const serviceLines=cart.filter(x=>x.catalogSelection);
  if(serviceLines.length&&window.ACCUBackend?.configured){pharmacyCheckoutChecking=true;const signature=JSON.stringify(cart);try{await reloadServiceCatalog();for(const line of serviceLines){const svc=activeServices().find(x=>x.id===line.refId);if(!svc||svc.name!==line.name||Number(svc.price)!==Number(line.price)||svc.type!==line.kind||(svc.taxClass||'Unclassified')!==line.taxClass)throw new Error('Service changed or is no longer available: '+line.name+'. Remove it and select it again.');}if(signature!==JSON.stringify(cart))return alert('Cart changed. Please check out again.');}catch(e){return alert(e.message||'Unable to verify services.');}finally{pharmacyCheckoutChecking=false;}}
  if(window.ACCUBackend?.configured){pharmacyCheckoutChecking=true;try{await ops27SyncQueue;}catch(e){return alert('Previous save was not confirmed. Refresh the system before checkout.');}finally{pharmacyCheckoutChecking=false;}}
  captureSaleDraft();
  if(!saleDraft.sourceEncounterId&&saleDraft.patientId&&(db.cashierQueue||[]).some(q=>q.status==='Pending'&&String(q.patientId)===String(saleDraft.patientId)&&(q.labItems||[]).some(x=>x.packageId&&cart.some(line=>line.refId===x.id))))return alert('A pending diagnostic package already includes a selected service. Use Load Charges for that package.');
  for(const line of cart.filter(x=>x.kind==='Pharmacy')){const inv=db.inventory.find(i=>i.id===line.refId);if(!inv||inv.qty<line.qty)return alert(`Insufficient stock for ${line.name}.`)}
  const entity=currentSaleEntity();
  if(entity==='clinic'&&cart.some(x=>x.kind==='Pharmacy'))return alert('Pharmacy is a separate entity. Remove pharmacy products and record a separate pharmacy transaction.');
  if(entity==='pharmacy'&&cart.some(x=>x.kind!=='Pharmacy'))return alert('Pharmacy is a separate entity. Remove clinic/diagnostic services and record a separate clinic transaction.');
  const sale=computeSale();
  if(sale.error)return alert(sale.error);
  // Validate the saved package total against its immutable allocated line amounts.
  // Do not apply package savings again or replace prices with current catalog prices.
  try{posValidatePackageCharges(cart,saleDraft.sourceEncounterId);}
  catch(e){return alert(e.message||'Refresh pending charges and load the original package.');}
  if((saleDraft.discountType==='Senior Citizen'||saleDraft.discountType==='PWD')&&!String(saleDraft.discountId||'').trim()){if(!confirm(`${saleDraft.discountType} discount selected without an ID/reference. Continue?`))return}
  const isCash=saleDraft.payment==='Cash';let tendered=sale.total,change=0;
  if(isCash){
    try{const cash=posCashAmounts(saleDraft.tendered,sale.total);if(!cash.sufficient)return alert(`Amount tendered is ${money(cash.tendered)}. Please enter at least ${money(sale.total)}.`);({tendered,change}=cash);}
    catch(e){return alert(e.message||'Invalid cash amount.');}
  }
  const items=structuredClone(cart).map(x=>({...x,taxClass:x.taxClass||sourceTaxClass(x)}));
  if(!window.ACCUBackend?.configured)for(const line of items.filter(x=>x.kind==='Pharmacy'))db.inventory.find(i=>i.id===line.refId).qty-=line.qty;
  const id='TXN-'+newUuid();
  const sourceEncounterId=saleDraft.sourceEncounterId||'';const txn={id,uuid:newUuid(),entity,date:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),time:new Date().toLocaleTimeString('en-PH',{timeZone:'Asia/Manila',hour:'2-digit',minute:'2-digit'}),patientId:saleDraft.patientId||null,buyerName:saleDraft.buyerName||patientName(saleDraft.patientId),discountType:saleDraft.discountType||'None',discountId:saleDraft.discountId||'',discountPercent:sale.discountPercent,subtotal:sale.subtotal,discountAmount:sale.discountAmount,payment:saleDraft.payment,total:sale.total,tendered,change,operator:currentStaffName(),operatorRole:activeRole,operatorUserId:currentStaffUserId(),items,officialInvoiceRef:String(saleDraft.officialInvoiceRef||'').trim(),documentType:'INTERNAL_TRANSACTION_RECORD',sourceEncounterId};
  if(sourceEncounterId&&window.ACCUBackend?.configured){
    pharmacyCheckoutChecking=true;try{Object.assign(txn,await window.ACCUBackend.payCashierHandoff(txn,saleDraft.handoffVersion));}catch(e){return alert(e.message||'Payment not saved. Refresh pending charges and try again.');}finally{pharmacyCheckoutChecking=false;}
  }
  if(!sourceEncounterId&&window.ACCUBackend?.configured){
    pharmacyCheckoutChecking=true;
    try{Object.assign(txn,await window.ACCUBackend.persistManualSale(txn));}
    catch(e){return alert('Payment was not confirmed. Before retrying, verify the transaction reference '+txn.id+' in Reports and refresh. '+(e.message||''));}
    finally{pharmacyCheckoutChecking=false;}
    if(entity==='pharmacy'){
      try{db.inventory=await window.ACCUBackend.refreshOpsInventory();}
      catch(e){alert('Sale committed: '+txn.id+'. Inventory refresh failed. Reload the page before another sale.');location.reload();return;}
    }
  }
  db.transactions.unshift(txn);
  cart=[];
  if(sourceEncounterId){const q=(db.cashierQueue||[]).find(x=>String(x.encounterId||x.encounter_local_id)===String(sourceEncounterId));if(q){q.status='Paid';q.transactionId=id;q.transaction_local_id=id;q.paidAt=new Date().toISOString()}const c=db.consultations.find(x=>x.id===sourceEncounterId);if(c){c.cashierStatus='Paid';c.paymentTransactionId=id}}
  saleDraft={entity:(['Pharmacist','Pharmacy Assistant'].includes(activeRole)?'pharmacy':'clinic'),patientId:'',payment:'Cash',tendered:'',buyerName:'',buyerTin:'',buyerAddress:'',discountType:'None',discountId:'',discountPercent:'0',officialInvoiceRef:'',sourceEncounterId:''};
  save(`Completed internal transaction ${id} (${money(sale.total)})`);
  showTransactionSummary(txn);
};

function transactionSummaryBody(t){
  const entity=t.entity||'clinic';const org=entityCfg(entity);const buyer=t.buyerName||(t.patientId?patientName(t.patientId):'Walk-in');
  const tendered=Number.isFinite(Number(t.tendered))?Number(t.tendered):Number(t.total||0);const change=Number.isFinite(Number(t.change))?Number(t.change):0;
  return `<div class="internal-transaction-summary"><div class="internal-doc-warning"><strong>INTERNAL TRANSACTION RECORD</strong><span>NOT VALID FOR TAX PURPOSES</span></div><div class="internal-doc-brand">${entity==='clinic'?'<img src="accu-logo.jpeg" alt="ACCU">':''}<h3>${esc(org.name||entityLabel(entity))}</h3>${org.address?`<p>${esc(org.address)}</p>`:''}${org.contact?`<p>${esc(org.contact)}</p>`:''}</div><div class="internal-doc-grid"><div><span>Transaction Ref.</span><strong>${esc(t.id)}</strong></div><div><span>Date</span><strong>${esc(t.date)} ${esc(t.time||'')}</strong></div><div><span>Patient / Buyer</span><strong>${esc(buyer)}</strong></div><div><span>Processed by</span><strong>${esc(t.operator||'Clinic Staff')}</strong></div>${t.officialInvoiceRef?`<div class="wide"><span>Official BIR Invoice Ref.</span><strong>${esc(t.officialInvoiceRef)}</strong></div>`:''}</div>${packageChargeSummary(t.items||[])}<div class="internal-doc-items">${(t.items||[]).map(i=>`<div><span><strong>${esc(i.name)}</strong><small>${i.packageName?esc(i.packageName)+" · ":""}${i.qty} × ${money(i.price)}</small></span><strong>${money(i.price*i.qty)}</strong></div>`).join('')}</div><div class="internal-doc-totals"><div><span>Subtotal</span><strong>${money(t.subtotal??(Number(t.total||0)+Number(t.discountAmount||0)))}</strong></div>${Number(t.discountAmount||0)>0?`<div><span>${esc(t.discountType||'Discount')} ${Number(t.discountPercent||0)}%</span><strong>− ${money(t.discountAmount)}</strong></div>`:''}<div class="grand"><span>TOTAL</span><strong>${money(t.total)}</strong></div><div><span>Payment</span><strong>${esc(t.payment)}</strong></div>${t.payment==='Cash'?`<div><span>Cash tendered</span><strong>${money(tendered)}</strong></div><div><span>Change</span><strong>${money(change)}</strong></div>`:''}</div><p class="internal-doc-footer">This record is for ACCU internal operations only. It does not replace the official BIR invoice issued separately by the business.</p></div>`;
}
function showTransactionSummary(t){modal(t.reprint?'Transaction Summary':'Transaction Saved',`${transactionSummaryBody(t)}`,null,'Close',`<button class="secondary no-print" onclick="printTransactionSummary('${t.id}')">Print / Save PDF</button>`) }
window.reprintReceipt=function(id){const t=db.transactions.find(x=>x.id===id);if(!t)return alert('Transaction not found.');showTransactionSummary({...t,reprint:true})};
window.printReceipt=function(id){return printTransactionSummary(id)};
window.printTransactionSummary=function(id){
  const t=db.transactions.find(x=>x.id===id);if(!t)return alert('Transaction not found.');const body=transactionSummaryBody(t);const w=window.open('','_blank','width=900,height=900');if(!w)return alert('The print window was blocked. Please allow pop-ups and try again.');
  w.document.open();w.document.write(`<!doctype html><html><head><meta charset="utf-8"><base href="${esc(location.href)}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t.id)} · Internal Transaction Summary</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#122033}.internal-transaction-summary{max-width:760px;margin:0 auto}.internal-doc-warning{text-align:center;border:2px solid #b42318;padding:10px;margin-bottom:20px}.internal-doc-warning strong,.internal-doc-warning span{display:block}.internal-doc-warning span{font-size:12px;margin-top:4px}.internal-doc-brand{text-align:center;margin-bottom:20px}.internal-doc-brand img{max-width:240px;max-height:80px;object-fit:contain}.internal-doc-brand h3{margin:8px 0 3px}.internal-doc-brand p{margin:2px 0;font-size:12px}.internal-doc-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:12px 0}.internal-doc-grid div{display:flex;justify-content:space-between;gap:12px}.internal-doc-grid .wide{grid-column:1/-1}.internal-doc-grid span{color:#5b6574}.internal-doc-items{margin:18px 0}.internal-doc-items>div{display:flex;justify-content:space-between;gap:20px;padding:8px 0;border-bottom:1px solid #eee}.internal-doc-items small{display:block;color:#5b6574;margin-top:3px}.internal-doc-totals{margin-left:auto;max-width:340px}.internal-doc-totals>div{display:flex;justify-content:space-between;gap:20px;padding:5px 0}.internal-doc-totals .grand{font-size:18px;font-weight:700;border-top:2px solid #122033;margin-top:5px;padding-top:10px}.internal-doc-footer{margin-top:30px;text-align:center;font-size:11px;color:#5b6574}</style></head><body>${body}<script>window.onload=()=>setTimeout(()=>window.print(),250)<\/script></body></html>`);w.document.close();
};

function cashierRowsForCurrentUser(rows){const uid=currentStaffUserId();return activeRole==='Cashier'&&uid?rows.filter(t=>t.operatorUserId===uid||(!t.operatorUserId&&t.operator===currentStaffName())):rows}
function cashierBreakdownTable(rows){const map=new Map();for(const t of rows){const name=t.operator||t.operatorRole||'Unknown';const r=map.get(name)||{name,count:0,total:0,hours:new Map()};r.count++;r.total+=Number(t.total||0);const tm=String(t.time||'');const mt=tm.match(/^(\d{1,2})(?::\d{2})?\s*(AM|PM)?/i);const hr=mt?`${mt[1]} ${String(mt[2]||'').toUpperCase()}`.trim():'--';r.hours.set(hr,(r.hours.get(hr)||0)+Number(t.total||0));map.set(name,r)}return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Cashier / Staff</th><th>Transactions</th><th>Total</th><th>Hourly Breakdown</th></tr></thead><tbody>${[...map.values()].map(r=>`<tr><td><strong>${esc(r.name)}</strong></td><td>${r.count}</td><td>${money(r.total)}</td><td>${[...r.hours.entries()].map(([h,a])=>`${esc(h)} · ${money(a)}`).join('<br>')}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">No cashier activity today.</td></tr>'}</tbody></table></div>`}

function isDiagnosticLine(line){const k=String(line?.kind||'').toLowerCase();return k.includes('lab')||k.includes('diagnostic')||k.includes('radiolog')||k.includes('x-ray')||k.includes('xray')}
function diagnosticDepartment(line){const k=String(line?.kind||'').toLowerCase();return (k.includes('radiolog')||k.includes('x-ray')||k.includes('xray'))?'Radiology':'Laboratory'}
function diagnosticRefundsForTransaction(transactionId){return (db.diagnosticRefunds||[]).filter(r=>r.transactionId===transactionId)}
function diagnosticLineRefundedAmount(transactionId,lineIndex){return diagnosticRefundsForTransaction(transactionId).filter(r=>Number(r.lineIndex)===Number(lineIndex)).reduce((a,r)=>a+Number(r.refundAmount||0),0)}
function transactionHasRefundableDiagnostics(t){if((t.entity||'clinic')!=='clinic')return false;return (t.items||[]).some((line,idx)=>{if(!isDiagnosticLine(line))return false;const factor=Number(t.subtotal||0)>0?Number(t.total||0)/Number(t.subtotal||1):1;const max=Number(line.price||0)*Number(line.qty||1)*factor;return diagnosticLineRefundedAmount(t.id,idx)<max-0.009})}
function diagnosticRefundsToday(rows=db.diagnosticRefunds||[]){return rows.filter(r=>String(r.createdAt||'').slice(0,10)===today())}
function diagnosticRefundBreakdown(rows){const out={laboratory:0,radiology:0,total:0};for(const r of rows||[]){const amount=Number(r.refundAmount||0);if(r.department==='Radiology')out.radiology+=amount;else out.laboratory+=amount;out.total+=amount}return out}
function diagnosticRefundHistoryTable(rows){return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Date</th><th>Transaction</th><th>Patient</th><th>Service</th><th>Department</th><th>Amount</th><th>Method</th><th>Reason</th><th>Processed by</th></tr></thead><tbody>${(rows||[]).map(r=>`<tr><td>${esc(String(r.createdAt||'').replace('T',' ').slice(0,16))}</td><td>${esc(r.transactionId||'')}</td><td>${esc(r.patientName||'')}</td><td>${esc(r.itemName||'')}</td><td><span class="badge ${r.department==='Radiology'?'orange':'blue'}">${esc(r.department||'Laboratory')}</span></td><td><strong>${money(r.refundAmount)}</strong></td><td>${esc(r.refundMethod||'')}</td><td>${esc(r.reason||'')}</td><td>${esc(r.operator||'')}</td></tr>`).join('')||'<tr><td colspan="9" class="empty">No Lab / Radiology refunds recorded.</td></tr>'}</tbody></table></div>`}
window.openDiagnosticRefundModal=function(transactionId=''){
  if(!guard('diagnosticRefund'))return;
  const eligible=db.transactions.filter(transactionHasRefundableDiagnostics);
  if(!eligible.length)return alert('No paid Laboratory or Radiology/X-ray items are currently refundable.');
  const chosen=eligible.find(t=>t.id===transactionId)||eligible[0];
  const transactionOptions=eligible.map(t=>`<option value="${esc(t.id)}" ${t.id===chosen.id?'selected':''}>${esc(t.id)} · ${esc(t.buyerName||patientName(t.patientId))} · ${money(t.total)}</option>`).join('');
  modal('Lab / Radiology Refund',`<div class="notice blue"><strong>Financial adjustment only.</strong> The original transaction and clinical order remain in the audit trail. If a pending test/procedure is cancelled, update its clinical status separately.</div><div class="form-grid" style="margin-top:14px"><div class="field full"><label>Original transaction</label><select id="diagRefTxn" onchange="populateDiagnosticRefundItems()">${transactionOptions}</select></div><div class="field full"><label>Lab / X-ray service</label><select id="diagRefItem" onchange="updateDiagnosticRefundPreview()"></select><small id="diagRefMax" class="muted"></small></div><div class="field"><label>Refund amount</label><input id="diagRefAmount" type="number" min="0" step="0.01"></div><div class="field"><label>Refund method</label><select id="diagRefMethod"><option>Cash</option><option>GCash / Maya Reversal</option><option>Bank Transfer</option><option>Original Payment Method</option><option>Other</option></select></div><div class="field full"><label>Reason</label><input id="diagRefReason" placeholder="e.g. test cancelled, duplicate charge, procedure not performed"></div><div class="field full"><label>Notes (optional)</label><textarea id="diagRefNotes"></textarea></div></div>`,()=>{
    const txn=db.transactions.find(t=>t.id===v('diagRefTxn'));const idx=Number(v('diagRefItem'));const line=txn?.items?.[idx];if(!txn||!line||!isDiagnosticLine(line))return alert('Select a Laboratory or Radiology/X-ray service.');
    const factor=Number(txn.subtotal||0)>0?Number(txn.total||0)/Number(txn.subtotal||1):1;const linePaid=Number(line.price||0)*Number(line.qty||1)*factor;const refunded=diagnosticLineRefundedAmount(txn.id,idx);const max=Math.max(0,+(linePaid-refunded).toFixed(2));const amount=Math.max(0,Number(v('diagRefAmount')||0));if(!amount)return alert('Enter the refund amount.');if(amount>max+0.01)return alert(`Maximum refundable amount for this service is ${money(max)}.`);if(!v('diagRefReason'))return alert('Refund reason is required.');
    const dept=diagnosticDepartment(line);const r={id:'DRF-'+newUuid(),uuid:newUuid(),transactionId:txn.id,patientId:txn.patientId||'',patientName:txn.buyerName||patientName(txn.patientId),lineIndex:idx,refId:line.refId||line.ref||'',itemName:line.name,kind:line.kind||dept,department:dept,originalLineAmount:+linePaid.toFixed(2),refundAmount:+amount.toFixed(2),refundMethod:v('diagRefMethod'),reason:v('diagRefReason'),notes:v('diagRefNotes'),operator:currentStaffName(),operatorRole:activeRole,operatorUserId:currentStaffUserId(),createdAt:new Date().toISOString()};
    db.diagnosticRefunds ||= [];db.diagnosticRefunds.unshift(r);const totalDiagnostic=(txn.items||[]).map((x,i)=>isDiagnosticLine(x)?Number(x.price||0)*Number(x.qty||1)*factor:0).reduce((a,b)=>a+b,0);const totalRefunded=diagnosticRefundsForTransaction(txn.id).reduce((a,x)=>a+Number(x.refundAmount||0),0);txn.diagnosticRefundStatus=totalRefunded>=totalDiagnostic-0.01?'Refunded':'Partially Refunded';save(`Recorded ${dept} refund ${r.id} for ${txn.id}`);closeModal();showView('reports');
  },'Record Refund');
  setTimeout(()=>populateDiagnosticRefundItems(),0);
};
window.populateDiagnosticRefundItems=function(){const txn=db.transactions.find(t=>t.id===v('diagRefTxn'));const sel=document.getElementById('diagRefItem');if(!sel)return;sel.innerHTML=(txn?.items||[]).map((line,idx)=>{if(!isDiagnosticLine(line))return '';const factor=Number(txn.subtotal||0)>0?Number(txn.total||0)/Number(txn.subtotal||1):1;const max=Number(line.price||0)*Number(line.qty||1)*factor-diagnosticLineRefundedAmount(txn.id,idx);return max>0.009?`<option value="${idx}">${esc(line.name)} · ${esc(diagnosticDepartment(line))}</option>`:''}).join('');updateDiagnosticRefundPreview()};
window.updateDiagnosticRefundPreview=function(){const txn=db.transactions.find(t=>t.id===v('diagRefTxn'));const idx=Number(v('diagRefItem'));const line=txn?.items?.[idx];if(!txn||!line)return;const factor=Number(txn.subtotal||0)>0?Number(txn.total||0)/Number(txn.subtotal||1):1;const max=Math.max(0,Number(line.price||0)*Number(line.qty||1)*factor-diagnosticLineRefundedAmount(txn.id,idx));const amt=document.getElementById('diagRefAmount');if(amt)amt.value=max.toFixed(2);const label=document.getElementById('diagRefMax');if(label)label.textContent=`Maximum refundable: ${money(max)} · ${diagnosticDepartment(line)}`};

function renderReports(){
  if(!canView('reports'))return;const allToday=db.transactions.filter(t=>t.date===today()),rows=activeRole==='Cashier'?cashierRowsForCurrentUser(allToday):db.transactions;const todayForSummary=activeRole==='Cashier'?cashierRowsForCurrentUser(allToday):allToday;const rb=transactionRevenueBreakdown(todayForSummary);const txnIds=new Set(todayForSummary.map(t=>t.id));const returnsToday=(db.pharmacyReturns||[]).filter(r=>String(r.createdAt||'').slice(0,10)===today()&&(activeRole!=='Cashier'||txnIds.has(r.transactionId))).reduce((a,b)=>a+Number(b.refundAmount||0),0);const diagRows=diagnosticRefundsToday().filter(r=>activeRole!=='Cashier'||(!r.operatorUserId||r.operatorUserId===currentStaffUserId()));const drb=diagnosticRefundBreakdown(diagRows);rb.pharmacy=Math.max(0,rb.pharmacy-returnsToday);rb.laboratory=Math.max(0,rb.laboratory-drb.laboratory);rb.radiology=Math.max(0,rb.radiology-drb.radiology);rb.total=Math.max(0,rb.total-returnsToday-drb.total);
  const cards=`${stat('Consultation',money(rb.consultation),'Today')}${stat('Laboratory',money(rb.laboratory),'Net today')}${stat('Radiology',money(rb.radiology),'Net today')}${stat('Pharmacy',money(rb.pharmacy),'Net today')}${stat('General Total',money(rb.total),'Net today')}`;
  document.getElementById('reports').innerHTML=`<div class="grid grid-5">${cards}</div>${activeRole==='Administrator'?`<div class="section-head"><h2>Cashier Activity · Today</h2></div>${cashierBreakdownTable(allToday)}`:''}<div class="section-head"><h2>${activeRole==='Cashier'?'My Daily Transaction Report':'Transaction Ledger'}</h2>${correctionHistoryButton('Cashier')}${can('export')?'<div class="inline-actions"><button class="secondary" onclick="exportCSV()">Export CSV</button><button class="secondary" onclick="exportStructuredJSON()">Export JSON</button></div>':''}</div>${transactionsTable(rows)}<div class="section-head"><h2>Lab / Radiology Refunds</h2>${can('diagnosticRefund')?'<button class="secondary" onclick="openDiagnosticRefundModal()">+ Record Refund</button>':''}</div>${diagnosticRefundHistoryTable(activeRole==='Cashier'?(db.diagnosticRefunds||[]).filter(r=>!r.operatorUserId||r.operatorUserId===currentStaffUserId()):(db.diagnosticRefunds||[]))}`;
}
function transactionsTable(rows){return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Entity</th><th>Transaction Ref.</th><th>Date</th><th>Buyer / Patient</th><th>Items</th><th>Cashier / Staff</th><th>Payment</th><th>Total</th><th>Actions</th></tr></thead><tbody>${rows.map(t=>`<tr><td><span class="badge ${t.entity==='pharmacy'?'green':'blue'}">${esc(entityLabel(t.entity||'clinic'))}</span></td><td><strong>${esc(t.id)}</strong>${t.officialInvoiceRef?`<br><span class="muted">BIR ref ${esc(t.officialInvoiceRef)}</span>`:''}</td><td>${t.date}<br><span class="muted">${t.time||''}</span></td><td>${esc(t.buyerName||patientName(t.patientId))}</td><td>${(t.items||[]).map(i=>`${esc(i.name)} ×${i.qty}`).join('<br>')}</td><td>${esc(t.operator||t.operatorRole||'—')}</td><td>${esc(t.payment)}</td><td><strong>${money(t.total)}</strong></td><td><div class="inline-actions"><button class="small-btn" onclick="reprintReceipt('${t.id}')">View Summary</button>${canCorrectPaidDetails(t)?`<button class="small-btn" onclick="openPaidDetailsCorrection(${serviceIdArg(t.id)})">Edit Details</button>`:''}${t.entity==='pharmacy'&&can('pharmacyReturn')?`<button class="small-btn" onclick="openPharmacyReturnModal('${t.id}')">Return</button>`:''}${transactionHasRefundableDiagnostics(t)&&can('diagnosticRefund')?`<button class="small-btn" onclick="openDiagnosticRefundModal('${t.id}')">Lab/X-ray Refund</button>`:''}${diagnosticRefundsForTransaction(t.id).length?`<br><span class="muted">${transactionHasRefundableDiagnostics(t)?'Partially Refunded':'Refunded'}</span>`:''}</div></td></tr>`).join('')||'<tr><td colspan="9" class="empty">No transactions yet.</td></tr>'}</tbody></table></div>`}
window.exportCSV=function(){if(!guard('export'))return;const rows=[['Entity','Transaction Ref','Official BIR Invoice Ref','Date','Buyer/Patient','Discount Type','Discount Amount','Payment','Total'],...db.transactions.map(t=>[entityLabel(t.entity||'clinic'),t.id,t.officialInvoiceRef||'',t.date,t.buyerName||patientName(t.patientId),t.discountType||'None',t.discountAmount||0,t.payment,t.total])];const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='accu-internal-transactions.csv';a.click()};
window.exportStructuredJSON=function(){if(!guard('export'))return;const payload={schema:'ACCU-INTERNAL-TRANSACTIONS-1.0',generatedAt:new Date().toISOString(),disclaimer:'Internal operational export. Not a BIR invoice or electronic-invoicing payload.',transactions:db.transactions.map(t=>({entity:t.entity||'clinic',internalReference:t.id,officialBirInvoiceReference:t.officialInvoiceRef||null,date:t.date,time:t.time,buyer:t.buyerName||patientName(t.patientId),items:t.items,subtotal:t.subtotal??t.total,discount:{type:t.discountType||'None',id:t.discountId||'',rate:Number(t.discountPercent||0),amount:Number(t.discountAmount||0)},total:t.total,payment:{method:t.payment,tendered:t.tendered,change:t.change},operator:t.operator}))};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.download='accu-internal-transactions.json';a.click()};

function taxClassOptions(current){return ['Unclassified','VATable','VAT-exempt','Zero-rated','Non-VAT'].map(x=>`<option value="${x}" ${current===x?'selected':''}>${x}</option>`).join('')}
window.setTaxClass=async function(kind,id,value){if(activeRole!=='Administrator')return alert('Administrator access required.');const list=kind==='medicine'?db.inventory:db.services;const row=list.find(x=>x.id===id);if(!row)return;if(kind==='service'&&window.ACCUBackend?.configured){try{const updated=await window.ACCUBackend.manageService(id,'metadata',{taxClass:value},row.catalogRevision??0);db.services[db.services.findIndex(x=>x.id===id)]=updated;renderAll();}catch(e){alert(e.message||'Unable to update tax classification.');}return;}row.taxClass=value;db.audit.unshift({ts:new Date().toISOString(),user:activeRole,action:`Set ${kind} tax classification for ${id} to ${value}`});localStorage.setItem(STORAGE_KEY,JSON.stringify(db))};
function renderTaxMatrix(){const rows=[...activeServices().map(x=>({kind:'service',id:x.id,label:`${x.name} (${x.type})`,cls:x.taxClass||'Unclassified'})),...db.inventory.map(x=>({kind:'medicine',id:x.id,label:`${pharmacyProductName(x)} · ${x.batch||x.sku||x.category||''}`,cls:x.taxClass||'Unclassified'}))];return `<div class="table-wrap"><table class="responsive-table"><thead><tr><th>Item / Service</th><th>Type</th><th>Tax Classification</th></tr></thead><tbody>${rows.map(r=>`<tr><td data-label="Item">${esc(r.label)}</td><td data-label="Type">${r.kind==='medicine'?'Pharmacy Product':'Service'}</td><td data-label="Tax Classification"><select class="small-select" onchange="setTaxClass('${r.kind}','${r.id}',this.value)">${taxClassOptions(r.cls)}</select></td></tr>`).join('')}</tbody></table></div>`}

const DIAGNOSTIC_CATEGORIES={Laboratory:['Clinical Chemistry','Hematology','Immunology / Serology','Clinical Microscopy','Microbiology','Coagulation','Other / Unclassified'],Diagnostic:['Other / Unclassified','Clinical Chemistry','Hematology','Immunology / Serology','Clinical Microscopy','Microbiology','Coagulation'],Radiology:['X-ray','Ultrasound','CT Scan','MRI','Other / Unclassified']};
const diagnosticCollator=new Intl.Collator('en-PH',{numeric:true,sensitivity:'base'});
function diagnosticCategory(s){const allowed=DIAGNOSTIC_CATEGORIES[s.type];if(!allowed)return '';if(allowed.includes(s.category))return s.category;const n=String(s.name||'').toLowerCase();if(s.type==='Radiology'){if(/x[ -]?ray|radiograph/.test(n))return 'X-ray';if(/ultrasound|sonograph|\butz\b/.test(n))return 'Ultrasound';if(/\bct scan\b/.test(n))return 'CT Scan';if(/\bmri\b/.test(n))return 'MRI';}else{if(/\b(cbc|hemoglobin|hematocrit|platelet count|blood count|esr)\b/.test(n))return 'Hematology';if(/\b(fbs|rbs|hba1c|creatinine|bun|uric acid|lipid profile|cholesterol|triglycerides|sgpt|sgot|alt|ast|glucose|electrolytes)\b|blood sugar/.test(n))return 'Clinical Chemistry';if(/urinalysis|fecalysis|stool exam|urine microscopy/.test(n))return 'Clinical Microscopy';if(/culture|sputum microscopy|gram stain/.test(n))return 'Microbiology';if(/\b(pt|aptt|inr)\b|prothrombin/.test(n))return 'Coagulation';if(/\b(hbsag|hiv|vdrl|rpr)\b|dengue|pregnancy test/.test(n))return 'Immunology / Serology';}return 'Other / Unclassified';}
function sortedDiagnosticServices(rows){return [...rows].sort((a,b)=>diagnosticCollator.compare(a.name||'',b.name||'')||diagnosticCollator.compare(String(a.id),String(b.id)));}
function diagnosticGroups(rows,grouped=true){const groups=new Map();for(const s of sortedDiagnosticServices(rows)){const label=grouped?(diagnosticCategory(s)||s.type||'Other'):'All services A–Z';if(!groups.has(label))groups.set(label,[]);groups.get(label).push(s);}return [...groups].sort(([a],[b])=>a==='Other / Unclassified'?1:b==='Other / Unclassified'?-1:diagnosticCollator.compare(a,b));}
function diagnosticChecklist(rows){if(!rows.length)return '<div class="notice">No services configured.</div>';return `<div class="field"><label>Search tests / studies</label><input type="search" id="diagnosticServiceSearch" placeholder="Search by name or category…" oninput="filterDiagnosticChecklist(this.value)"></div><div class="field"><label>List arrangement</label><select id="diagnosticArrangement" onchange="arrangeDiagnosticChecklist(this.value)"><option value="az">All services A–Z</option><option value="grouped">By category (A–Z within each)</option></select></div><div id="diagnosticChecklist" data-arrangement="az">${diagnosticGroups(rows,false).map(([category,items])=>`<section data-diagnostic-group><h4 style="margin:12px 0 5px">${esc(category)}</h4>${items.map(s=>`<label data-diagnostic-item data-name="${esc(s.name)}" data-category="${esc(diagnosticCategory(s))}" style="display:flex;gap:8px;align-items:center;margin:9px 0"><input style="width:auto;min-height:0" type="checkbox" class="paperTest" onchange="filterDiagnosticChecklist(document.getElementById('diagnosticServiceSearch').value)" value="${esc(s.id)}"> ${esc(s.name)} — ${money(s.price)}</label>`).join('')}</section>`).join('')}</div><small id="diagnosticSelectedCount">0 selected</small>`;}
window.filterDiagnosticChecklist=function(query){const root=document.getElementById('diagnosticChecklist');if(!root)return;const q=String(query||'').trim().toLowerCase();for(const group of root.querySelectorAll('[data-diagnostic-group]')){let visible=false;for(const label of group.querySelectorAll('[data-diagnostic-item]')){const match=(label.dataset.name+' '+label.dataset.category).toLowerCase().includes(q);label.style.display=match?'flex':'none';visible=visible||match;}group.style.display=visible?'':'none';}const count=document.getElementById('diagnosticSelectedCount');if(count)count.textContent=root.querySelectorAll('.paperTest:checked').length+' selected (including hidden matches)';};
window.arrangeDiagnosticChecklist=function(mode){const root=document.getElementById('diagnosticChecklist');if(!root)return;const labels=[...root.querySelectorAll('[data-diagnostic-item]')].sort((a,b)=>diagnosticCollator.compare(a.dataset.name,b.dataset.name));const groups=new Map();for(const label of labels){const k=mode==='az'?'All services A–Z':label.dataset.category||'Other';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(label);}root.replaceChildren();for(const [name,items] of [...groups].sort(([a],[b])=>a==='Other / Unclassified'?1:b==='Other / Unclassified'?-1:diagnosticCollator.compare(a,b))){const section=document.createElement('section');section.dataset.diagnosticGroup='';const h=document.createElement('h4');h.textContent=name;section.append(h,...items);root.append(section);}window.filterDiagnosticChecklist(document.getElementById('diagnosticServiceSearch')?.value||'');};
function diagnosticPrintGroups(rows){return diagnosticGroups(rows).map(([category,items])=>`<h4 style="margin:12px 0 6px;break-after:avoid">${esc(category)}</h4><div class="checks">${items.map(s=>`<div class="check"><span class="box"></span>${esc(s.name)}</div>`).join('')}</div>`).join('');}
window.updateDiagnosticCategoryOptions=function(selected=''){const type=document.getElementById('svcType')?.value,sel=document.getElementById('svcCategory');if(!sel)return;const opts=DIAGNOSTIC_CATEGORIES[type]||[];sel.innerHTML=opts.length?opts.map(x=>`<option ${x===selected?'selected':''}>${esc(x)}</option>`).join(''):'<option value="">Not applicable</option>';if(opts.length&&!opts.includes(selected))sel.value='Other / Unclassified';sel.disabled=!opts.length;};
function activeServices(){return (db.services||[]).filter(s=>!s.archivedAt);}
async function reloadServiceCatalog(){if(window.ACCUBackend?.configured)db.services=await window.ACCUBackend.loadServiceCatalog();return db.services;}
async function verifySelectedServices(selected){await reloadServiceCatalog();for(const old of selected){const current=activeServices().find(x=>x.id===old.id);if(!current||current.name!==old.name||current.type!==old.type||Number(current.price)!==Number(old.price)||Number(current.catalogRevision||0)!==Number(old.catalogRevision||0))throw new Error('Service catalog changed: '+old.name+'. Close and reopen the request form.');}}
let serviceCatalogArchived=false;
const serviceIdArg=id=>esc(JSON.stringify(String(id)));
function serviceCatalogPanelHtml(){
  const list=sortedDiagnosticServices(serviceCatalogArchived?db.services.filter(s=>s.archivedAt):activeServices());
  const rows=list.map(s=>`<tr><td data-label="Service"><strong>${esc(s.name)}</strong><br><span class="muted">${esc(s.localCode||s.id)}</span></td><td data-label="Type"><span class="badge blue">${esc(s.type)}</span>${diagnosticCategory(s)?`<br><small>${esc(diagnosticCategory(s))}${s.category?'':' (suggested)'}</small>`:''}</td><td data-label="Price"><strong>${money(s.price)}</strong></td><td data-label="Details">${serviceCatalogArchived?`${esc(new Date(s.archivedAt).toLocaleString('en-PH'))}<br>${esc(s.archivedReason||'')}`:esc(s.standardCode||'Not mapped')}</td><td data-label="Action"><div class="inline-actions">${serviceCatalogArchived?`<button class="small-btn" onclick="openServiceArchive(${serviceIdArg(s.id)},true)">Restore</button>`:`<button class="small-btn" onclick="openServiceModal(${serviceIdArg(s.id)})">Edit</button><button class="small-btn" style="color:#b42318" onclick="openServiceArchive(${serviceIdArg(s.id)},false)">Delete</button>`}</div></td></tr>`).join('');
  return `<div class="card" style="margin-bottom:16px"><div class="section-head"><div><h2>Service Catalog / Services Offered</h2><p class="muted">Manage consultation, laboratory, radiology and other services.</p></div><div class="inline-actions"><button class="secondary" onclick="refreshServiceCatalog()">Refresh</button><button class="secondary" onclick="openPackageManager()">Packages / Combos</button><button class="primary" onclick="openServiceModal()">+ Add Service</button></div></div><div class="inline-actions" style="margin-bottom:12px"><button class="${serviceCatalogArchived?'secondary':'primary'}" onclick="showServiceArchive(false)">Active (${activeServices().length})</button><button class="${serviceCatalogArchived?'primary':'secondary'}" onclick="showServiceArchive(true)">Recently Deleted (${db.services.filter(s=>s.archivedAt).length})</button></div><div class="notice" style="margin-bottom:12px">${serviceCatalogArchived?'Restore a service to offer it again. Historical orders and receipts are retained.':'Price edits apply to new selections. Delete archives a service without erasing past records.'}</div><div class="table-wrap"><table class="responsive-table"><thead><tr><th>Service</th><th>Type</th><th>Price</th><th>${serviceCatalogArchived?'Deleted / Reason':'Standard Code'}</th><th>Action</th></tr></thead><tbody>${rows||'<tr><td colspan="5" class="empty">No services in this view.</td></tr>'}</tbody></table></div></div>`;
}
window.showServiceArchive=function(value){if(!guard('manageServices'))return;serviceCatalogArchived=!!value;renderSettings();};
window.refreshServiceCatalog=async function(){if(!guard('manageServices'))return;try{await reloadServiceCatalog();renderAll();}catch(e){alert(e.message||'Unable to refresh services.');}};
async function commitServiceChange(existing,action,fields={},reason=''){
  const btn=document.getElementById('modalSave');if(btn?.disabled)return false;if(btn)btn.disabled=true;
  try{if(!window.ACCUBackend?.configured)throw new Error('Supabase connection required.');const updated=await window.ACCUBackend.manageService(existing?.id,action,fields,existing?.catalogRevision??null,reason);const index=db.services.findIndex(x=>x.id===updated.id);if(index<0)db.services.push(updated);else db.services[index]=updated;db.audit.unshift({ts:new Date().toISOString(),user:currentStaffName(),action:`Service ${action}: ${updated.name}`});closeModal();renderAll();return true;}catch(e){alert(e.message||'Unable to save service.');if(btn)btn.disabled=false;return false;}
}
window.openServiceArchive=function(id,restore){if(!guard('manageServices'))return;const existing=db.services.find(x=>x.id===id);if(!existing||!!existing.archivedAt!==!!restore)return alert('Service status changed. Refresh first.');modal(restore?'Restore Service':'Delete Service',`<p><strong>${esc(existing.name)}</strong> · ${money(existing.price)}</p><p>${restore?'This service will be available for new requests and billing again.':'This service will be hidden from new requests and POS selections. Previous records remain on file.'}</p>${restore?'':'<div class="field"><label>Reason for deletion</label><textarea id="svcArchiveReason" maxlength="500" placeholder="Duplicate / discontinued / incorrect entry"></textarea></div>'}`,async()=>{const reason=restore?'':v('svcArchiveReason');if(!restore&&!reason)return alert('Enter a reason for deletion.');await commitServiceChange(existing,restore?'restore':'archive',{},reason);},restore?'Restore':'Delete');};
window.openServiceModal=function(id=''){
  if(!guard('manageServices'))return;const existing=id?activeServices().find(x=>x.id===id):null;if(id&&!existing)return alert('Service is no longer active.');
  modal(existing?'Edit Service':'Add Service',`<div class="form-grid"><div class="field"><label>Service type</label><select id="svcType" onchange="updateDiagnosticCategoryOptions()">${['Consultation','Laboratory','Diagnostic','Radiology','Other'].map(x=>`<option ${existing?.type===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Diagnostic category</label><select id="svcCategory"></select><small>Department routing follows service type; category is for organization.</small></div>${field('Service name','svcName','text',existing?.name||'')}${field('Price (PHP)','svcPrice','number',existing?.price??0)}${field('Local code','svcLocalCode','text',existing?.localCode||existing?.id||'')}<div class="field"><label>Standard code system</label><select id="svcCodeSystem"><option value="" ${!existing?.codeSystem?'selected':''}>Unmapped / local only</option><option value="http://loinc.org" ${existing?.codeSystem==='http://loinc.org'?'selected':''}>LOINC</option><option value="http://snomed.info/sct" ${existing?.codeSystem==='http://snomed.info/sct'?'selected':''}>SNOMED CT</option></select></div>${field('Standard code','svcStandardCode','text',existing?.standardCode||'')}</div>`,async()=>{const name=v('svcName'),raw=v('svcPrice'),price=Number(raw);if(!name||name.length>200)return alert('Enter a service name of 1–200 characters.');if(!raw||!Number.isFinite(price)||price<0||price>999999999||Math.abs(price*100-Math.round(price*100))>0.00001)return alert('Enter a valid price with up to 2 decimal places.');await commitServiceChange(existing,existing?'edit':'create',{name,price,type:v('svcType'),category:v('svcCategory'),localCode:v('svcLocalCode'),codeSystem:v('svcCodeSystem'),standardCode:v('svcStandardCode')});},existing?'Save Changes':'Add Service');
  window.updateDiagnosticCategoryOptions(existing?diagnosticCategory(existing):'');
};

function staffAccountsPanelHtml(){
  if(!window.ACCUBackend?.configured){
    return `<div class="card" style="margin-bottom:16px"><h2>Staff User Accounts</h2><div class="notice blue">Connect Supabase to manage real staff accounts. Staff account management requires the connected Supabase backend.</div></div>`;
  }
  return `<div class="card" id="staffAccountsPanel" style="margin-bottom:16px">
    <div class="section-head">
      <div><h2>Staff User Accounts</h2><p class="muted" style="margin:5px 0 0">Create staff logins, assign roles, disable access, or issue a new temporary password.</p></div>
      <button class="primary" onclick="openCreateStaffModal()">+ Create Staff Account</button>
    </div>
    <div class="notice blue" style="margin-bottom:12px"><strong>Temporary password workflow:</strong> the administrator gives the initial password privately. On first sign-in, the staff member is blocked from clinic modules until they set their own password.</div>
    <div class="table-wrap"><table class="responsive-table">
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Password</th><th>Actions</th></tr></thead>
      <tbody id="staffAccountsBody"><tr><td colspan="6" class="muted">Loading staff accounts…</td></tr></tbody>
    </table></div>
  </div>`;
}
async function refreshStaffAccounts(){
  const body=document.getElementById('staffAccountsBody');
  if(!body || !window.ACCUBackend?.configured)return;
  try{
    staffProfiles=await window.ACCUBackend.listProfiles();
    const me=window.ACCUBackend.status.user?.id;
    body.innerHTML=staffProfiles.length?staffProfiles.map(p=>{
      const self=p.user_id===me;
      const roleOptions=Object.keys(ROLE_CONFIG).map(r=>`<option value="${esc(r)}" ${p.role===r?'selected':''}>${esc(r)}</option>`).join('');
      return `<tr>
        <td data-label="Name"><strong>${esc(p.full_name||'Unnamed user')}</strong>${self?'<br><span class="muted">Your account</span>':''}</td>
        <td data-label="Email">${esc(p.email||'—')}</td>
        <td data-label="Role"><select class="small-select" onchange="changeStaffRole('${p.user_id}',this.value)" ${self?'disabled':''}>${roleOptions}</select></td>
        <td data-label="Status"><span class="badge ${p.active?'green':'red'}">${p.active?'Active':'Disabled'}</span></td>
        <td data-label="Password">${p.must_change_password?'<span class="badge amber">Change required</span>':'<span class="badge green">Set by user</span>'}</td>
        <td data-label="Actions"><div style="display:flex;gap:6px;flex-wrap:wrap">
          ${p.role==='Physician'?`<button class="small-btn primary" onclick="openStaffPhysicianSpecialty('${esc(p.user_id)}')">Assign Specialty</button><small class="muted">${esc(staffPhysicianSpecialtyLabel(p.user_id))}</small>`:''}
          <button class="secondary small-btn" onclick="openResetTempPassword('${p.user_id}')">Temp password</button>
          ${self?'<button class="ghost small-btn" onclick="openMyPasswordModal()">Change mine</button>':`<button class="ghost small-btn ${p.active?'danger':''}" onclick="toggleStaffActive('${p.user_id}',${!p.active})">${p.active?'Disable':'Enable'}</button>`}
        </div></td>
      </tr>`;
    }).join(''):`<tr><td colspan="6" class="muted">No staff accounts found.</td></tr>`;
  }catch(e){
    console.error(e);
    body.innerHTML=`<tr><td colspan="6"><div class="notice red">Unable to load staff accounts: ${esc(e.message||String(e))}</div></td></tr>`;
  }
}
window.openCreateStaffModal=function(){
  if(activeRole!=='Administrator')return alert('Administrator access required.');
  const roles=Object.keys(ROLE_CONFIG);
  modal('Create Staff Account',`
    <div class="form-grid">
      <div class="field full"><label>Full name</label><input id="staffFullName" autocomplete="name" placeholder="e.g. Maria Dela Cruz"></div>
      <div class="field full"><label>Email (used to sign in)</label><input id="staffEmail" type="email" autocomplete="off" placeholder="staff@example.com"></div>
      <div class="field full"><label>Role</label><select id="staffRole">${roles.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>
      <div class="field"><label>Temporary password</label><input id="staffTempPassword" type="password" autocomplete="new-password" minlength="10"></div>
      <div class="field"><label>Confirm temporary password</label><input id="staffTempPassword2" type="password" autocomplete="new-password" minlength="10"></div>
    </div>
    <div class="notice" style="margin-top:12px">Use at least 10 characters and send it privately. The password is sent directly to Supabase Auth and is not saved in the ACCU profile table.</div>
    <p id="staffCreateError" class="auth-error"></p>
  `,async()=>{
    const fullName=v('staffFullName'),email=v('staffEmail'),role=v('staffRole');
    const p1=document.getElementById('staffTempPassword').value,p2=document.getElementById('staffTempPassword2').value;
    const err=document.getElementById('staffCreateError');err.textContent='';
    if(!fullName||!email)return err.textContent='Full name and email are required.';
    if(p1.length<10)return err.textContent='Temporary password must be at least 10 characters.';
    if(p1!==p2)return err.textContent='Passwords do not match.';
    const btn=document.getElementById('modalSave');btn.disabled=true;btn.textContent='Creating…';
    try{
      await window.ACCUBackend.createStaffUser({email,fullName,role,temporaryPassword:p1});
      closeModal();await refreshStaffAccounts();
      alert(`Account created for ${fullName}. Give the temporary password privately; it will not be shown again.`);
    }catch(e){err.textContent=e.message||'Unable to create staff account.';btn.disabled=false;btn.textContent='Create Account'}
  },'Create Account');
};
window.openResetTempPassword=function(userId){
  if(activeRole!=='Administrator')return alert('Administrator access required.');
  const profile=staffProfiles.find(p=>p.user_id===userId);
  const name=profile?.full_name||profile?.email||'this staff account';
  modal('Issue Temporary Password',`
    <p class="muted">This will replace the current password for <strong>${esc(name)}</strong>. At the next sign-in, the user must create a new personal password before accessing clinic data.</p>
    <div class="form-grid">
      <div class="field"><label>New temporary password</label><input id="resetTemp1" type="password" autocomplete="new-password" minlength="10"></div>
      <div class="field"><label>Confirm</label><input id="resetTemp2" type="password" autocomplete="new-password" minlength="10"></div>
    </div>
    <p id="staffResetError" class="auth-error"></p>
  `,async()=>{
    const p1=document.getElementById('resetTemp1').value,p2=document.getElementById('resetTemp2').value;
    const err=document.getElementById('staffResetError');err.textContent='';
    if(p1.length<10)return err.textContent='Temporary password must be at least 10 characters.';
    if(p1!==p2)return err.textContent='Passwords do not match.';
    const btn=document.getElementById('modalSave');btn.disabled=true;btn.textContent='Resetting…';
    try{
      await window.ACCUBackend.resetStaffPassword(userId,p1);
      closeModal();await refreshStaffAccounts();
      alert('Temporary password issued. The staff member will be required to change it on next sign-in.');
    }catch(e){err.textContent=e.message||'Unable to reset password.';btn.disabled=false;btn.textContent='Issue Temporary Password'}
  },'Issue Temporary Password');
};
window.toggleStaffActive=async function(userId,active){
  if(activeRole!=='Administrator')return alert('Administrator access required.');
  if(userId===window.ACCUBackend.status.user?.id)return alert('You cannot disable your own account here.');
  if(!confirm(`${active?'Enable':'Disable'} this staff account?`))return;
  try{await window.ACCUBackend.updateStaffProfile(userId,{active});await refreshStaffAccounts()}
  catch(e){alert(e.message||'Unable to update account.')}
};
window.changeStaffRole=async function(userId,role){
  if(activeRole!=='Administrator')return alert('Administrator access required.');
  if(userId===window.ACCUBackend.status.user?.id)return refreshStaffAccounts();
  try{await window.ACCUBackend.updateStaffProfile(userId,{role});await refreshStaffAccounts()}
  catch(e){alert(e.message||'Unable to update role.');await refreshStaffAccounts()}
};
window.openMyPasswordModal=function(){
  if(!window.ACCUBackend?.configured)return alert('Password management is available in connected mode.');
  modal('Change My Password',`
    <div class="form-grid">
      <div class="field full"><label>Current password</label><input id="myCurrentPassword" type="password" autocomplete="current-password"></div>
      <div class="field full"><label>New password</label><input id="myNewPassword1" type="password" autocomplete="new-password" minlength="10"></div>
      <div class="field full"><label>Confirm new password</label><input id="myNewPassword2" type="password" autocomplete="new-password" minlength="10"></div>
    </div>
    <p id="myPasswordError" class="auth-error"></p>
  `,async()=>{
    const current=document.getElementById('myCurrentPassword').value;
    const p1=document.getElementById('myNewPassword1').value,p2=document.getElementById('myNewPassword2').value;
    const err=document.getElementById('myPasswordError');err.textContent='';
    if(p1.length<10)return err.textContent='Password must be at least 10 characters.';
    if(p1!==p2)return err.textContent='Passwords do not match.';
    const btn=document.getElementById('modalSave');btn.disabled=true;btn.textContent='Updating…';
    try{await window.ACCUBackend.changeOwnPassword(p1,current);closeModal();alert('Password updated successfully.')}
    catch(e){err.textContent=e.message||'Unable to change password.';btn.disabled=false;btn.textContent='Update Password'}
  },'Update Password');
};

function staffPhysicianSpecialtyLabel(uid){const matches=(db.practitioners||[]).filter(p=>p.role==='Physician'&&p.userId===uid);return matches.length>1?'Multiple links — review':matches.length===1?`${matches[0].specialty||'No specialty'}${matches[0].active===false?' (inactive)':''}`:'Not linked';}
function physicianDirectoryPanelHtml(){const rows=(db.practitioners||[]).filter(p=>p.role==='Physician').map(p=>`<tr><td><strong>${esc(p.name)}</strong><br><span class="muted">${esc(p.licenseNo||'')}</span></td><td>${esc(p.specialty||'—')}</td><td>${p.userId?'Linked':'Not linked'}</td><td><span class="badge ${p.active!==false?'green':'red'}">${p.active!==false?'Active':'Inactive'}</span></td><td><button class="small-btn" onclick="openPractitionerModal('${esc(p.id)}')">Edit</button></td></tr>`).join('');return `<div class="card" style="margin-bottom:16px"><div class="section-head"><h2>Physician Directory</h2><button class="primary" onclick="openPractitionerModal()">+ Add Physician</button></div><div class="table-wrap"><table class="responsive-table"><thead><tr><th>Physician</th><th>Specialty</th><th>Login</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows||'<tr><td colspan="5" class="empty">Add physicians so Reception can assign consultation queues.</td></tr>'}</tbody></table></div></div>`}
async function refreshPhysicianAssignmentData(){const backend=window.ACCUBackend;if(!backend?.configured||activeRole!=='Administrator')throw new Error('Administrator access required.');const [rows,profiles]=await Promise.all([backend.listPhysicianDirectory(),backend.listProfiles()]);db.practitioners=rows;staffProfiles=profiles;return {rows,profiles};}
window.openStaffPhysicianSpecialty=async function(uid){try{const {rows,profiles}=await refreshPhysicianAssignmentData();const profile=profiles.find(p=>p.user_id===uid&&p.role==='Physician');if(!profile)throw new Error('Physician account not found.');const linked=rows.filter(p=>p.userId===uid);if(linked.length>1)throw new Error('Multiple directory entries are linked to this login. Review the directory before changing access.');if(linked.length===1)return openPractitionerModal(linked[0].id,uid);const unlinked=rows.filter(p=>p.role==='Physician'&&!p.userId);modal('Assign Physician Specialty',`<p><strong>${esc(profile.full_name||profile.email)}</strong></p><p class="muted">Select this doctor's existing directory record to preserve their patient history. Only create a new record if this is a new physician.</p><div class="field"><label>Physician directory record</label><select id="staffLinkChoice"><option value="">Select a record…</option>${unlinked.map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.specialty||'No specialty')} · ${esc(p.id)}</option>`).join('')}<option value="__new__">Create new physician directory record</option></select></div>`,()=>{const chosen=v('staffLinkChoice');if(!chosen)return alert('Select the correct directory record.');if(chosen==='__new__'&&!confirm('Confirm this physician has no existing directory record. Creating a new record will not transfer historical patients.'))return;openPractitionerModal(chosen==='__new__'?'':chosen,uid)},'Continue');}catch(e){alert(e.message||'Unable to load physician assignment.')}};
window.openPractitionerModal=async function(id='',preferredUid=''){try{const {rows,profiles}=await refreshPhysicianAssignmentData();const existing=id?rows.find(p=>p.id===id):null;if(id&&!existing)throw new Error('Physician record not found.');if(existing?.userId&&preferredUid&&existing.userId!==preferredUid)throw new Error('This record belongs to another login.');const uid=existing?.userId||preferredUid||'';const linkedElsewhere=new Set(rows.filter(p=>p.id!==id&&p.userId).map(p=>p.userId));const accounts=profiles.filter(p=>p.role==='Physician'&&!linkedElsewhere.has(p.user_id));const selected=profiles.find(p=>p.user_id===uid);if(preferredUid&&(!selected||selected.role!=='Physician'||linkedElsewhere.has(preferredUid)))throw new Error('This login is unavailable or already linked elsewhere.');const locked=!!(existing?.userId||preferredUid);modal(existing?'Edit Physician / Specialty':'Add Physician / Specialty',`<div class="form-grid">${field('Full name','drName','text',existing?.name||selected?.full_name||'')}<div class="field"><label>Specialty</label><select id="drSpecialty"><option value="">Select specialty…</option>${CONSULT_SPECIALTIES.map(x=>`<option ${existing?.specialty===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="field full"><label>Linked physician login</label>${locked?`<div class="summary-box">${esc(selected?.full_name||existing?.name||uid)} · ${esc(selected?.email||'')}</div><small class="muted">Existing account link is protected from reassignment here.</small>`:`<select id="drUserId"><option value="">Not linked</option>${accounts.map(p=>`<option value="${esc(p.user_id)}">${esc(p.full_name||p.email)} — ${esc(p.email||'')}</option>`).join('')}</select>`}</div>${field('PRC / license no.','drLicense','text',existing?.licenseNo||'')}<div class="field"><label>Status</label><select id="drActive"><option value="yes" ${existing?.active!==false?'selected':''}>Active</option><option value="no" ${existing?.active===false?'selected':''}>Inactive</option></select></div></div><p id="physicianAssignError" class="auth-error"></p>`,async()=>{const name=v('drName'),specialty=v('drSpecialty'),userId=locked?uid:v('drUserId');const err=document.getElementById('physicianAssignError');if(!name||!CONSULT_SPECIALTIES.includes(specialty)){err.textContent='Name and specialty are required.';return;}if(existing&&!existing.userId&&userId&&!confirm('Confirm that this login belongs to '+existing.name+'. Linking grants access to this physician’s assigned patient records.'))return;const btn=document.getElementById('modalSave');btn.disabled=true;try{const saved=await window.ACCUBackend.savePhysicianAssignment(id,{name,role:'Physician',specialty,userId,licenseNo:v('drLicense'),active:v('drActive')==='yes'});db.practitioners=db.practitioners.filter(p=>p.id!==saved.id).concat(saved);closeModal();renderSettings();try{await refreshMessageRecipients()}catch{}alert('Physician specialty saved.');}catch(e){err.textContent=e.message||'Unable to save physician specialty.';btn.disabled=false;}},'Save Specialty');}catch(e){alert(e.message||'Unable to open physician directory.')}};
async function refreshAuthActivity(){const el=document.getElementById('authActivityBody');if(!el||activeRole!=='Administrator')return;try{const rows=await window.ACCUBackend.loadAuthActivity(200);el.innerHTML=rows.map(r=>`<tr><td>${new Date(r.created_at).toLocaleString('en-PH')}</td><td><strong>${esc(r.profile_name||r.profile_email||'Staff')}</strong><br><span class="muted">${esc(r.role||'')}</span></td><td><span class="badge ${r.event==='LOGIN'?'green':'blue'}">${esc(r.event)}</span></td><td>${esc(r.user_agent||'—')}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">No login/logout activity recorded yet.</td></tr>'}catch(e){el.innerHTML=`<tr><td colspan="4"><div class="notice red">${esc(e.message||'Unable to load access history.')}</div></td></tr>`}}
function authActivityPanelHtml(){return `<div class="card" style="margin-bottom:16px"><div class="section-head"><h2>Login / Logout History</h2><button class="secondary" onclick="refreshAuthActivity()">Refresh</button></div><div class="table-wrap"><table class="responsive-table"><thead><tr><th>Time</th><th>Account</th><th>Event</th><th>Device / Browser</th></tr></thead><tbody id="authActivityBody"><tr><td colspan="4" class="muted">Loading…</td></tr></tbody></table></div></div>`}

function renderSettings(){
  if(!canView('settings'))return;
  const c=entityCfg('clinic'),p=entityCfg('pharmacy');
  document.getElementById('settings').innerHTML=`${staffAccountsPanelHtml()}${physicianDirectoryPanelHtml()}${authActivityPanelHtml()}${serviceCatalogPanelHtml()}<div class="grid grid-2"><div class="card"><h2>Clinic / Diagnostics Profile</h2>${formsButton()}<div class="form-grid"><div class="field full"><label>Display name</label><input id="cfgClinicName" value="${esc(c.name||'')}"></div><div class="field full"><label>Address</label><input id="cfgAddress" value="${esc(c.address||'')}"></div><div class="field full"><label>Contact</label><input id="cfgContact" value="${esc(c.contact||'')}"></div><div class="field full"><label>Clinical forms service phone</label><input id="cfgServicePhone" value="${esc(c.servicePhone??'(0945) 168 5131')}"></div><div class="field full"><label>Clinical forms service email</label><input id="cfgServiceEmail" type="email" value="${esc(c.serviceEmail??'labdiagnosticcenteraccu@gmail.com')}"></div></div></div><div class="card"><h2>Pharmacy Profile</h2><div class="form-grid"><div class="field full"><label>Display name</label><input id="phName" value="${esc(p.name||'')}"></div><div class="field full"><label>Address</label><input id="phAddress" value="${esc(p.address||'')}"></div><div class="field full"><label>Contact</label><input id="phContact" value="${esc(p.contact||'')}"></div></div></div></div><div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="primary" onclick="saveBusinessProfile()">Save Business Profiles</button></div><div class="notice blue" style="margin-top:16px"><strong>Transaction records are internal only.</strong> ACCU issues its official BIR invoice separately. Staff may encode that invoice number as a reference on the internal transaction.</div><div class="section-head"><h2>Audit Log</h2></div><div class="table-wrap"><table class="responsive-table"><thead><tr><th>Timestamp</th><th>User / Role</th><th>Action</th></tr></thead><tbody>${db.audit.slice(0,100).map(a=>`<tr><td data-label="Timestamp">${new Date(a.ts).toLocaleString('en-PH')}</td><td data-label="Role">${esc(a.user)}</td><td data-label="Action">${esc(a.action)}</td></tr>`).join('')}</tbody></table></div>`;
  setTimeout(refreshStaffAccounts,0);setTimeout(refreshAuthActivity,0);
}
window.saveBusinessProfile=function(){
  const c=entityCfg('clinic'),p=entityCfg('pharmacy');
  c.name=v('cfgClinicName')||c.name||'ACCU Laboratory and Diagnostic Center';c.address=v('cfgAddress');c.contact=v('cfgContact');c.servicePhone=v('cfgServicePhone');c.serviceEmail=v('cfgServiceEmail');
  p.name=v('phName')||p.name||'ACCU Pharmacy';p.address=v('phAddress');p.contact=v('phContact');
  save('Updated clinic and pharmacy business profiles');alert('Business profiles saved.');
};

function coding(system,code,display){return code?{coding:[{system,code,display}]}:{text:display||''}}
function fhirPatient(p){return {resourceType:'Patient',id:p.uuid,identifier:[...(p.mrn?[{system:'urn:accu:mrn',value:p.mrn}]:[]),{system:'urn:accu:patient-id',value:p.id},...(p.identifiers||[]).filter(x=>x.value&&x.value!==p.id)],name:[{text:p.name}],gender:p.sex==='M'?'male':p.sex==='F'?'female':'unknown',...(p.dob?{birthDate:p.dob}:{}),...((p.phone||p.email)?{telecom:[...(p.phone?[{system:'phone',value:p.phone}]:[]),...(p.email?[{system:'email',value:p.email}]:[])]}:{}),...(p.address?{address:[{text:p.address}]}:{})}}
function fhirOrganization(entity='clinic'){const c=entityCfg(entity);return {resourceType:'Organization',id:c.uuid,identifier:[...(c.tin?[{system:'urn:philippines:bir:tin',value:c.tin+(c.branchCode?`-${c.branchCode}`:'')}]:[])],active:true,name:c.name||entityLabel(entity),alias:c.tradeName&&c.tradeName!==c.name?[c.tradeName]:undefined,telecom:c.contact?[{system:'phone',value:c.contact}]:undefined,address:c.address?[{text:c.address}]:undefined}}
function fhirPractitioner(pr){return {resourceType:'Practitioner',id:pr.uuid,identifier:[{system:'urn:accu:practitioner-id',value:pr.id},...(pr.licenseNo?[{system:'urn:philippines:professional-license',value:pr.licenseNo}]:[])],active:true,name:[{text:pr.name}]}}
function fhirEncounter(c){const p=db.patients.find(x=>x.id===c.patientId);const pr=db.practitioners.find(x=>x.id===c.practitionerId)||db.practitioners.find(x=>x.name===c.doctor);return {resourceType:'Encounter',id:c.uuid,identifier:c.encounterNo?[{system:'urn:accu:encounter-no',value:c.encounterNo}]:[],status:c.status==='Completed'?'finished':'in-progress',class:{system:'http://terminology.hl7.org/CodeSystem/v3-ActCode',code:'AMB',display:'ambulatory'},subject:p?{reference:fhirRef('Patient',p.uuid),display:p.name}:undefined,participant:pr?[{individual:{reference:fhirRef('Practitioner',pr.uuid),display:pr.name}}]:undefined,period:{start:`${c.date}T08:00:00+08:00`},reasonCode:c.chief?[{text:c.chief}]:undefined,diagnosis:c.assessment?[{condition:{display:c.assessment},use:c.diagnosisCode?coding(c.diagnosisCodeSystem,c.diagnosisCode,c.assessment):undefined}]:undefined}}
function fhirServiceRequests(o){const p=db.patients.find(x=>x.id===o.patientId);return (o.serviceSnapshots?.length?o.serviceSnapshots:(o.tests||[]).map((name,i)=>{const match=db.services.find(s=>s.id===o.serviceIds?.[i]&&s.name===name);return {name,standardCode:match?.standardCode||'',codeSystem:match?.codeSystem||''};})).map((svc,i)=>({resourceType:'ServiceRequest',id:`${o.uuid}-${i+1}`,status:o.status==='Released'?'completed':'active',intent:'order',code:svc.standardCode?coding(svc.codeSystem||'http://loinc.org',svc.standardCode,svc.name):{text:svc.name},subject:p?{reference:fhirRef('Patient',p.uuid),display:p.name}:undefined,authoredOn:o.date,identifier:[{system:'urn:accu:lab-order',value:o.id}],performer:[{reference:fhirRef('Organization',entityCfg('clinic').uuid),display:entityCfg('clinic').name}] }))}
function fhirObservations(o){const p=db.patients.find(x=>x.id===o.patientId);return (o.resultComponents||[]).map((r,i)=>{const numeric=r.value!==''&&!Number.isNaN(Number(r.value));const obs={resourceType:'Observation',id:r.uuid||`${o.uuid}-obs-${i+1}`,status:o.status==='Released'?'final':'preliminary',code:r.code?coding(r.codeSystem||'http://loinc.org',r.code,r.name):{text:r.name||`Result ${i+1}`},subject:p?{reference:fhirRef('Patient',p.uuid),display:p.name}:undefined,effectiveDateTime:`${o.date}T08:00:00+08:00`,identifier:[{system:'urn:accu:lab-order',value:o.id}]};if(numeric)obs.valueQuantity={value:Number(r.value),...(r.unit?{unit:r.unit,system:'http://unitsofmeasure.org',code:r.unit}:{} )};else if(r.value)obs.valueString=r.value;if(r.low||r.high)obs.referenceRange=[{...(r.low?{low:{value:Number(r.low),unit:r.unit||undefined}}:{}),...(r.high?{high:{value:Number(r.high),unit:r.unit||undefined}}:{})}];if(r.flag)obs.interpretation=[{text:r.flag}];return obs})}
function fhirDiagnosticReport(o,obs,srs){const p=db.patients.find(x=>x.id===o.patientId);return {resourceType:'DiagnosticReport',id:o.uuid,status:o.status==='Released'?'final':'partial',code:{text:(o.tests||[]).join(', ')||'Laboratory report'},subject:p?{reference:fhirRef('Patient',p.uuid),display:p.name}:undefined,basedOn:srs.map(x=>({reference:fhirRef('ServiceRequest',x.id)})),effectiveDateTime:`${o.date}T08:00:00+08:00`,result:obs.map(x=>({reference:fhirRef('Observation',x.id)})),conclusion:o.resultNote||undefined}}
function fhirMedication(m){return {resourceType:'Medication',id:m.uuid,identifier:[{system:'urn:accu:medication-id',value:m.localCode||m.id}],code:m.standardCode?coding(m.standardCodeSystem||'urn:accu:medication-code',m.standardCode,`${m.generic} ${m.strength}`):{text:`${m.generic} ${m.strength}${m.brand?` (${m.brand})`:''}`},form:m.form?{text:m.form}:undefined,batch:{lotNumber:m.batch||undefined,expirationDate:m.expiry||undefined}}}
function buildPatientBundle(patientId){const p=db.patients.find(x=>x.id===patientId);if(!p)return null;const resources=[fhirPatient(p),fhirOrganization('clinic'),fhirOrganization('pharmacy')];const seen=new Set(resources.map(r=>`${r.resourceType}/${r.id}`));const add=r=>{if(r&&!seen.has(`${r.resourceType}/${r.id}`)){resources.push(r);seen.add(`${r.resourceType}/${r.id}`)}};db.consultations.filter(c=>c.patientId===patientId).forEach(c=>{const pr=db.practitioners.find(x=>x.id===c.practitionerId)||db.practitioners.find(x=>x.name===c.doctor);if(pr)add(fhirPractitioner(pr));add(fhirEncounter(c))});db.labOrders.filter(o=>o.patientId===patientId).forEach(o=>{const srs=fhirServiceRequests(o);srs.forEach(add);const obs=fhirObservations(o);obs.forEach(add);add(fhirDiagnosticReport(o,obs,srs))});db.radiologyOrders.filter(o=>o.patientId===patientId).forEach(o=>{(o.serviceIds||[]).map(id=>db.services.find(x=>x.id===id)).filter(Boolean).forEach((svc,i)=>add({resourceType:'ServiceRequest',id:`${o.uuid}-rad-${i+1}`,status:o.status==='Final'?'completed':'active',intent:'order',code:svc.standardCode?coding(svc.codeSystem||'http://loinc.org',svc.standardCode,svc.name):{text:svc.name},subject:{reference:fhirRef('Patient',p.uuid),display:p.name},authoredOn:o.date,identifier:[{system:'urn:accu:radiology-order',value:o.id}]}));if(o.status==='Final')add({resourceType:'DiagnosticReport',id:o.uuid,status:'final',code:{text:(o.tests||[]).join(', ')||'Radiology report'},subject:{reference:fhirRef('Patient',p.uuid),display:p.name},effectiveDateTime:o.reportDate||o.date,conclusion:o.impression||'',presentedForm:o.findings?[{contentType:'text/plain',data:btoa(unescape(encodeURIComponent(o.findings)))}]:undefined})});const meds=new Set;db.transactions.filter(t=>t.entity==='pharmacy'&&t.patientId===patientId).forEach(t=>(t.items||[]).forEach(item=>{const m=db.inventory.find(x=>x.id===(item.refId||item.ref));if(m&&isMedicineProduct(m)&&!meds.has(m.uuid)){add(fhirMedication(m));meds.add(m.uuid)}}));return {resourceType:'Bundle',id:newUuid(),type:'collection',timestamp:new Date().toISOString(),meta:{tag:[{system:'urn:accu:interop',code:'preview',display:'Interoperability preview — not a certified exchange payload'}]},entry:resources.map(resource=>({resource}))}}
function downloadJson(obj,filename){const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/fhir+json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
let fhirPreviewPatientId='';
window.previewFhir=function(){const id=document.getElementById('interopPatient')?.value||fhirPreviewPatientId||db.patients[0]?.id;if(!id)return;fhirPreviewPatientId=id;const b=buildPatientBundle(id);document.getElementById('fhirPreview').textContent=JSON.stringify(b,null,2)};
window.exportFhir=function(){const id=document.getElementById('interopPatient')?.value||fhirPreviewPatientId||db.patients[0]?.id;const b=buildPatientBundle(id);if(b)downloadJson(b,`ACCU-FHIR-${id}.json`)};
window.saveTerminology=async function(){if(!can('interopConfig'))return alert('Administrator access required.');const changes=activeServices().map(x=>({x,codeSystem:document.getElementById(`svcSys-${x.id}`)?.value??x.codeSystem??'',standardCode:document.getElementById(`svcCode-${x.id}`)?.value?.trim()??x.standardCode??''})).filter(r=>r.codeSystem!==(r.x.codeSystem||'')||r.standardCode!==(r.x.standardCode||''));try{for(const r of changes){const updated=await window.ACCUBackend.manageService(r.x.id,'metadata',{codeSystem:r.codeSystem,standardCode:r.standardCode},r.x.catalogRevision??0);db.services[db.services.findIndex(x=>x.id===updated.id)]=updated;}db.inventory.filter(isMedicineProduct).forEach(x=>{const sys=document.getElementById(`medSys-${x.id}`),code=document.getElementById(`medCode-${x.id}`);if(sys)x.standardCodeSystem=sys.value;if(code)x.standardCode=code.value.trim()});save('Updated interoperability terminology mappings');}catch(e){alert('Some mappings may have been saved. '+(e.message||'Refresh before retrying.'));}};
function renderInterop(){
 const root=document.getElementById('interop');if(!root)return;const pCount=db.patients.filter(x=>x.uuid).length;const svcMapped=activeServices().filter(x=>x.standardCode).length;const medMapped=db.inventory.filter(x=>isMedicineProduct(x)&&x.standardCode).length;const structured=db.labOrders.reduce((a,o)=>a+(o.resultComponents||[]).length,0);const admin=can('interopConfig');const patientId=fhirPreviewPatientId||db.patients[0]?.id||'';
 const svcRows=activeServices().map(x=>`<tr><td data-label="Local code"><span class="code-pill">${esc(x.localCode||x.id)}</span></td><td data-label="Service"><strong>${esc(x.name)}</strong><br><span class="muted">${esc(x.type)}</span></td><td data-label="Code system"><select id="svcSys-${x.id}" class="small-select" ${admin?'':'disabled'}><option value="" ${!x.codeSystem?'selected':''}>Unmapped / local only</option><option value="http://loinc.org" ${x.codeSystem==='http://loinc.org'?'selected':''}>LOINC</option><option value="http://snomed.info/sct" ${x.codeSystem==='http://snomed.info/sct'?'selected':''}>SNOMED CT</option></select></td><td data-label="Standard code"><input id="svcCode-${x.id}" value="${esc(x.standardCode||'')}" placeholder="Validate before entering" ${admin?'':'disabled'}></td></tr>`).join('');
 const medRows=db.inventory.filter(isMedicineProduct).map(x=>`<tr><td data-label="Local code"><span class="code-pill">${esc(x.localCode||x.id)}</span></td><td data-label="Product"><strong>${esc(x.generic)} ${esc(x.strength)}</strong><br><span class="muted">${esc(x.brand||'No brand')} · ${esc(x.form||'')}</span></td><td data-label="Code system"><select id="medSys-${x.id}" class="small-select" ${admin?'':'disabled'}><option value="" ${!x.standardCodeSystem?'selected':''}>Unmapped / local only</option><option value="http://www.nlm.nih.gov/research/umls/rxnorm" ${x.standardCodeSystem?.includes('rxnorm')?'selected':''}>RxNorm</option><option value="urn:accu:medication-code" ${x.standardCodeSystem==='urn:accu:medication-code'?'selected':''}>Local / other</option></select></td><td data-label="Standard code"><input id="medCode-${x.id}" value="${esc(x.standardCode||'')}" placeholder="Validated code" ${admin?'':'disabled'}></td></tr>`).join('');
 root.innerHTML=`<div class="notice blue"><strong>Interoperability-ready, not interoperability-certified.</strong> This interoperability workspace maps internal data to HL7 FHIR R4-style resources and keeps local + standard terminology fields. Philippine Core FHIR alignment should be validated against the current DOH implementation guide before production integration.</div><div class="grid grid-4" style="margin-top:16px">${stat('Stable Patient IDs',`${pCount}/${db.patients.length}`,'UUID + local MRN')}${stat('Mapped Services',`${svcMapped}/${activeServices().length}`,'Standard terminology codes')}${stat('Mapped Medicines',`${medMapped}/${db.inventory.filter(isMedicineProduct).length}`,'Medication terminology')}${stat('Structured Results',structured,'Observation-ready components')}</div><div class="interop-grid" style="margin-top:16px"><div class="card entity-card"><div class="section-head"><div><h2>FHIR Patient Bundle Preview</h2></div></div><div class="field"><label>Patient</label><select id="interopPatient" onchange="fhirPreviewPatientId=this.value;previewFhir()">${db.patients.map(p=>`<option value="${p.id}" ${patientId===p.id?'selected':''}>${esc(p.name)} · ${p.id}</option>`).join('')}</select></div><div class="fhir-actions" style="margin:12px 0"><button class="primary" onclick="previewFhir()">Generate Preview</button><button class="secondary" onclick="exportFhir()">Export FHIR JSON</button></div><pre id="fhirPreview" class="fhir-preview">Select a patient and generate a preview.</pre></div><div class="card"><h2>Readiness Checklist</h2><div class="readiness-list"><div class="readiness-item"><span>Stable technical identifiers</span><strong class="badge green">Implemented</strong></div><div class="readiness-item"><span>Separate Organizations</span><strong class="badge green">Clinic + Pharmacy</strong></div><div class="readiness-item"><span>Patient / Encounter mapping</span><strong class="badge green">FHIR preview</strong></div><div class="readiness-item"><span>Lab ServiceRequest / DiagnosticReport</span><strong class="badge green">FHIR preview</strong></div><div class="readiness-item"><span>Structured Observation components</span><strong class="badge ${structured?'green':'amber'}">${structured?'Available':'Encode results'}</strong></div><div class="readiness-item"><span>Terminology mapping</span><strong class="badge ${svcMapped||medMapped?'amber':'blue'}">Local + optional standard</strong></div><div class="readiness-item"><span>Authenticated FHIR API</span><strong class="badge amber">Production phase</strong></div><div class="readiness-item"><span>DOH / HIE conformance testing</span><strong class="badge amber">Not yet validated</strong></div></div><div class="notice" style="margin-top:14px">The JSON export is for technical mapping review. It is not proof of DOH certification, NHDR integration, or conformance to a production exchange endpoint.</div></div></div><div class="card" style="margin-top:16px"><div class="section-head"><div><h2>Service Terminology Mapping</h2></div>${admin?'<button class="primary" onclick="saveTerminology()">Save Mappings</button>':''}</div><div class="table-wrap"><table class="responsive-table"><thead><tr><th>Local code</th><th>Service</th><th>Code system</th><th>Standard code</th></tr></thead><tbody>${svcRows}</tbody></table></div></div><div class="card" style="margin-top:16px"><div class="section-head"><div><h2>Medication Terminology Mapping</h2></div></div><div class="table-wrap"><table class="responsive-table"><thead><tr><th>Local code</th><th>Product</th><th>Code system</th><th>Standard code</th></tr></thead><tbody>${medRows}</tbody></table></div></div>`;setTimeout(()=>{if(canView('interop'))previewFhir()},0)
}

function patientOptions(rows,selected=''){return '<option value="">Select patient — verify name and DOB</option>'+rows.map(p=>`<option value="${esc(p.id)}" ${selected===p.id?'selected':''}>${esc(p.name)} · ${esc(p.mrn||'MRN pending')} · DOB ${esc(p.dob||'unknown')}</option>`).join('');}
function patientSelect(id,selected=''){return `<div class="field"><label>Patient · scan or search MRN</label><input id="${id}Search" placeholder="Scan card or type name / MRN / DOB" oninput="filterPatientSelect('${id}',this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();lookupPatientSelect('${id}',this.value)}"><select id="${id}">${patientOptions(roleVisiblePatients(db.patients),selected)}</select></div>`;}
window.filterPatientSelect=function(id,q){const select=document.getElementById(id);if(!select)return;const rows=roleVisiblePatients(db.patients).filter(p=>patientSearchMatch(p,q));const code=String(q).trim().toUpperCase();const exact=rows.find(p=>p.mrn===code);select.innerHTML=patientOptions(rows,exact?.id||'');};
window.lookupPatientSelect=async function(id,q){const code=String(q).trim().toUpperCase();if(!/^ACCU-P-\d{6}$/.test(code))return;const select=document.getElementById(id),uid=currentStaffUserId();try{const patient=await window.ACCUBackend.lookupPatientMrn(code);if(uid!==currentStaffUserId()||!select?.isConnected)return;if(!patient){select.innerHTML=patientOptions([]);return alert('Patient not found or access not authorized.');}rememberPatient(patient);select.innerHTML=patientOptions([patient],patient.id);}catch(e){alert(e.message||'Patient lookup failed.');}};
window.printPatientCard=function(id){if(!can('addPatient'))return;const patient=db.patients.find(p=>p.id===id);if(!patient||!/^ACCU-P-\d{6}$/.test(patient.mrn||''))return alert('Patient MRN unavailable. Refresh the directory first.');const barcode=accuCode128(patient.mrn);const w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print the patient card.');w.document.open();w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>ACCU Patient Card</title><style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:12px Arial,sans-serif;color:#152f51}.card{width:85.6mm;min-height:54mm;border:1px solid #183d70;border-radius:3mm;padding:4mm;break-inside:avoid}.brand{font-size:18px;font-weight:bold}.name{font-size:15px;font-weight:bold;margin:3mm 0 1mm;overflow-wrap:anywhere}.barcode{text-align:center;margin:2mm 0}.barcode svg{display:block;margin:auto}.note{font-size:9px;text-align:center}@media print{button,.instructions{display:none}}</style></head><body><button onclick="window.print()">Print card</button><p class="instructions">Use actual size (100%); disable headers and footers.</p><div class="card"><div class="brand">ACCU</div><div>LABORATORY AND DIAGNOSTIC CENTER</div><hr><div class="name">${esc(patient.name)}</div><div>Medical Record Number: <strong>${esc(patient.mrn)}</strong></div><div class="barcode">${barcode.svg}</div><div class="note">Present this card at your next visit. Verify name and date of birth with staff.</div></div></body></html>`);w.document.close();w.focus();};
function field(label,id,type='text',arg=''){
  if(type==='select')return `<div class="field"><label>${label}</label><select id="${id}">${arg.map(o=>`<option>${esc(o)}</option>`).join('')}</select></div>`;
  return `<div class="field"><label>${label}</label><input id="${id}" type="${type}" ${arg!==''?`value="${esc(arg)}"`:''}></div>`;
}
function v(id){return document.getElementById(id)?.value?.trim()||''}
function modal(title,body,onSave,saveText='Save',extra=''){
  document.getElementById('modalRoot').innerHTML=`<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-head"><h3>${title}</h3><button class="close-x" onclick="closeModal()">×</button></div><div class="modal-body">${body}</div><div class="modal-foot">${extra}<button class="ghost" onclick="closeModal()">${onSave?'Cancel':saveText}</button>${onSave?`<button id="modalSave" class="primary">${saveText}</button>`:''}</div></div></div>`;
  if(onSave)document.getElementById('modalSave').onclick=onSave;
}
window.closeModal=()=>document.getElementById('modalRoot').innerHTML='';

function workspaceRenderers(){return {dashboard:renderDashboard,patients:renderPatients,consultations:renderConsultations,laboratory:renderLab,radiology:renderRadiology,pharmacy:renderPharmacy,pos:renderPOS,reports:renderReports,interop:renderInterop,settings:renderSettings,operations:()=>{if(activeView==='operations')window.renderOperations27?.();}};}
function renderAll({initial=false}={}){
  Object.entries(workspaceRenderers()).forEach(([view,render])=>{
    const el=document.getElementById(view);
    deferredStartupViews.delete(view);
    if(!canView(view)){if(el)el.innerHTML='';return;}
    if(initial&&view!==activeView){deferredStartupViews.add(view);if(el)el.innerHTML='';return;}
    render();
  });
}


// Installable PWA support.
function isStandaloneApp(){return window.matchMedia?.('(display-mode: standalone)').matches||window.navigator.standalone===true}
function isIosDevice(){return /iphone|ipad|ipod/i.test(navigator.userAgent)}
function updateInstallAppUI(){
  const btn=document.getElementById('installAppBtn'),hint=document.getElementById('installAppHint');
  if(!btn)return;
  if(isStandaloneApp()){btn.hidden=true;if(hint)hint.hidden=true;return;}
  if(deferredInstallPrompt){btn.hidden=false;btn.textContent='📲 Install ACCU App';if(hint)hint.hidden=true;return;}
  if(isIosDevice()){
    btn.hidden=false;btn.textContent='📲 Add ACCU to Home Screen';
    if(hint){hint.hidden=false;hint.textContent='On iPhone/iPad: tap Share, then Add to Home Screen.'}
    return;
  }
  btn.hidden=true;if(hint)hint.hidden=true;
}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstallPrompt=event;updateInstallAppUI()});
window.addEventListener('appinstalled',()=>{deferredInstallPrompt=null;updateInstallAppUI()});
async function installAccuApp(){
  if(isIosDevice()&&!deferredInstallPrompt){alert('On iPhone/iPad, use the browser Share menu and choose “Add to Home Screen”.');return;}
  if(!deferredInstallPrompt)return;
  const promptEvent=deferredInstallPrompt;deferredInstallPrompt=null;
  await promptEvent.prompt();
  try{await promptEvent.userChoice}catch{}
  updateInstallAppUI();
}
const installAppBtn=document.getElementById('installAppBtn');if(installAppBtn)installAppBtn.onclick=installAccuApp;
updateInstallAppUI();
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(err=>console.warn('Service worker registration failed',err)))}

// Static UI wiring
document.getElementById('todayLabel').textContent=new Date().toLocaleDateString('en-PH',{weekday:'short',year:'numeric',month:'short',day:'numeric'});
document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>showView(btn.dataset.view)));
document.getElementById('quickSaleBtn').onclick=runQuickAction;
const communicationBell=document.getElementById('communicationBell');if(communicationBell)communicationBell.onclick=()=>openCommunications('notifications');
const mobileCommunicationBell=document.getElementById('mobileCommunicationBell');if(mobileCommunicationBell)mobileCommunicationBell.onclick=()=>openCommunications('notifications');
const notificationSoundToggle=document.getElementById('notificationSoundToggle');if(notificationSoundToggle)notificationSoundToggle.onclick=window.toggleNotificationSound;
document.addEventListener('pointerdown',unlockNotificationAudio,{once:true});
document.getElementById('mobileQuickBtn').onclick=runQuickAction;
document.getElementById('menuBtn').onclick=openDrawer;
document.getElementById('drawerBackdrop').onclick=closeDrawer;
document.getElementById('roleSelect')?.addEventListener('change',()=>{});
document.getElementById('resetLocalData')?.addEventListener('click',()=>{});

function finishStartup(state){
  // Keep the auth screens and locked workspace mutually exclusive.
  const signedIn=state==='workspace',password=state==='password';
  document.getElementById('authGate').hidden=signedIn||password;
  document.getElementById('passwordGate').hidden=!password;
  if(window.ACCUStartup)window.ACCUStartup.finish(state);
  else {
    document.documentElement.classList.toggle('accu-auth-locked',!signedIn);
    document.documentElement.classList.remove('accu-booting');
    const splash=document.getElementById('accuStartupSplash');if(splash)splash.hidden=true;
  }
}
async function hydrateFromBackend(verifiedProfile){
  window.ACCUStartup?.begin();
  const b=window.ACCUBackend; if(!b?.configured){updateBackendBadge('Backend setup required','error');finishStartup('login');const err=document.getElementById('authError');if(err)err.textContent='Supabase is not configured yet. Add your Project URL and publishable key in config.js.';const btn=document.getElementById('authSignIn');if(btn)btn.disabled=true;return;}
  updateBackendBadge('Connecting…');
  try{
    const profile=verifiedProfile===undefined?await b.getProfile():verifiedProfile;
    if(!profile){updateBackendBadge('Sign in required');finishStartup('login');return;}
    activeRole=profile.role;
    localStorage.setItem(ROLE_KEY,activeRole);
    const un=document.getElementById('signedInUserName');if(un)un.textContent=profile.full_name||'Authorized staff';
    const ue=document.getElementById('signedInUserEmail');if(ue)ue.textContent=profile.email||'';
    if(profile.must_change_password){
      updateBackendBadge('Password change required','error');
      finishStartup('password');
      return;
    }
    document.getElementById('passwordGate').hidden=true;
    const remote=await b.loadWorkspace();
    if(remote&&activeRole==='Physician')Object.assign(remote,scopePhysicianClinicalData(remote));
    if(remote){
      const hasRemote=(remote.patients?.length||remote.consultations?.length||remote.labOrders?.length||remote.radiologyOrders?.length||remote.inventory?.length||remote.transactions?.length||remote.onlineOrders?.length);
      if(hasRemote||activeRole!=='Administrator'){db={...structuredClone(seed),...remote,clinic:{...structuredClone(seed.clinic),...(remote.clinic||{})},pharmacyEntity:{...structuredClone(seed.pharmacyEntity),...(remote.pharmacyEntity||{})},meta:{...structuredClone(seed.meta),...(remote.meta||{})},audit:db.audit||[]};ensureInteropModel(db);}
      else if(activeRole==='Administrator'){db={...structuredClone(seed),...remote,patients:[],consultations:[],audit:[]};ensureInteropModel(db);}
    }
    b.acceptInventoryView?.(db.inventory);
    const rs=document.getElementById('roleSelect');if(rs){rs.value=activeRole;rs.disabled=true;}
    const reset=document.getElementById('resetLocalData');if(reset)reset.style.display='none';
    if(!document.getElementById('myPasswordBtn')){const btn=document.createElement('button');btn.id='myPasswordBtn';btn.className='ghost';btn.textContent='Change my password';btn.onclick=openMyPasswordModal;document.querySelector('.sidebar-footer').appendChild(btn)}
    if(!document.getElementById('signOutBtn')){const btn=document.createElement('button');btn.id='signOutBtn';btn.className='ghost';btn.textContent='Sign out';btn.onclick=async()=>{await b.unsubscribeCommunications?.();await b.signOut();localStorage.removeItem(STORAGE_KEY);location.reload()};document.querySelector('.sidebar-footer').appendChild(btn)}
    if(!canView(activeView))activeView='dashboard';
    renderAll({initial:true});updateRoleUI();updateBackendBadge('Supabase connected','live');
    const bell=document.getElementById('communicationBell');if(bell)bell.hidden=false;
    const mobileBell=document.getElementById('mobileCommunicationBell');if(mobileBell)mobileBell.hidden=false;
    const soundBtn=document.getElementById('notificationSoundToggle');if(soundBtn)soundBtn.hidden=false;updateNotificationSoundUI();
    finishStartup('workspace');
    // Start independent non-blocking communications requests after the workspace is ready.
    Promise.all([refreshMessageRecipients(),refreshCommunications({quiet:true})]).then(()=>startCommunicationRealtime()).catch(e=>console.warn('Communications startup delayed',e));
    if(activeRole==='Physician'&&!window.accuAssignedRefresh){window.accuAssignedRefresh=setInterval(()=>{if(!document.hidden){refreshAssignedClinical();refreshCommunications({quiet:true});}},20000);window.addEventListener('focus',()=>{refreshAssignedClinical();refreshCommunications({quiet:true});});}
  }catch(e){console.error(e);updateBackendBadge('Backend error','error');document.getElementById('authError').textContent=e.message||'Unable to connect.';finishStartup('login');}
}
const signInBtn=document.getElementById('authSignIn');
if(signInBtn)signInBtn.onclick=async()=>{const email=document.getElementById('authEmail').value.trim(),password=document.getElementById('authPassword').value;const err=document.getElementById('authError');err.textContent='';signInBtn.disabled=true;window.ACCUStartup?.begin();try{const profile=await window.ACCUBackend.signIn(email,password);await hydrateFromBackend(profile)}catch(e){err.textContent=e.message||'Sign in failed';finishStartup('login')}finally{signInBtn.disabled=false}};

const firstLoginPasswordBtn=document.getElementById('changePasswordBtn');
if(firstLoginPasswordBtn)firstLoginPasswordBtn.onclick=async()=>{
  const p1=document.getElementById('newPassword').value,p2=document.getElementById('confirmNewPassword').value;
  const err=document.getElementById('passwordChangeError');err.textContent='';
  if(p1.length<10)return err.textContent='Use at least 10 characters.';
  if(p1!==p2)return err.textContent='Passwords do not match.';
  firstLoginPasswordBtn.disabled=true;firstLoginPasswordBtn.textContent='Updating…';
  try{
    await window.ACCUBackend.changeOwnPassword(p1);
    document.getElementById('newPassword').value='';
    document.getElementById('confirmNewPassword').value='';
    document.getElementById('passwordGate').hidden=true;
    await hydrateFromBackend();
  }catch(e){err.textContent=e.message||'Unable to change password.'}
  finally{firstLoginPasswordBtn.disabled=false;firstLoginPasswordBtn.textContent='Set new password'}
};
const passwordGateSignOut=document.getElementById('passwordGateSignOut');
if(passwordGateSignOut)passwordGateSignOut.onclick=async()=>{await window.ACCUBackend.signOut();location.reload()};

// Barcode Management — barcode-only server writes; no full workspace sync.
var accuBarcodeState={rows:[],selected:new Set(),filter:'missing',search:'',busy:false,error:'',loaded:false};
function accuBarcodeRole(){return ['Administrator','Pharmacist'].includes(activeRole)&&!!window.ACCUBackend?.status?.user;}
function accuBarcodeRaw(p){return String(p?.barcode??'');}
function accuBarcodePlaceholder(v){return String(v??'').replace(/\s+/g,'').toUpperCase()==='WALAYBARCODE';}
function accuBarcodeValue(p){const code=accuBarcodeRaw(p).trim();return accuBarcodePlaceholder(code)?'':code;}
function accuBarcodeInternal(v){return /^ACCU[0-9]{8}$/.test(v);}
function accuBarcodeReserved(v){return /^ACCU[0-9]{8}$/i.test(v);}
function accuBarcodeValid(v){return /^[!-~]{1,48}$/.test(v)&&!accuBarcodePlaceholder(v);}
function accuBarcodeCounts(rows){const counts=new Map();for(const p of rows){const c=accuBarcodeValue(p);if(c)counts.set(c,(counts.get(c)||0)+1);}return counts;}
function accuBarcodeRows(){const s=accuBarcodeState,q=s.search.toLowerCase(),counts=accuBarcodeCounts(s.rows);return s.rows.filter(p=>{const c=accuBarcodeValue(p);return (s.filter==='all'||s.filter==='missing'&&!c||s.filter==='assigned'&&!!c||s.filter==='placeholder'&&accuBarcodePlaceholder(accuBarcodeRaw(p))||s.filter==='internal'&&accuBarcodeInternal(c)||s.filter==='existing'&&!!c&&!accuBarcodeInternal(c)||s.filter==='duplicates'&&(counts.get(c)||0)>1)&&(!q||[pharmacyProductName(p),p.brand,p.form,p.batch,p.sku,c,accuBarcodeRaw(p)].join(' ').toLowerCase().includes(q));}).sort(productSort);}
async function accuBarcodeRefresh(){if(!accuBarcodeRole())return;const s=accuBarcodeState;s.busy=true;s.error='';renderPharmacy();try{const all=[];for(let start=0;;start+=250){const {data,error}=await window.ACCUBackend.client.from('medicines').select('local_id,data').is('archived_at',null).order('local_id').range(start,start+249);if(error)throw error;for(const row of data||[])all.push({...row.data,id:row.local_id});if((data||[]).length<250)break;}s.rows=all;s.loaded=true;s.selected=new Set([...s.selected].filter(id=>all.some(p=>p.id===id)));for(const p of db.inventory){const fresh=all.find(x=>x.id===p.id);if(fresh)p.barcode=fresh.barcode||'';}db.inventory=await window.ACCUBackend.refreshOpsInventory();}catch(e){s.error=e.message||'Inventory refresh failed';s.loaded=false;}finally{s.busy=false;if(pharmacyActiveTab==='barcodes')renderPharmacy();}}
async function accuBarcodeWrite(items,mode){if(!accuBarcodeRole())throw new Error('Pharmacist or Administrator access required');const {data,error}=await window.ACCUBackend.client.rpc('accu_manage_pharmacy_barcodes',{p_items:items,p_mode:mode});if(error)throw error;for(const r of data||[]){for(const list of [db.inventory,accuBarcodeState.rows]){const p=list.find(x=>x.id===r.id);if(p)p.barcode=r.barcode;}}db.inventory=await window.ACCUBackend.refreshOpsInventory();return data||[];}
async function accuBarcodeGenerate(ids){const s=accuBarcodeState;if(s.busy||!accuBarcodeRole()||!s.loaded)return;const rows=s.rows.filter(p=>ids.includes(p.id)&&!accuBarcodeValue(p));if(!rows.length)return alert('No selected records are missing a barcode.');if(rows.length>500)return alert('Select up to 500 records at a time.');if(!confirm(`Generate internal barcodes for ${rows.length} selected stock records? Existing codes will not change.`))return;s.busy=true;s.error='';renderPharmacy();try{await accuBarcodeWrite(rows.map(p=>({id:p.id,expected:String(p.barcode??'')})),'generate');s.filter='all';s.search='';s.selected=new Set(rows.map(p=>p.id));}catch(e){s.error=e.message||'Barcode generation failed';}finally{s.busy=false;if(pharmacyActiveTab==='barcodes')renderPharmacy();}}
function accuBarcodeAssign(p){if(!accuBarcodeRole())return;modal('Assign barcode',`<p><strong>${esc(pharmacyProductName(p))}</strong> · Batch ${esc(p.batch||'—')}</p>${field('Scan or enter barcode','accuAssignCode','text',accuBarcodeValue(p))}<p class="muted">Use the code on the actual selling unit. Replacing a code invalidates old printed labels.</p><p id="accuBarcodeAssignError" role="alert"></p>`,async()=>{const code=v('accuAssignCode'),err=document.getElementById('accuBarcodeAssignError'),btn=document.getElementById('modalSave');if(!accuBarcodeValid(code)){err.textContent='Enter a valid code (1–48 printable ASCII characters, no spaces).';return;}if(code===accuBarcodeValue(p)){closeModal();return;}if(accuBarcodeReserved(code)){err.textContent='ACCU internal codes are reserved for automatic generation.';return;}if(accuBarcodeValue(p)&&!confirm('Replace this barcode? Old labels will no longer work.'))return;btn.disabled=true;try{await accuBarcodeWrite([{id:p.id,expected:String(p.barcode??''),barcode:code}],'assign');closeModal();renderPharmacy();}catch(e){err.textContent=e.message||'Unable to save barcode';}finally{btn.disabled=false;}},'Save Barcode');const input=document.getElementById('accuAssignCode');input.focus();input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('modalSave')?.click();}});}
// Standard Code 128, code set B. Patterns are alternating bar/space module widths.
const ACCU_CODE128_PATTERNS=["212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313", "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111", "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412", "211214", "211232", "2331112"];
function accuCode128(code){if(!accuBarcodeValid(code))throw new Error('Unsupported barcode value');const symbols=[104,...Array.from(code,c=>c.charCodeAt(0)-32)];let check=symbols[0];for(let i=1;i<symbols.length;i++)check+=i*symbols[i];symbols.push(check%103,106);let x=10,bars='';for(const symbol of symbols){const pattern=ACCU_CODE128_PATTERNS[symbol];for(let i=0;i<pattern.length;i++){const width=Number(pattern[i]);if(i%2===0)bars+=`<rect x="${x}" y="0" width="${width}" height="55"/>`;x+=width;}}return {modules:x+10,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x+10} 55" shape-rendering="crispEdges" style="width:${(x+10)*0.25}mm;height:14mm" preserveAspectRatio="none"><g fill="#000">${bars}</g></svg>`};}
function accuBarcodePrint(ids,thermal=false){if(!accuBarcodeRole())return;const s=accuBarcodeState,counts=accuBarcodeCounts(s.rows),rows=s.rows.filter(p=>ids.includes(p.id));if(!rows.length)return alert('Select labels first.');if(rows.some(p=>!accuBarcodeValid(accuBarcodeValue(p))||(counts.get(accuBarcodeValue(p))||0)!==1))return alert('Resolve missing, invalid or duplicate barcodes before printing.');const labels=rows.map(p=>({p,b:accuCode128(accuBarcodeValue(p))}));if(labels.some(x=>x.b.modules*0.25>(thermal?48:86)))return alert('A barcode is too wide for this paper. Use A4 or a shorter internal code after checking the selling unit.');const w=window.open('','_blank');if(!w)return alert('Allow pop-ups to print labels.');const html=`<!doctype html><html><head><meta charset="utf-8"><title>ACCU Barcode Labels</title><style>@page{size:${thermal?'auto':'A4'};margin:${thermal?'0':'8mm'}}*{box-sizing:border-box}body{margin:0;color:#000;background:#fff;font:10px Arial,sans-serif}.sheet{display:grid;grid-template-columns:${thermal?'48mm':'repeat(2, 94mm)'};gap:${thermal?'1mm':'3mm'};${thermal?'width:48mm;margin:0 auto;':''}}.label{break-inside:avoid;page-break-inside:avoid;border:${thermal?'0':'1px dashed #999'};padding:1.5mm 0;text-align:center;overflow-wrap:anywhere;min-height:25mm}.label svg{display:block;margin:1mm auto 0;max-width:none}.code{font:10px monospace}.no-print{padding:10px}@media print{.no-print{display:none}}</style></head><body><div class="no-print"><button onclick="window.print()">Print labels</button> Print at 100% / actual size; disable headers and footers.</div><div class="sheet">${labels.map(({p,b})=>`<div class="label"><strong>${esc(pharmacyProductName(p))}</strong><div>${esc([p.brand,p.form,p.batch?'Lot '+p.batch:''].filter(Boolean).join(' · '))}</div>${b.svg}<div class="code">${esc(accuBarcodeValue(p))}</div><div>${accuBarcodeInternal(accuBarcodeValue(p))?'ACCU INTERNAL':'EXISTING / EXTERNAL'}</div></div>`).join('')}</div></body></html>`;w.document.open();w.document.write(html);w.document.close();w.focus();}
function accuRenderBarcodeManager(target,tabs){if(!accuBarcodeRole()){target.innerHTML=tabs;return;}const s=accuBarcodeState,counts=accuBarcodeCounts(s.rows),rows=accuBarcodeRows(),missing=s.rows.filter(p=>!accuBarcodeValue(p)).length,dupes=s.rows.filter(p=>(counts.get(accuBarcodeValue(p))||0)>1).length;target.innerHTML=`${tabs}<div class="section-head"><h2>Barcode Management</h2><button class="secondary" id="abRefresh" ${s.busy?'disabled':''}>${s.busy?'Working…':'Refresh inventory'}</button></div><div class="grid grid-3 kpi-strip">${stat('Inventory records',s.rows.length,'')}${stat('Missing barcode',missing,'')}${stat('Duplicate records',dupes,'')}</div><div class="toolbar" style="flex-wrap:wrap"><select id="abFilter" aria-label="Barcode filter">${[['missing','Missing barcodes'],['placeholder','WALAYBARCODE only'],['all','All products'],['assigned','Assigned'],['internal','ACCU internal'],['existing','Existing / external'],['duplicates','Duplicates']].map(([k,l])=>`<option value="${k}" ${s.filter===k?'selected':''}>${l}</option>`).join('')}</select><input id="abSearch" class="search-input" placeholder="Search product, batch or barcode" value="${esc(s.search)}"><button class="primary" id="abGenerate" ${s.busy||!s.loaded?'disabled':''}>Generate selected missing</button><button class="secondary" id="abAll" ${s.busy||!s.loaded?'disabled':''}>${missing>500?'Generate next 500 missing':'Generate all missing'}</button><button class="secondary" id="abA4" ${s.busy||!s.loaded?'disabled':''}>Print A4 labels</button><button class="secondary" id="ab58" ${s.busy||!s.loaded?'disabled':''}>Print 58 mm labels</button></div><p class="muted">${s.selected.size} selected · one barcode per inventory record/selling unit. WALAYBARCODE is treated as missing. To convert only those records, filter WALAYBARCODE only, select visible rows, then Generate selected missing. Scan existing packaging codes first. Internal labels identify individual stock records, including batches.</p>${s.error?`<p role="alert" style="color:#b91c1c">${esc(s.error)}</p>`:''}<div class="table-wrap"><table class="responsive-table"><thead><tr><th><input id="abSelectAll" type="checkbox" aria-label="Select visible rows" ${rows.length&&rows.every(p=>s.selected.has(p.id))?'checked':''}></th><th>Product</th><th>Batch / Expiry</th><th>Barcode</th><th>Action</th></tr></thead><tbody>${rows.map((p,i)=>{const c=accuBarcodeValue(p),duplicate=(counts.get(c)||0)>1;return `<tr><td data-label="Select"><input type="checkbox" class="abSelect" data-i="${i}" ${s.selected.has(p.id)?'checked':''} aria-label="Select ${esc(pharmacyProductName(p))}"></td><td data-label="Product"><strong>${esc(pharmacyProductName(p))}</strong><br>${esc([p.brand,p.form].filter(Boolean).join(' · '))}</td><td data-label="Batch / Expiry">${esc(p.batch||'—')} / ${esc(p.expiry||'—')}</td><td data-label="Barcode">${c?`<strong>${esc(c)}</strong><br><span class="badge ${accuBarcodeInternal(c)?'blue':'green'}">${accuBarcodeInternal(c)?'ACCU internal':'Existing / external'}</span>${duplicate?'<br><span class="badge amber">Duplicate</span>':''}`:`<span class="badge amber">${accuBarcodePlaceholder(accuBarcodeRaw(p))?'Missing · WALAYBARCODE':'Missing'}</span>`}</td><td data-label="Action"><button class="small-btn abAssign" data-i="${i}" ${s.busy?'disabled':''}>${c?'Edit code':'Scan / assign'}</button>${!c?` <button class="small-btn abOne" data-i="${i}" ${s.busy?'disabled':''}>Generate</button>`:` <button class="small-btn abPrint" data-i="${i}" ${s.busy||duplicate?'disabled':''}>Print label</button>`}</td></tr>`}).join('')||'<tr><td colspan="5" class="empty">No matching records.</td></tr>'}</tbody></table></div>`;const by=id=>document.getElementById(id);by('abRefresh').onclick=accuBarcodeRefresh;by('abFilter').onchange=e=>{s.filter=e.target.value;s.selected.clear();renderPharmacy();};by('abSearch').oninput=e=>{s.search=e.target.value;renderPharmacy();const el=by('abSearch');el.focus();el.setSelectionRange(el.value.length,el.value.length);};by('abSelectAll').onchange=e=>{for(const p of rows)e.target.checked?s.selected.add(p.id):s.selected.delete(p.id);renderPharmacy();};target.querySelectorAll('.abSelect').forEach(el=>el.onchange=()=>{const id=rows[Number(el.dataset.i)].id;el.checked?s.selected.add(id):s.selected.delete(id);renderPharmacy();});target.querySelectorAll('.abAssign').forEach(el=>el.onclick=()=>accuBarcodeAssign(rows[Number(el.dataset.i)]));target.querySelectorAll('.abOne').forEach(el=>el.onclick=()=>accuBarcodeGenerate([rows[Number(el.dataset.i)].id]));target.querySelectorAll('.abPrint').forEach(el=>el.onclick=()=>accuBarcodePrint([rows[Number(el.dataset.i)].id]));by('abGenerate').onclick=()=>accuBarcodeGenerate([...s.selected]);by('abAll').onclick=()=>accuBarcodeGenerate(s.rows.filter(p=>!accuBarcodeValue(p)).slice(0,500).map(p=>p.id));by('abA4').onclick=()=>accuBarcodePrint([...s.selected]);by('ab58').onclick=()=>accuBarcodePrint([...s.selected],true);}

hydrateFromBackend();
