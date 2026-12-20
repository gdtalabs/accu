(function(){
  const cfg=window.ACCU_CONFIG||{};
  const configured=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase?.createClient);
  const client=configured?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
  const status={mode:configured?'supabase':'unconfigured',user:null,profile:null,lastSync:null,error:null};
  async function getProfile(){
    if(!client)return null;
    const {data:{user},error}=await client.auth.getUser(); if(error||!user){status.user=null;status.profile=null;return null}
    status.user=user;
    const {data,error:pe}=await client.from('profiles').select('*').eq('user_id',user.id).single();
    if(pe) throw pe;
    if(data && data.active===false){
      await client.auth.signOut();
      status.user=null;status.profile=null;
      throw new Error('This staff account is disabled. Contact the administrator.');
    }
    status.profile=data; return data;
  }
  async function logAuthActivity(event,metadata={}){
    if(!client||!status.user||!status.profile)return false;
    const row={user_id:status.user.id,profile_email:status.profile.email||status.user.email||'',profile_name:status.profile.full_name||'',role:status.profile.role||'',event,user_agent:navigator.userAgent||'',metadata};
    const {error}=await client.from('auth_activity_logs').insert(row);if(error){console.warn('Auth activity log skipped',error.message);return false}return true;
  }
  async function signIn(email,password){
    const {error}=await client.auth.signInWithPassword({email,password});
    if(error)throw error;
    const profile=await getProfile();
    await logAuthActivity('LOGIN',{source:'web'});
    return profile;
  }
  async function signOut(){if(client&&status.user){await logAuthActivity('LOGOUT',{source:'web'});await client.auth.signOut()}status.user=null;status.profile=null}
  let inventoryBaseline=new Map(), inventoryViewBaseline=new Map(), inventoryBaselineUser=null;
  function setInventoryBaseline(rows){inventoryBaselineUser=status.user?.id;inventoryBaseline=new Map(rows.map(r=>[r.local_id,JSON.parse(JSON.stringify(r.data))]));acceptInventoryView(rows.map(r=>r.data));}
  function acceptInventoryView(rows){inventoryViewBaseline=new Map(rows.map(x=>[x.id,JSON.parse(JSON.stringify(x))]));}
  function canonical27(x){if(Array.isArray(x))return x.map(canonical27);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical27(x[k])]));return x}
  function same27(a,b){return JSON.stringify(canonical27(a))===JSON.stringify(canonical27(b))}
  async function refreshOpsInventory(){const rows=await fetchMedicineRows();setInventoryBaseline(rows);if(['Administrator','Pharmacist'].includes(status.profile?.role))await syncStoreCatalog(rows.map(r=>r.data));return rows.map(r=>r.data)}
  async function saveChangedInventory(inventory){
    if(inventoryBaselineUser!==status.user?.id)throw new Error('Refresh inventory before changing stock.');
    for(const item of inventory||[]){
      const before=inventoryBaseline.get(item.id)||null, prior=inventoryViewBaseline.get(item.id)||null;
      if(same27(prior,item))continue;
      const changed=prior?Object.fromEntries(Object.entries(item).filter(([k,v])=>!same27(v,prior[k]))):item;
      const after=before?{...before,...changed}:item;
      const {data,error}=await client.rpc('accu27_save_product',{p_id:item.id,p_before:before,p_after:after});
      if(error)throw error;inventoryBaseline.set(item.id,data);inventoryViewBaseline.set(item.id,JSON.parse(JSON.stringify(item)));
    }
  }
  async function persistManualSale(txn){
    if(txn.entity==='pharmacy'){const {data,error}=await client.rpc('accu27_pharmacy_checkout',{t:txn});if(error)throw error;return data;}
    const {error}=await client.from('transactions').insert({local_id:txn.id,stable_uuid:txn.uuid,data:txn});
    if(error)throw error;return txn;
  }
  async function fetchMedicineRows(){
    const role=status.profile?.role||'';
    const rows=[];
    for(let start=0;;start+=200){
      const q=role==='Pharmacy Assistant'?client.rpc('get_pharmacy_inventory_for_current_user'):client.from('medicines').select('*').is('archived_at',null).order('created_at',{ascending:true}).order('local_id');
      const {data,error}=await q.range(start,start+199);if(error)throw error;
      rows.push(...(data||[]));if((data||[]).length<200)return rows;
    }
  }
  async function listArchivedPharmacy(){
    if(!status.user||!['Administrator','Pharmacist'].includes(status.profile?.role))throw new Error('Pharmacy archive access denied.');
    const rows=[];for(let start=0;;start+=200){const {data,error}=await client.rpc('accu_recently_deleted_pharmacy').range(start,start+199);if(error)throw error;rows.push(...(data||[]));if((data||[]).length<200)return rows;}
  }
  async function archivePharmacyProduct(id,restore,reason=''){
    if(!status.user||!['Administrator','Pharmacist'].includes(status.profile?.role))throw new Error('Pharmacy archive access denied.');
    const {data,error}=await client.rpc('accu_archive_pharmacy_product',{p_id:id,p_restore:restore,p_reason:reason});if(error)throw error;return data;
  }
  async function checkActivePharmacyCart(lines){
    const rows=await fetchMedicineRows();const map=new Map(rows.map(r=>[r.local_id,r.data]));
    for(const line of lines){const m=map.get(line.refId);if(!m)throw new Error(line.name+' is no longer active. Remove it from the cart and refresh inventory.');if(Number(m.qty||0)<Number(line.qty||0))throw new Error('Stock changed for '+line.name+'. Refresh inventory before continuing.');}
  }
  const mapPatient=r=>({...r.data,mrn:r.mrn||'',rowVersion:r.updated_at||null});
  const mapEncounter=r=>({...r.data,encounterNo:r.encounter_no||'',rowVersion:r.updated_at||null});
  async function pagedRows(table,select='*'){
    const out=[];for(let start=0;;start+=200){const {data,error}=await client.from(table).select(select).order('local_id').range(start,start+199);if(error)throw error;out.push(...(data||[]));if((data||[]).length<200)return out;}
  }
  async function loadPatientDirectory(){if(!status.user)throw new Error('Sign in required.');return (await pagedRows('patients','data,mrn,updated_at')).map(mapPatient);}
  async function lookupPatientMrn(mrn){if(!status.user)throw new Error('Sign in required.');const {data,error}=await client.from('patients').select('data,mrn,updated_at').eq('mrn',mrn).maybeSingle();if(error)throw error;return data?mapPatient(data):null;}
  async function identityAudit(action){try{const {error}=await client.from('audit_logs').insert({action,actor_role:status.profile?.role});if(error)console.warn('Identity audit skipped',error.message);}catch(e){console.warn('Identity audit skipped',e.message);}}
  async function savePatientIdentity(id,values,existing=false,reason='',version=null){
    if(!status.user||!['Administrator','Receptionist'].includes(status.profile?.role))throw new Error('Registration access denied.');
    if(existing){const {data,error}=await client.rpc('accu_audited_patient_edit',{p_id:id,p_fields:values,p_reason:reason,p_version:version});if(error)throw error;await identityAudit('Updated patient '+id);return mapPatient(data);}
    const uuid=crypto.randomUUID();const record={...values,id,uuid,identifiers:[{system:'urn:accu:patient-id',value:id}]};
    const {data,error}=await client.from('patients').insert({local_id:id,stable_uuid:uuid,data:record}).select('data,mrn,updated_at').single();if(error)throw error;await identityAudit('Registered patient '+data.mrn);return mapPatient(data);
  }
  async function createEncounterIdentity(record){
    if(!status.user||!['Administrator','Receptionist'].includes(status.profile?.role))throw new Error('Registration access denied.');
    const {data,error}=await client.from('encounters').insert({local_id:record.id,stable_uuid:record.uuid,data:record}).select('data,encounter_no,updated_at').single();if(error)throw error;await identityAudit('Created encounter '+data.encounter_no);return mapEncounter(data);
  }
  function mapService(r){return {...r.data,id:r.local_id,archivedAt:r.archived_at||null,archivedBy:r.archived_by||null,archivedReason:r.archived_reason||'',catalogRevision:r.catalog_revision??0};}
  async function loadServiceCatalog(){if(!status.user)throw new Error('Sign in required.');return (await pagedRows('services','local_id,data,archived_at,archived_by,archived_reason,catalog_revision')).map(mapService);}
  async function manageService(id,action,fields={},revision=null,reason=''){
    if(!status.user||status.profile?.role!=='Administrator')throw new Error('Administrator access required.');
    const {data,error}=await client.rpc('accu_manage_service',{p_id:id||'',p_action:action,p_fields:fields,p_revision:revision,p_reason:reason});if(error)throw error;return mapService(data);
  }
  async function loadDiagnosticPackages(){
    if(!client||!status.user||!['Administrator','Physician','Cashier','Receptionist','Medical Technologist','Radiologic Technologist','Radiologist'].includes(status.profile?.role))throw new Error('Package catalog access required.');
    const out=[];for(let start=0;;start+=200){const {data,error}=await client.from('diagnostic_packages').select('*').order('id').range(start,start+199);if(error)throw error;out.push(...(data||[]));if((data||[]).length<200)return out;}
  }
  async function saveDiagnosticPackage(row,fields){
    if(!client||!status.user||status.profile?.role!=='Administrator')throw new Error('Administrator access required.');
    const {data,error}=await client.rpc('accu_save_diagnostic_package',{p_id:row?.id||null,p_revision:row?.revision??null,p_name:fields.name,p_mode:fields.mode,p_price:fields.price,p_members:fields.members,p_active:fields.active});if(error)throw error;return data;
  }
  async function createPackageHandoff(patient,selection,doctor,reference,date,indication,confirmed){
    if(!client||!status.user||!['Administrator','Cashier','Receptionist','Medical Technologist','Radiologic Technologist'].includes(status.profile?.role))throw new Error('Diagnostic request encoding access required.');
    const {data,error}=await client.rpc('accu_create_walkin_handoff',{p_patient:patient,p_selection:selection,p_doctor:doctor,p_reference:reference,p_date:date,p_indication:indication||'',p_confirmed:confirmed===true});if(error)throw error;return data;
  }
  async function loadWorkspace(){
    if(!client)return null;
    const tables=['patients','practitioners','encounters','lab_orders','radiology_orders','services','lab_supplies','lab_supply_movements','transactions','pharmacy_returns','diagnostic_refunds','online_orders','cashier_queue'];
    // Independent RLS-protected reads in a small concurrency pool, with paginated reads kept intact.
    const uid=status.user?.id,role=status.profile?.role,out={};
    if(!uid||!role)throw new Error('Sign in required.');
    let settings;
    const tasks=tables.map(t=>async()=>{
      if(['patients','encounters','services','lab_orders','radiology_orders'].includes(t)||(role==='Physician'&&t==='practitioners')){
        try{out[t]=await pagedRows(t);}
        catch(e){if(role!=='Physician'&&['lab_orders','radiology_orders'].includes(t)){console.warn('Diagnostic orders unavailable',e.message);out[t]=[];}else throw e;}
        return;
      }
      const {data,error}=await client.from(t).select('*').order('created_at',{ascending:true});
      out[t]=error?[]:data||[];
    });
    tasks.push(async()=>{try{out.medicines=await fetchMedicineRows()}catch(e){console.warn('Medicine inventory load skipped',e.message);out.medicines=[]}});
    tasks.push(async()=>{const {data,error}=await client.from('app_settings').select('*');if(error)throw error;settings=data});
    let next=0;
    await Promise.all(Array.from({length:Math.min(5,tasks.length)},async()=>{while(next<tasks.length){const task=tasks[next++];await task();}}));
    if(status.user?.id!==uid||status.profile?.role!==role)throw new Error('Session changed. Sign in again.');
    setInventoryBaseline(out.medicines);
    const get=(k,fallback)=>settings?.find(x=>x.key===k)?.value||fallback;
    return {
      patients:out.patients.map(mapPatient), practitioners:out.practitioners.map(x=>x.data), consultations:out.encounters.map(mapEncounter), labOrders:out.lab_orders.map(x=>x.data), radiologyOrders:out.radiology_orders.map(x=>x.data), services:out.services.map(mapService), inventory:out.medicines.map(x=>x.data), labSupplies:out.lab_supplies.map(x=>x.data), labSupplyMovements:out.lab_supply_movements.map(x=>x.data), transactions:out.transactions.map(x=>x.data), pharmacyReturns:out.pharmacy_returns.map(x=>x.data), diagnosticRefunds:(out.diagnostic_refunds||[]).map(x=>x.data), onlineOrders:out.online_orders.map(x=>x.data), cashierQueue:(out.cashier_queue||[]).map(x=>({id:x.id,encounterId:x.encounter_local_id,encounter_local_id:x.encounter_local_id,patientId:x.patient_local_id,patient_local_id:x.patient_local_id,patientName:x.patient_name,patient_name:x.patient_name,queueNo:x.queue_no,queue_no:x.queue_no,doctorName:x.doctor_name,doctor_name:x.doctor_name,specialty:x.specialty,pfAmount:Number(x.pf_amount||0),pf_amount:Number(x.pf_amount||0),billingInstruction:x.billing_instruction,billing_instruction:x.billing_instruction,labItems:x.lab_items||[],lab_items:x.lab_items||[],labAmount:Number(x.lab_amount||0),lab_amount:Number(x.lab_amount||0),totalDue:Number(x.total_due||0),total_due:Number(x.total_due||0),status:x.status,transactionId:x.transaction_local_id,createdAt:x.created_at,rowVersion:x.updated_at})), clinic:get('clinic',{}), pharmacyEntity:get('pharmacyEntity',{}), meta:get('meta',{}), audit:[]
    };
  }
  async function upsertRows(table,rows,options={}){
    if(!rows.length)return true;
    const {error}=await client.from(table).upsert(rows,{onConflict:'local_id',ignoreDuplicates:!!options.ignoreDuplicates});
    if(error){console.warn('Supabase sync skipped',table,error.message);return false}
    return true;
  }
  async function syncStoreCatalog(inventory){
    if(!client)return;
    const rows=(inventory||[]).map(p=>({
      inventory_local_id:p.id,
      name:(p.productType||'Medicine')==='Medicine'?`${p.generic||p.productName||''}${p.strength?` ${p.strength}`:''}`.trim():(p.productName||p.brand||p.generic||p.id),
      generic_name:p.generic||'', brand_name:p.brand||'', category:p.category||'', product_type:p.productType||'Medicine',
      price:Number(p.sell||0), image_url:p.imageUrl||'', description:p.onlineDescription||'', prescription_required:!!p.prescriptionRequired,
      online_enabled:!!p.onlineEnabled, available:Number(p.qty||0)>0&&(!p.expiry||new Date(`${p.expiry}T23:59:59`)>=new Date()), updated_at:new Date().toISOString()
    }));
    if(!rows.length)return;
    const {error}=await client.from('store_products').upsert(rows,{onConflict:'inventory_local_id'});
    if(error)console.warn('Store catalog sync skipped',error.message);
  }
  async function syncStockQuantities(inventory){
    for(const p of inventory||[]){
      const {error}=await client.rpc('update_pharmacy_stock_qty',{p_local_id:p.id,p_qty:Number(p.qty||0)});
      if(error)console.warn('Stock quantity sync skipped',p.id,error.message);
    }
  }
  async function updateOnlineOrderState(orderId,statusValue,rxApproved=null){
    if(!client)throw new Error('Supabase is not configured.');
    const {data,error}=await client.rpc('update_online_order_state',{p_local_id:orderId,p_status:statusValue,p_rx_approved:rxApproved});
    if(error)throw error;
    return data||null;
  }
  async function refreshPharmacyState(){
    if(!client)throw new Error('Supabase is not configured.');
    const [medicineRows,o]=await Promise.all([
      fetchMedicineRows(),
      client.from('online_orders').select('*').order('created_at',{ascending:true})
    ]);
    if(o.error)throw o.error;
    setInventoryBaseline(medicineRows||[]);
    return {inventory:(medicineRows||[]).map(x=>x.data),onlineOrders:(o.data||[]).map(x=>x.data)};
  }
  async function syncWorkspace(db,action,role){
    if(!client)return;
    const appRole=role||status.profile?.role||'Unknown';
    const rows=(arr,extra={})=>(arr||[]).map(x=>({local_id:x.id||x.localId||crypto.randomUUID(),stable_uuid:x.uuid||null,data:x,...extra}));
    const full=(table,arr)=>upsertRows(table,rows(arr));
    const insertOnly=async(table,arr)=>{if(!await upsertRows(table,rows(arr),{ignoreDuplicates:true}))throw new Error(table+' save failed');};

    if(appRole==='Administrator'){
      // Patients and encounters are saved individually by their authorized workflows.
      await full('practitioners',db.practitioners);
      // Diagnostic order updates use the protected per-order workflow RPCs.
      await saveChangedInventory(db.inventory); await full('lab_supplies',db.labSupplies); await full('lab_supply_movements',db.labSupplyMovements);
      await insertOnly('transactions',db.transactions.filter(t=>!t.sourceEncounterId)); await insertOnly('pharmacy_returns',db.pharmacyReturns); await insertOnly('diagnostic_refunds',db.diagnosticRefunds||[]); await syncStoreCatalog((await fetchMedicineRows()).map(x=>x.data));
      for(const [key,value] of Object.entries({clinic:db.clinic,pharmacyEntity:db.pharmacyEntity,meta:db.meta})){
        const {error}=await client.from('app_settings').upsert({key,value},{onConflict:'key'}); if(error)console.warn('Settings sync skipped',key,error.message);
      }
    }else if(appRole==='Receptionist'){
      // Patient registration, encounter creation and queue updates are direct database writes.
    }else if(appRole==='Physician'){
      // Physician writes use savePaperConsultation only; never sync orders or other encounters.
    }else if(appRole==='Medical Technologist'){
      await full('lab_supplies',db.labSupplies); await full('lab_supply_movements',db.labSupplyMovements);
    }else if(appRole==='Radiologic Technologist'||appRole==='Radiologist'){
      // Radiology reports and status are saved via versioned RPCs only.
    }else if(appRole==='Pharmacist'){
      await saveChangedInventory(db.inventory); await insertOnly('transactions',db.transactions.filter(t=>!t.sourceEncounterId)); await insertOnly('pharmacy_returns',db.pharmacyReturns); await syncStoreCatalog((await fetchMedicineRows()).map(x=>x.data));
    }else if(appRole==='Pharmacy Assistant'){
      await saveChangedInventory(db.inventory); await insertOnly('transactions',db.transactions.filter(t=>!t.sourceEncounterId)); await insertOnly('pharmacy_returns',db.pharmacyReturns);
    }else if(appRole==='Cashier'){
      await insertOnly('transactions',db.transactions.filter(t=>!t.sourceEncounterId)); await insertOnly('diagnostic_refunds',db.diagnosticRefunds||[]);
    }
    if(action){const {error}=await client.from('audit_logs').insert({action,actor_role:appRole});if(error)console.warn('Audit sync failed',error.message)}
    status.lastSync=new Date().toISOString(); status.error=null;
  }
  async function loadPatientEmr(patientId){
    if(!client||!status.user||!['Administrator','Physician','Receptionist','Radiologist'].includes(status.profile?.role))throw new Error('Patient record access denied.');
    const role=status.profile.role,uid=status.user.id,clinical=['Administrator','Physician'].includes(role);
    const p=await client.from('patients').select('data,mrn,updated_at').eq('local_id',patientId).maybeSingle();if(p.error)throw p.error;if(!p.data)throw new Error('Patient not found or not assigned to your account.');
    async function rows(table,key,select,order){const all=[];for(let start=0;;start+=200){const {data,error}=await client.from(table).select(select).eq(key,patientId).order(order,{ascending:true}).range(start,start+199);if(error)throw error;all.push(...(data||[]));if((data||[]).length<200)break;}return all;}
    const [c,l,r,n,h,requests]=await Promise.all([
      rows('encounters','data->>patientId','data,encounter_no,updated_at','local_id'),rows('lab_orders','data->>patientId','data','local_id'),rows('radiology_orders','data->>patientId','data','local_id'),
      clinical?rows('emr_encounter_notes','patient_local_id','*','encounter_local_id'):[],clinical?rows('emr_patient_histories','patient_local_id','*','practitioner_local_id'):[],clinical?rows('physician_diagnostic_requests','patient_local_id','*','encounter_local_id'):[]
    ]);
    if(status.user?.id!==uid||status.profile?.role!==role)throw new Error('Session changed. Sign in again.');
    const byDate=(a,b)=>String(b.date||'').localeCompare(String(a.date||''));const consultations=c.map(mapEncounter).sort(byDate);
    if(role==='Physician'&&!consultations.length)throw new Error('Patient is not assigned to your account.');
    return {patient:mapPatient(p.data),consultations,labs:l.map(x=>x.data).sort(byDate),rads:r.map(x=>x.data).sort(byDate),notes:n,histories:h,requests};
  }
  async function loadPrescriptions(patientId){
    if(!client||!status.user||!['Administrator','Physician'].includes(status.profile?.role))throw new Error('Clinical access required.');
    const all=[];for(let start=0;;start+=200){const {data,error}=await client.from('clinical_prescriptions').select('*').eq('patient_local_id',patientId).order('created_at',{ascending:false}).order('id',{ascending:true}).range(start,start+199);if(error)throw error;all.push(...(data||[]));if((data||[]).length<200)break;}return all;
  }
  async function savePrescription(id,encounter,items,instructions){
    if(!client||!status.user||status.profile?.role!=='Physician')throw new Error('Physician account required.');
    const {data,error}=await client.rpc('accu_save_prescription',{p_id:id,p_encounter:encounter,p_items:items,p_instructions:instructions});if(error)throw error;return data;
  }
  async function voidPrescription(id,reason){
    if(!client||!status.user||status.profile?.role!=='Physician')throw new Error('Physician account required.');
    const {error}=await client.rpc('accu_void_prescription',{p_id:id,p_reason:reason});if(error)throw error;
  }
  async function saveEmrEncounter(id,notes,revision,completion){
    if(!client)throw new Error('Backend not connected.');const {data,error}=await client.rpc('accu_save_emr_encounter',{p_encounter:id,p_notes:notes,p_revision:revision,p_completion:completion});if(error)throw error;return data;
  }
  async function completeWithDiagnostics(id,notes,revision,completion,selection,destination,indication,externalFacility,externalTests){
    if(!client||!status.user||!['Physician','Administrator'].includes(status.profile?.role))throw new Error('Physician access required.');
    const {data,error}=await client.rpc('accu_complete_with_diagnostics',{p_encounter:id,p_notes:notes,p_revision:revision,p_completion:completion,p_selection:selection,p_destination:destination,p_indication:indication,p_external_facility:externalFacility,p_external_tests:externalTests});if(error)throw error;return data;
  }
  async function loadPhysicianDiagnosticRequest(encounterId){
    if(!client||!status.user||!['Physician','Administrator'].includes(status.profile?.role))throw new Error('Clinical access required.');
    const {data,error}=await client.from('physician_diagnostic_requests').select('*').eq('encounter_local_id',encounterId).maybeSingle();if(error)throw error;return data;
  }
  async function diagnosticPaymentStatus(orderId){const {data,error}=await client.rpc('accu_diagnostic_payment_status',{p_order:orderId});if(error)throw error;return data;}
  async function saveEmrHistory(id,history,revision){
    if(!client)throw new Error('Backend not connected.');const {data,error}=await client.rpc('accu_save_emr_history',{p_encounter:id,p_history:history,p_revision:revision});if(error)throw error;return data;
  }
  async function savePaperConsultation(localId,patch){
    if(!client)throw new Error('Backend not connected.');
    const {data,error}=await client.rpc('accu_save_paper_consultation',{p_local_id:localId,p_patch:patch});
    if(error)throw error;return data;
  }
  async function loadNewDiagnosticOrder(table,id){
    const role=status.profile?.role,uid=status.user?.id;
    if(!client||!uid||!(table==='lab_orders'?['Administrator','Medical Technologist'].includes(role):table==='radiology_orders'&&['Administrator','Radiologic Technologist','Radiologist'].includes(role)))throw new Error('Diagnostic worklist access denied.');
    const {data,error}=await client.from(table).select('data').eq('local_id',id).maybeSingle();if(error)throw error;if(!data)return null;
    const p=await client.from('patients').select('data,mrn,updated_at').eq('local_id',data.data.patientId).maybeSingle();if(p.error)console.warn('Patient identity refresh unavailable',p.error.message);
    if(status.user?.id!==uid||status.profile?.role!==role)throw new Error('Session changed.');
    return {order:data.data,patient:p.data?mapPatient(p.data):null};
  }
  async function diagnosticWorkflowRpc(name,args,roles){
    const uid=status.user?.id,role=status.profile?.role;
    if(!client||!uid||!roles.includes(role))throw new Error('Diagnostic workflow access denied.');
    const {data,error}=await client.rpc(name,args);if(error)throw error;
    if(status.user?.id!==uid||status.profile?.role!==role)throw new Error('Session changed.');
    return data;
  }
  async function updateLabWorkflow(order,action,next,note,components){
    return diagnosticWorkflowRpc('accu_update_lab_workflow',{p_order:order.id,p_revision:Number(order.workflowRevision||0),p_action:action,p_status:next,p_note:note,p_components:components},['Administrator','Medical Technologist']);
  }
  async function updateRadiologyStatus(order,next){
    return diagnosticWorkflowRpc('accu_update_radiology_status',{p_order:order.id,p_revision:Number(order.workflowRevision||0),p_status:next},['Administrator','Radiologic Technologist','Radiologist']);
  }
  async function loadRadiologyReview(id){
    return diagnosticWorkflowRpc('accu_get_radiology_review',{p_order:id},['Administrator','Radiologic Technologist','Radiologist']);
  }
  async function saveRadiologyReview(order,draft,action,payload){
    const roles=action==='submit'?['Radiologic Technologist']:['Radiologist'];
    return diagnosticWorkflowRpc('accu_radiology_review',{p_order:order.id,p_order_revision:Number(order.workflowRevision||0),p_revision:Number(draft?.revision||0),p_action:action,p_payload:payload},roles);
  }
  async function loadRadiologyWorklist(){
    const uid=status.user?.id,role=status.profile?.role;
    if(!client||!uid||!['Administrator','Receptionist','Radiologic Technologist','Radiologist'].includes(role))throw new Error('Radiology worklist access denied.');
    const [orders,patients]=await Promise.all([pagedRows('radiology_orders','data'),pagedRows('patients','data,mrn,updated_at')]);
    if(status.user?.id!==uid||status.profile?.role!==role)throw new Error('Session changed.');
    return {orders:orders.map(x=>x.data),patients:patients.map(mapPatient)};
  }
  async function loadFinalRadiologyPrint(id){
    const uid=status.user?.id,role=status.profile?.role;
    if(!client||!uid||!['Administrator','Physician','Radiologist'].includes(role))throw new Error('Final report access denied.');
    const {data,error}=await client.from('radiology_orders').select('data').eq('local_id',id).maybeSingle();
    if(error)throw error;if(!data||data.data.status!=='Final')throw new Error('Final report not found or not authorized.');
    const p=await client.from('patients').select('data,mrn,updated_at').eq('local_id',data.data.patientId).maybeSingle();if(p.error)throw p.error;
    if(!p.data||status.user?.id!==uid||status.profile?.role!==role)throw new Error('Patient access denied or session changed.');
    return {patient:mapPatient(p.data),rads:[data.data]};
  }
  async function loadLabWorklist(){
    const role=status.profile?.role,uid=status.user?.id;
    if(!client||!uid||!['Administrator','Medical Technologist'].includes(role))throw new Error('Lab worklist access denied.');
    const [orders,patients]=await Promise.all([pagedRows('lab_orders','data'),pagedRows('patients','data,mrn,updated_at')]);
    if(status.user?.id!==uid||status.profile?.role!==role)throw new Error('Session changed.');
    return {orders:orders.map(x=>x.data),patients:patients.map(mapPatient)};
  }
  async function loadReleasedLabPrint(orderId){
    const uid=status.user?.id,role=status.profile?.role;
    if(!client||!uid||role!=='Medical Technologist')throw new Error('Laboratory access required.');
    const {data:row,error}=await client.from('lab_orders').select('local_id,data').eq('local_id',orderId).maybeSingle();
    if(error)throw error;
    const order=row?.data;
    if(!order||order.status!=='Released'||!order.patientId)throw new Error('Released laboratory result not found.');
    const patient=await client.from('patients').select('data,mrn,updated_at').eq('local_id',order.patientId).maybeSingle();
    if(patient.error)throw patient.error;
    if(!patient.data)throw new Error('Patient unavailable.');
    if(status.user?.id!==uid||status.profile?.role!==role)throw new Error('Session changed.');
    return {patient:mapPatient(patient.data),labs:[order],rads:[],consultations:[],notes:[],histories:[],requests:[]};
  }
  async function loadPhysicianClinical(){
    if(!client||status.profile?.role!=='Physician')throw new Error('Physician sign-in required.');
    const tables={patients:'patients',consultations:'encounters',labOrders:'lab_orders',radiologyOrders:'radiology_orders',practitioners:'practitioners'};
    const out={};await Promise.all(Object.entries(tables).map(async ([key,table])=>{const data=await pagedRows(table,table==='patients'?'data,mrn,updated_at':table==='encounters'?'data,encounter_no,updated_at':'data');out[key]=data.map(table==='patients'?mapPatient:table==='encounters'?mapEncounter:r=>r.data);}));return out;
  }
  async function listProfiles(){
    if(!client)return [];
    const {data,error}=await client.from('profiles')
      .select('user_id,email,full_name,role,active,must_change_password,password_changed_at,created_at,updated_at')
      .order('full_name',{ascending:true});
    if(error)throw error;
    return data||[];
  }
  async function listPhysicianDirectory(){
    if(!client||status.profile?.role!=='Administrator')throw new Error('Administrator access required.');
    return (await pagedRows('practitioners','local_id,data')).map(r=>({...r.data,id:r.local_id}));
  }
  async function savePhysicianAssignment(id,fields){
    if(!client||status.profile?.role!=='Administrator')throw new Error('Administrator access required.');
    if(!['OB-GYNE','Pediatrics','Internal Medicine'].includes(fields.specialty)||!fields.name)throw new Error('Invalid physician specialty or name.');
    const [directory,profiles]=await Promise.all([listPhysicianDirectory(),listProfiles()]);
    const uid=fields.userId||'';
    if(uid&&!profiles.some(p=>p.user_id===uid&&p.role==='Physician'))throw new Error('Select a valid physician login.');
    if(uid&&directory.some(p=>p.id!==id&&p.userId===uid))throw new Error('This login already belongs to another physician directory entry.');
    let result;
    if(id){
      const {data:old,error:readError}=await client.from('practitioners').select('data').eq('local_id',id).single();if(readError)throw readError;
      if(old.data.role!=='Physician'||(old.data.userId&&old.data.userId!==uid))throw new Error('Existing physician login links cannot be reassigned here.');
      const updated={...old.data,...fields,id};
      result=await client.from('practitioners').update({data:updated,updated_at:new Date().toISOString()}).eq('local_id',id).eq('data',JSON.stringify(old.data)).select('data,local_id').single();
    }else{
      const uuid=crypto.randomUUID(),localId='PRAC-'+uuid;const record={...fields,id:localId,uuid,codeSystem:'',code:''};
      result=await client.from('practitioners').insert({local_id:localId,stable_uuid:uuid,data:record}).select('data,local_id').single();
    }
    if(result.error)throw result.error;
    await identityAudit('Updated physician directory '+result.data.local_id);
    return {...result.data.data,id:result.data.local_id};
  }
  async function invokeStaffManager(payload){
    if(!client)throw new Error('Supabase is not configured.');
    const {data,error}=await client.functions.invoke('manage-staff-user',{body:payload});
    if(error)throw error;
    if(data?.error)throw new Error(data.error);
    return data;
  }
  async function createStaffUser({email,fullName,role,temporaryPassword}){
    return invokeStaffManager({action:'create',email,fullName,role,temporaryPassword});
  }
  async function resetStaffPassword(userId,temporaryPassword){
    return invokeStaffManager({action:'reset-password',userId,temporaryPassword});
  }
  async function updateStaffProfile(userId,patch){
    if(!client)throw new Error('Supabase is not configured.');
    const allowed={};
    if(typeof patch.full_name==='string')allowed.full_name=patch.full_name;
    if(typeof patch.role==='string')allowed.role=patch.role;
    if(typeof patch.active==='boolean')allowed.active=patch.active;
    allowed.updated_at=new Date().toISOString();
    const {error}=await client.from('profiles').update(allowed).eq('user_id',userId);
    if(error)throw error;
    return true;
  }
  async function changeOwnPassword(newPassword,currentPassword){
    if(!client)throw new Error('Supabase is not configured.');
    if(!newPassword || newPassword.length<10)throw new Error('New password must be at least 10 characters.');
    const attributes={password:newPassword};
    if(currentPassword)attributes.current_password=currentPassword;
    const {error}=await client.auth.updateUser(attributes);
    if(error)throw error;
    const {error:rpcError}=await client.rpc('complete_first_login_password_change');
    if(rpcError)throw rpcError;
    if(status.profile){
      status.profile.must_change_password=false;
      status.profile.password_changed_at=new Date().toISOString();
    }
    return true;
  }
  async function updateConsultQueue({localId,specialty,practitionerId,doctor,status:queueStatus,queueNo}){
    if(!client)throw new Error('Backend not connected.');
    const {data,error}=await client.rpc('reception_update_encounter_queue',{p_local_id:localId,p_specialty:specialty,p_practitioner_id:practitionerId||'',p_doctor:doctor||'',p_status:queueStatus,p_queue_no:queueNo||''});
    if(error)throw error;return data;
  }
  async function updateConsultIntake({localId,specialty,practitionerId,doctor,status:queueStatus,queueNo,chief,vitals,reason,version}){
    const {data,error}=await client.rpc('accu_audited_intake',{p_id:localId,p_action:'edit',p_fields:{specialty,practitionerId,doctor,status:queueStatus,queueNo,chief,vitals},p_reason:reason,p_version:version});if(error)throw error;return mapEncounter(data);
  }
  async function cancelEncounter(id,reason,version){const {data,error}=await client.rpc('accu_audited_intake',{p_id:id,p_action:'cancel',p_fields:{},p_reason:reason,p_version:version});if(error)throw error;return mapEncounter(data);}
  async function changeCashierHandoff(id,action,amount,reason,version){const {data,error}=await client.rpc('accu_audited_cashier_handoff',{p_id:id,p_action:action,p_amount:amount,p_reason:reason,p_version:version});if(error)throw error;return data;}
  async function loadCorrectionHistory(scope){const {data,error}=await client.from('accu_correction_history').select('*').eq('area',scope).order('created_at',{ascending:false}).limit(200);if(error)throw error;return data||[];}
  async function getPaidDetails(id){const {data,error}=await client.from('transactions').select('data,updated_at').eq('local_id',id).single();if(error)throw error;return data;}
  async function editPaidDetails(id,buyer,invoice,reason,version){const {data,error}=await client.rpc('accu_edit_paid_details',{p_id:id,p_buyer:buyer,p_invoice_ref:invoice,p_reason:reason,p_version:version});if(error)throw error;return data;}
  async function payCashierHandoff(txn,version){const {data,error}=await client.rpc('accu_pay_handoff',{p_txn:txn,p_version:version});if(error)throw error;return data;}
  async function doctorReadyForPatient(localId){
    if(!client)throw new Error('Backend not connected.');
    const {data,error}=await client.rpc('doctor_ready_for_patient',{p_local_id:localId});
    if(error)throw error;return data;
  }
  async function markCashierQueuePaid(encounterLocalId,transactionLocalId){
    if(!client)throw new Error('Backend not connected.');
    const {data,error}=await client.rpc('cashier_mark_paid',{p_encounter_local_id:encounterLocalId,p_transaction_local_id:transactionLocalId});
    if(error)throw error;return data;
  }
  async function loadCashierQueue(){
    if(!client)return [];
    const {data,error}=await client.from('cashier_queue').select('*').order('created_at',{ascending:true});
    if(error)throw error;
    return (data||[]).map(x=>({id:x.id,encounterId:x.encounter_local_id,encounter_local_id:x.encounter_local_id,patientId:x.patient_local_id,patient_local_id:x.patient_local_id,patientName:x.patient_name,patient_name:x.patient_name,queueNo:x.queue_no,queue_no:x.queue_no,doctorName:x.doctor_name,doctor_name:x.doctor_name,specialty:x.specialty,pfAmount:Number(x.pf_amount||0),pf_amount:Number(x.pf_amount||0),billingInstruction:x.billing_instruction,billing_instruction:x.billing_instruction,labItems:x.lab_items||[],lab_items:x.lab_items||[],labAmount:Number(x.lab_amount||0),lab_amount:Number(x.lab_amount||0),totalDue:Number(x.total_due||0),total_due:Number(x.total_due||0),status:x.status,transactionId:x.transaction_local_id,createdAt:x.created_at,rowVersion:x.updated_at}));
  }
  async function loadAuthActivity(limit=200){
    if(!client)return [];
    const {data,error}=await client.from('auth_activity_logs').select('*').order('created_at',{ascending:false}).limit(limit);
    if(error)throw error;return data||[];
  }
  async function sendPatientResult(kind,localId){
    if(!client)throw new Error('Backend not connected.');
    const {data,error}=await client.functions.invoke('send-patient-result',{body:{kind,localId}});
    if(error)throw error;if(data?.error)throw new Error(data.error);return data;
  }
  async function loadCommunications(){
    if(!client||!status.user)return {notifications:[],reads:[],messages:[]};
    const [n,r,m]=await Promise.all([
      client.from('notifications').select('*').order('created_at',{ascending:false}).limit(120),
      client.from('notification_reads').select('*').eq('user_id',status.user.id),
      client.from('department_messages').select('*').order('created_at',{ascending:false}).limit(120)
    ]);
    if(n.error)throw n.error;if(r.error)throw r.error;if(m.error)throw m.error;
    return {notifications:n.data||[],reads:r.data||[],messages:m.data||[]};
  }
  async function markNotificationRead(notificationId,acknowledge=false){
    if(!client||!status.user)throw new Error('Sign in required.');
    const now=new Date().toISOString();
    const row={notification_id:notificationId,user_id:status.user.id,read_at:now};
    if(acknowledge)row.acknowledged_at=now;
    const {error}=await client.from('notification_reads').upsert(row,{onConflict:'notification_id,user_id'});
    if(error)throw error;return true;
  }
  async function markAllNotificationsRead(notificationIds=[]){
    if(!client||!status.user)return false;
    const now=new Date().toISOString();
    const rows=(notificationIds||[]).map(id=>({notification_id:id,user_id:status.user.id,read_at:now}));
    if(!rows.length)return true;
    const {error}=await client.from('notification_reads').upsert(rows,{onConflict:'notification_id,user_id'});
    if(error)throw error;return true;
  }
  async function loadMessageRecipients(){
    if(!client||!status.user)return [];
    const {data,error}=await client.rpc('list_message_recipients');
    if(error)throw error;
    return data||[];
  }
  async function sendInternalMessage({recipientType='department',targetDepartment='',targetUserId='',targetSpecialty='',subject='',body='',contextType='',contextLocalId='',replyTo=null}){
    if(!client||!status.user||!status.profile)throw new Error('Sign in required.');
    const payload={recipient_type:recipientType,target_department:targetDepartment||'',target_user_id:targetUserId||null,target_specialty:targetSpecialty||'',sender_user_id:status.user.id,sender_role:status.profile.role,subject:subject||'',body:body||'',context_type:contextType||'',context_local_id:contextLocalId||'',reply_to:replyTo||null};
    const {data,error}=await client.from('department_messages').insert(payload).select().single();
    if(error)throw error;return data;
  }
  async function sendDepartmentMessage({targetDepartment,subject,body,contextType='',contextLocalId='',replyTo=null}){
    return sendInternalMessage({recipientType:'department',targetDepartment,subject,body,contextType,contextLocalId,replyTo});
  }
  let communicationsChannel=null;
  function subscribeCommunications(onChange){
    if(!client||communicationsChannel)return communicationsChannel;
    communicationsChannel=client.channel(`accu-communications-${status.user?.id||'staff'}`)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications'},payload=>onChange?.('notification',payload.new))
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'department_messages'},payload=>onChange?.('message',payload.new))
      .subscribe();
    return communicationsChannel;
  }
  async function unsubscribeCommunications(){if(client&&communicationsChannel){await client.removeChannel(communicationsChannel);communicationsChannel=null}}
  window.ACCUBackend={acceptInventoryView,refreshOpsInventory,persistManualSale,updateLabWorkflow,updateRadiologyStatus,loadRadiologyReview,saveRadiologyReview,loadRadiologyWorklist,loadFinalRadiologyPrint,loadPrescriptions,savePrescription,voidPrescription,loadDiagnosticPackages,saveDiagnosticPackage,createPackageHandoff,loadLabWorklist,loadReleasedLabPrint,completeWithDiagnostics,loadPhysicianDiagnosticRequest,diagnosticPaymentStatus,loadNewDiagnosticOrder,getPaidDetails,editPaidDetails,cancelEncounter,changeCashierHandoff,loadCorrectionHistory,payCashierHandoff,configured,client,status,loadServiceCatalog,manageService,listArchivedPharmacy,archivePharmacyProduct,checkActivePharmacyCart,getProfile,signIn,signOut,loadWorkspace,syncWorkspace,loadPatientDirectory,lookupPatientMrn,savePatientIdentity,createEncounterIdentity,loadPatientEmr,saveEmrEncounter,saveEmrHistory,savePaperConsultation,loadPhysicianClinical,listProfiles,listPhysicianDirectory,savePhysicianAssignment,createStaffUser,resetStaffPassword,updateStaffProfile,changeOwnPassword,updateOnlineOrderState,refreshPharmacyState,updateConsultQueue,updateConsultIntake,doctorReadyForPatient,markCashierQueuePaid,loadCashierQueue,loadAuthActivity,sendPatientResult,loadCommunications,loadMessageRecipients,markNotificationRead,markAllNotificationsRead,sendInternalMessage,sendDepartmentMessage,subscribeCommunications,unsubscribeCommunications};
})();
