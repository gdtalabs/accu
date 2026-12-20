/* ACCU v27 operations. Authenticated, live data only. No patient or financial data in browser storage. */
(() => {
  let tab='', entity='clinic', product='', report={grain:'month',from:'',to:''}, request=0, busy=false, session='';
  const $=id=>document.getElementById(id);
  const e=x=>esc(x??'');
  const fmt=x=>x==null?'—':money(x);
  const dt=x=>x?new Date(x).toLocaleString('en-PH',{timeZone:'Asia/Manila'}):'—';
  const phDate=()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>parts.find(x=>x.type===k).value).join('-')};
  const option=(val,label,selected=false)=>`<option value="${e(val)}" ${selected?'selected':''}>${e(label)}</option>`;
  const button=(id,label,secondary=false)=>`<button type="button" id="${id}" class="${secondary?'secondary':'primary'}">${e(label)}</button>`;
  const field=(label,id,type='text',value='',attr='')=>`<div class="field"><label for="${id}">${e(label)}</label><input id="${id}" type="${type}" value="${e(value)}" ${attr}></div>`;
  const select=(label,id,opts)=>`<div class="field"><label for="${id}">${e(label)}</label><select id="${id}">${opts}</select></div>`;
  const table=(headers,rows)=>`<div class="table-wrap"><table class="responsive-table"><thead><tr>${headers.map(h=>`<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(row=>`<tr>${row.map((v,i)=>`<td data-label="${e(headers[i])}">${v}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}" class="empty">No records.</td></tr>`}</tbody></table></div>`;
  const role=()=>activeRole, manager=()=>['Administrator','Pharmacist'].includes(role());
  const allowed=()=>[
    ...(['Administrator','Cashier','Pharmacist','Pharmacy Assistant'].includes(role())?[['cash','Cash drawer']]:[]),
    ...(['Administrator','Pharmacist','Pharmacy Assistant'].includes(role())?[['stock','Stock reconciliation'],['batch','Batch & expiry']]:[]),
    ...(manager()?[['purchase','Suppliers & purchase orders']]:[]),
    ...(role()==='Administrator'?[['sales','Sales summaries'],['backup','Backup & recovery']]:[]),
    ...(['Administrator','Receptionist','Physician'].includes(role())?[['appointment','Appointments & follow-ups']]:[])
  ];
  async function rpc(action,p={}){
    const b=window.ACCUBackend;
    if(!b?.configured||!b.status.user)throw new Error('Sign in to the live database.');
    const uid=b.status.user.id,rr=role();
    const {data,error}=await b.client.rpc('accu27_ops',{p_action:action,p});
    if(error)throw error;
    if(uid!==b.status.user?.id||rr!==role())throw new Error('Session changed.');
    return data;
  }
  const val=id=>$(id)?.value??'';
  const on=(id,fn,event='click')=>{if($(id))$(id).addEventListener(event,fn)};
  function notify(msg,error=false){const el=$('ops27msg');if(el){el.textContent=msg;el.className='notice '+(error?'amber':'blue')}}
  async function mutate(fn,{stock=false}={}){
    if(busy)return;busy=true;const root=$('ops27body');root?.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=true);
    notify('Saving…');
    try{
      await ops27SyncQueue;
      await fn();
      if(stock){
        db.inventory=await window.ACCUBackend.refreshOpsInventory();
        // Update storefront availability from the verified stock source, asynchronously through existing sync.
      }
      await draw();notify('Saved successfully.');
    }catch(err){notify('Save not confirmed: '+(err.message||String(err))+'. Refresh to verify before retrying.',true);}
    finally{busy=false;if(root?.isConnected)root.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=false)}
  }
  async function stockRows(){return await rpc('stock_list')}
  function productOptions(rows){return option('','Select product')+rows.map(x=>option(x.id,(x.name||x.id)+' · '+(x.qty??'—')+' in stock',x.id===product)).join('')}
  function bindProduct(rows){
    on('opsProduct',()=>{product=val('opsProduct');draw()},'change');
    on('opsSearch',()=>{
      const q=val('opsSearch').toLowerCase();
      const el=$('opsProduct');if(!el)return;
      el.innerHTML=productOptions(rows.filter(x=>(x.name+' '+x.id).toLowerCase().includes(q)||x.id===product));
    },'input');
  }
  const productChooser=rows=>`<div class="form-grid">${field('Search products','opsSearch','search')}${select('Product','opsProduct',productOptions(rows))}</div>`;
  function renderCash(data,body){
    const own=data.shifts.find(s=>!s.closed_at&&s.operator_id===currentStaffUserId());
    body.innerHTML=`<div class="card"><h2>Cash drawer · ${e(entity)}</h2>
      <p class="muted">Open one drawer per account and entity. Cash sales and explicit cash diagnostic refunds saved after opening are captured. Non-cash payments are excluded. For uncertain refund methods, verify the tender and record an adjustment only if cash actually left the drawer.</p>
      ${select('Entity','opsEntity',(role()==='Pharmacist'||role()==='Pharmacy Assistant'?['pharmacy']:['clinic','pharmacy']).map(x=>option(x,x,entity===x)).join(''))}
      ${data.unassigned?`<div class="notice amber">${e(data.unassigned)} record(s) today were saved without an open drawer. Review before closing.</div>`:''}
      ${own?`<div class="grid grid-4" style="margin:12px 0">${stat('Opening',fmt(own.opening),dt(own.opened_at))}${stat('Expected cash',fmt(own.current_expected),'Opening + recorded cash movements')}${stat('Review refunds',fmt(own.current_review),'Verify tender; not deducted automatically')}</div>
      <h3>Cash movement</h3><div class="form-grid">${field('Signed cash adjustment (+ in / − out)','cashMove','number','','step="0.01"')}${field('Reason / reference','cashMoveReason')}</div>${button('cashAdjust','Record adjustment',true)}
      <hr><h3>Close drawer</h3><div class="form-grid">${field('Actual physical cash count','cashCount','number','','min="0" step="0.01"')}${field('Variance / unresolved refund explanation','cashCloseNote')}</div>${button('cashClose','Close drawer')}`:
      `<div class="form-grid">${field('Opening cash','cashOpenAmount','number','','min="0" step="0.01"')}</div>${button('cashOpen','Open drawer')}`}
      </div><div class="card" style="margin-top:14px"><h2>Shift history</h2>
      ${table(['Opened','Operator','Opening','Expected','Counted','Variance','Status','Details'],data.shifts.map((s,i)=>[e(dt(s.opened_at)),e(s.operator_id===currentStaffUserId()?'You':s.operator_id+' · '+s.operator_role),e(fmt(s.opening)),e(fmt(s.closed_at?s.expected:s.current_expected)),e(fmt(s.counted)),e(fmt(s.variance)),e(s.closed_at?'Closed '+dt(s.closed_at):'Open'),button('cashHist'+i,'View',true)]))}</div>`;
    on('opsEntity',()=>{entity=val('opsEntity');draw()},'change');
    on('cashOpen',()=>mutate(()=>rpc('cash_open',{entity,amount:val('cashOpenAmount')})));
    if(own){
      on('cashAdjust',()=>mutate(()=>rpc('cash_adjust',{entity,id:own.id,amount:val('cashMove'),note:val('cashMoveReason')})));
      on('cashClose',()=>{if(confirm('Confirm the drawer has been physically counted. Closing is final.'))mutate(()=>rpc('cash_close',{entity,id:own.id,amount:val('cashCount'),note:val('cashCloseNote')}))});
    }
    data.shifts.forEach((s,i)=>on('cashHist'+i,async()=>{try{const rows=await rpc('cash_events',{entity,id:s.id});modal('Cash movement history',`<p>Opening: ${e(fmt(s.opening))} · Closing note: ${e(s.closing_note||'—')}</p>${table(['Time','Source','Reference','Cash change','Needs review','Note'],rows.map(x=>[e(dt(x.occurred_at)),e(x.source),e(x.reference),e(fmt(x.amount)),e(fmt(x.review_amount)),e(x.note)]))}`,null,'Close')}catch(err){notify(err.message,true)}}));
  }
  function renderStock(rows,snapshot,history,body){
    body.innerHTML=`<div class="card"><h2>Physical inventory reconciliation</h2><p class="muted">Select a product and compare the current database quantity to the actual shelf count. Record the reason for any discrepancy. Quantities are checked again on save.</p>${productChooser(rows)}
    ${snapshot?`<div class="grid grid-4">${stat('System quantity',e(snapshot.qty),'As of latest refresh')}</div>
      ${manager()?`<div class="form-grid">${field('Physical quantity','physicalQty','number',snapshot.qty,'min="0" step="1"')}${field('Reason / count reference','physicalNote')}</div>${button('saveCount','Save reconciliation')}`:''}
      <h3 style="margin-top:16px">Movement history · latest 200</h3>${table(['When','Before','After','Change','Action','Reason','Staff ID'],history.map(x=>[e(dt(x.occurred_at)),e(x.before_qty),e(x.after_qty),e(Number(x.after_qty)-Number(x.before_qty)),e(x.action),e(x.reason),e(x.actor_id||'System/unknown')]))}`:'<p class="muted">Select a product to view its count history.</p>'}
      </div>`;
    bindProduct(rows);
    on('saveCount',()=>{if(confirm('Save the verified physical quantity?'))mutate(()=>rpc('stock_count',{id:product,qty:val('physicalQty'),expected:snapshot.qty,movement:snapshot.movement,note:val('physicalNote')}),{stock:true})});
    on('physicalQty',()=>{const n=Number(val('physicalQty'));notify('Difference from system count: '+(n-Number(snapshot.qty)))},'input');
  }
  function renderBatches(rows,snapshot,body){
    const count=snapshot?.count, stale=count&&String(count.last_movement)!==String(snapshot.movement);
    const batchRows=count?.batches||[];
    body.innerHTML=`<div class="card"><h2>Medication batch & expiry counts</h2>
      <div class="notice blue">Record actual batches and expiry dates. This is a physical lot-count register, not automatic lot dispensing. Recount after stock movements. Do not dispense expired stock; verify the actual batch before dispensing.</div>
      ${productChooser(rows)}
      ${snapshot?`<p><strong>System stock: ${e(snapshot.qty)}</strong> · ${count?'Last count '+e(dt(count.counted_at)):'No batch count'}</p>
      ${stale?'<div class="notice amber">Stock changed since this batch count. Quantities and expiry alerts below are historical until recounted.</div>':count?'<div class="notice blue">Batch count matches the last recorded stock movement.</div>':''}
      <div id="batchRows"></div>${manager()?`${button('addBatch','Add batch',true)} ${button('saveBatch','Save verified batches')}`:''}`:'<p>Select a product first.</p>'}</div>`;
    bindProduct(rows);
    const list=$('batchRows');if(!list)return;
    function addRow(row={}){
      const div=document.createElement('div');div.className='form-grid';div.style.margin='12px 0';
      const disabled=manager()?'':'disabled';
      const days=row.expiry?daysUntil(row.expiry):null;
      div.innerHTML=`<div class="field"><label>Batch / lot</label><input data-lot value="${e(row.lot)}" ${disabled}></div>
      <div class="field"><label>Expiry ${days!=null&&!isNaN(days)?(days<0?' · EXPIRED':days<=90?' · ≤90 days':''):''}</label><input data-exp type="date" value="${e(row.expiry)}" ${disabled}></div>
      <div class="field"><label>Quantity</label><input data-qty type="number" min="1" step="1" value="${e(row.qty??'')}" ${disabled}></div>${manager()?'<button class="secondary" type="button" data-remove>Remove</button>':''}`;
      div.querySelector('[data-remove]')?.addEventListener('click',()=>div.remove());list.appendChild(div);
    }
    batchRows.forEach(addRow);
    if(!batchRows.length&&manager()&&Number(snapshot.qty)>0)addRow();
    on('addBatch',()=>addRow());
    on('saveBatch',()=>{
      const batches=[...list.children].map(x=>({lot:x.querySelector('[data-lot]').value.trim(),expiry:x.querySelector('[data-exp]').value,qty:Number(x.querySelector('[data-qty]').value)}));
      if(batches.some(b=>!b.lot||!b.expiry||!(b.qty>0)))return notify('Enter a batch, expiry and positive quantity, or remove the empty row.',true);
      mutate(()=>rpc('batch_save',{id:product,expected:snapshot.qty,movement:snapshot.movement,batches}));
    });
  }
  function renderPurchase(rows,suppliers,orders,body){
    body.innerHTML=`<div class="card"><h2>Supplier directory</h2><div class="form-grid">${field('Supplier name','supName')}${field('Phone / email / contact','supContact')}</div>${button('addSupplier','Add supplier')}
      ${table(['Supplier','Contact'],suppliers.map(s=>[e(s.name),e(s.contact)]))}</div>
      <div class="card" style="margin-top:14px"><h2>New purchase order</h2><p class="muted">Create an order for one or more products. Receiving is all-or-nothing; record the delivery reference, verify all items first, then update the batch register. Create separate orders for partial deliveries.</p>
      ${select('Supplier','poSupplier',option('','Select supplier')+suppliers.map(s=>option(s.id,s.name)).join(''))}
      <div id="poLines"></div>${button('addPoLine','Add product',true)} ${button('createPo','Create order')}</div>
      <div class="card" style="margin-top:14px"><h2>Purchase order history</h2>
      ${table(['Order / date','Supplier','Products','Status','Reference','Action'],orders.map((o,i)=>[e(o.id)+'<br>'+e(dt(o.created_at)),e(o.supplier_name),o.lines.map(l=>e(rows.find(x=>x.id===l.id)?.name||l.id)+' × '+e(l.qty)+(l.unitCost!=null?' @ '+e(fmt(l.unitCost)):'')).join('<br>'),e(o.state),e(o.receipt_ref||'—'),o.state==='Ordered'?button('receive'+i,'Receive all')+' '+button('cancel'+i,'Cancel',true):'—']))}</div>`;
    on('addSupplier',()=>mutate(()=>rpc('supplier_add',{name:val('supName'),contact:val('supContact')})));
    const lines=$('poLines');
    function addLine(){
      const div=document.createElement('div');div.className='form-grid';div.style.margin='10px 0';
      div.innerHTML=`<div class="field"><label>Product</label><select data-product>${option('','Select product')+rows.map(x=>option(x.id,x.name||x.id)).join('')}</select></div><div class="field"><label>Quantity</label><input data-qty type="number" min="1" step="1"></div><div class="field"><label>Quoted unit cost (optional)</label><input data-cost type="number" min="0" step="0.01"></div><button class="secondary" type="button" data-remove>Remove</button>`;
      div.querySelector('[data-remove]').onclick=()=>div.remove();lines.appendChild(div);
    }
    addLine();on('addPoLine',addLine);
    on('createPo',()=>mutate(()=>rpc('po_add',{supplier:val('poSupplier'),lines:[...lines.children].map(x=>({id:x.querySelector('[data-product]').value,qty:Number(x.querySelector('[data-qty]').value),unitCost:x.querySelector('[data-cost]').value===''?null:Number(x.querySelector('[data-cost]').value)}))})));
    orders.forEach((o,i)=>{
      on('receive'+i,()=>{const note=prompt('Actual delivery reference. Confirm that ALL ordered quantities were physically received and checked.');if(note?.trim()&&confirm('Add all ordered quantities to inventory?'))mutate(()=>rpc('po_receive',{id:o.id,note}),{stock:true})});
      on('cancel'+i,()=>{const note=prompt('Reason for cancellation');if(note?.trim())mutate(()=>rpc('po_cancel',{id:o.id,note}))});
    });
  }
  function renderSales(rows,body){
    const sum=(key)=>rows.reduce((a,b)=>a+Number(b[key]||0),0);
    body.innerHTML=`<div class="card"><h2>Internal sales summaries</h2><p class="muted">Clinic and pharmacy are separate entities. Refunds and store credits shown separately by recorded date. Not a statutory sales report or BIR invoice.</p>
      <div class="form-grid">${select('Group by','salesGrain',['day','month','year'].map(x=>option(x,x==='day'?'Daily':x==='month'?'Monthly':'Annual',x===report.grain)).join(''))}${field('From','salesFrom','date',report.from)}${field('To','salesTo','date',report.to)}</div>
      ${button('runReport','Apply')} ${button('exportReport','Export CSV',true)}
      <div class="grid grid-4" style="margin-top:12px">${stat('Recorded sales',fmt(sum('gross')),'Before refunds')}${stat('Refunds',fmt(sum('refunds')),'Actual recorded refunds')}${stat('Store credit',fmt(sum('credits')),'Separate non-cash liability')}${stat('Sales less refunds',fmt(sum('gross')-sum('refunds')),'Internal summary only')}</div>
      ${table(['Period','Entity','Transactions','Sales','Refunds','Store credits','Sales less refunds'],rows.map(x=>[e(x.period),e(x.entity),e(x.transactions),e(fmt(x.gross)),e(fmt(x.refunds)),e(fmt(x.credits)),e(fmt(Number(x.gross)-Number(x.refunds)))]))}</div>`;
    on('runReport',()=>{const from=val('salesFrom'),to=val('salesTo');if(!from||!to||from>to||(Date.parse(to)-Date.parse(from))/86400000>3660)return notify('Choose a valid date range of up to ten years.',true);report={grain:val('salesGrain'),from,to};draw()});
    on('exportReport',()=>{const csv=['Period,Entity,Transactions,Sales,Refunds,Store credits,Sales less refunds',...rows.map(x=>[x.period,x.entity,x.transactions,x.gross,x.refunds,x.credits,(Number(x.gross)-Number(x.refunds)).toFixed(2)].join(','))].join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='ACCU-internal-sales-'+report.grain+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  }
  function renderAppointments(rows,body){
    const patients=[...db.patients].sort((a,b)=>String(a.name).localeCompare(String(b.name)));
    const doctors=activeDoctors();
    const own=role()==='Physician';
    const urgent=rows.filter(x=>x.state==='Scheduled'&&!x.reminded_at&&Date.parse(x.due_at)<Date.now()+86400000);
    body.innerHTML=`<div class="card"><h2>Appointments & follow-up reminders</h2>
      ${urgent.length?`<div class="notice amber">${urgent.length} appointment(s) overdue or due within 24 hours without a recorded reminder.</div>`:''}
      <p class="muted">Staff reminder list. Contact the patient via an approved, consented channel and then mark the reminder as sent. The system does not automatically email or text patients.</p>
      <div class="form-grid">${field('Search patient','opsPatientSearch','search')}${select('Patient','opsPatient',option('','Select patient')+patients.map(p=>option(p.id,p.name+' · '+(p.mrn||p.id))).join(''))}
      ${own?'':select('Physician','opsDoctor',option('','Select physician')+doctors.map(d=>option(d.id,d.name)).join(''))}
      ${select('Type','opsApptKind',option('Appointment','Appointment')+option('Follow-up','Follow-up'))}
      ${field('Date & time (Philippine time)','opsDue','datetime-local')}</div>${button('saveAppointment','Schedule')}
      </div><div class="card" style="margin-top:14px"><h2>Reminder worklist</h2>
      ${table(['Due (PHT)','Patient','Physician','Type','Status','Reminder','Action'],rows.map((x,i)=>[e(dt(x.due_at)),e(x.patient_name||x.patient_id),e(x.practitioner_name||x.practitioner_id),e(x.kind),e(x.state==='Scheduled'&&Date.parse(x.due_at)<Date.now()?'Overdue':x.state),e(dt(x.reminded_at)),x.state==='Scheduled'?button('reminded'+i,'Mark contacted',true)+' '+button('done'+i,'Complete',true)+' '+button('cancelAppt'+i,'Cancel',true):'—']))}
      </div>`;
    on('opsPatientSearch',()=>{const q=val('opsPatientSearch').toLowerCase();$('opsPatient').innerHTML=option('','Select patient')+patients.filter(p=>[p.name,p.mrn,p.id].join(' ').toLowerCase().includes(q)).map(p=>option(p.id,p.name+' · '+(p.mrn||p.id))).join('')},'input');
    on('saveAppointment',()=>{const due=val('opsDue');if(!due)return notify('Choose an appointment date and time.',true);mutate(()=>rpc('appointment_add',{patient:val('opsPatient'),doctor:val('opsDoctor'),kind:val('opsApptKind'),due:due+':00+08:00'}))});
    rows.forEach((x,i)=>{on('reminded'+i,()=>{if(confirm('Confirm that the approved patient reminder was actually sent or communicated.'))mutate(()=>rpc('appointment_update',{id:x.id,state:'Reminded'}))});on('done'+i,()=>mutate(()=>rpc('appointment_update',{id:x.id,state:'Completed'})));on('cancelAppt'+i,()=>{if(confirm('Cancel appointment?'))mutate(()=>rpc('appointment_update',{id:x.id,state:'Cancelled'}))})});
  }
  async function draw(){
    const root=$('operations');if(!root||activeView!=='operations')return;
    const key=currentStaffUserId()+':'+role();if(session!==key){session=key;product='';entity=['Pharmacist','Pharmacy Assistant'].includes(role())?'pharmacy':'clinic';}
    const tabs=allowed();if(!tabs.some(([id])=>id===tab))tab=tabs[0]?.[0];
    if(!tab){root.innerHTML='';return}
    const seq=++request,chosen=tab;
    root.innerHTML=`<div class="inline-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:14px">${tabs.map(([id,label],i)=>button('opsTab'+i,label,id!==tab)).join('')} ${button('opsRefresh','Refresh',true)}</div><div id="ops27msg" role="status" aria-live="polite"></div><div id="ops27body" aria-live="polite"><p>Loading live records…</p></div>`;
    tabs.forEach(([id],i)=>on('opsTab'+i,()=>{if(!busy){tab=id;draw()}}));on('opsRefresh',()=>{if(!busy)draw()});
    const body=$('ops27body');const live=()=>request===seq&&activeView==='operations'&&tab===chosen&&session===currentStaffUserId()+':'+role();
    try{
      if(chosen==='cash'){const data=await rpc('cash_list',{entity});if(live())renderCash(data,body)}
      else if(chosen==='stock'||chosen==='batch'){
        const rows=await stockRows();if(!live())return;
        if(product&&!rows.some(x=>x.id===product))product='';
        const snapshot=product?await rpc('batch_get',{id:product}):null;
        const history=chosen==='stock'&&product?await rpc('stock_history',{id:product}):[];
        if(live())chosen==='stock'?renderStock(rows,snapshot,history,body):renderBatches(rows,snapshot,body);
      }else if(chosen==='purchase'){const [rows,suppliers,orders]=await Promise.all([stockRows(),rpc('supplier_list'),rpc('po_list')]);if(live())renderPurchase(rows,suppliers,orders,body)}
      else if(chosen==='sales'){
        if(!report.from){const d=phDate();report.from=d.slice(0,4)+'-01-01';report.to=d}
        const rows=await rpc('sales',report);if(live())renderSales(rows,body);
      }else if(chosen==='appointment'){const rows=await rpc('appointment_list');if(live())renderAppointments(rows,body)}
      else if(chosen==='backup'){body.innerHTML='<div class="card"><h2>Backup & recovery</h2><div class="notice amber">Backup scheduling and restore testing are not verified from this browser. No database credentials belong in client code.</div><p>Use the secure server-side backup scripts in the v27 package. Schedule daily exports, verify encrypted off-site copies, and test restoring into an isolated environment. Include Auth, Storage files and deployment configuration in the recovery plan. Never restore directly to the live clinic for a test.</p><p>Last backup and last restore test must be verified by the administrator from the secure job logs.</p></div>'}
    }catch(err){if(live()){body.innerHTML='<div class="notice amber">Unable to load operations. Check migration 24, authorization and connectivity, then refresh.</div>';notify(err.message||String(err),true)}}
  }
  window.openOpsAppointment27=()=>{tab='appointment';showView('operations')};
  window.ops27DashboardReminder=async()=>{
    if(!['Administrator','Receptionist','Physician'].includes(role())||!window.ACCUBackend?.status?.user)return;
    const target=$('dashboard');if(!target)return;
    const uid=currentStaffUserId(),rr=role();
    target.querySelector?.('#ops27DashboardReminder')?.remove();const box=document.createElement('div');box.id='ops27DashboardReminder';box.className='card';box.style.marginBottom='14px';
    const hdr=document.createElement('h3');hdr.textContent='Appointments & follow-ups';box.appendChild(hdr);
    const info=document.createElement('p');info.textContent='Checking reminders…';box.appendChild(info);
    const btn=document.createElement('button');btn.type='button';btn.className='secondary';btn.textContent='Open reminder worklist';btn.onclick=()=>{tab='appointment';showView('operations')};box.appendChild(btn);
    target.prepend(box);
    try{const count=await rpc('appointment_due_count');if(box.isConnected&&uid===currentStaffUserId()&&rr===role())info.textContent=count+' overdue or due within 24 hours, not yet contacted.';}
    catch{if(box.isConnected)info.textContent='Reminder count unavailable. Refresh or open Operations.';}
  };
  if(typeof window.setInterval==='function')window.setInterval(()=>{if(!document.hidden&&typeof activeView!=='undefined'&&activeView==='dashboard')window.ops27DashboardReminder?.()},300000);
  window.renderOperations27=()=>{if(!busy)draw()};
})();
