(function(){
  'use strict';

  const CFG = {
    minCodeLength: 1,
    scannerGapMs: 75,
    scanResetMs: 180,
    toastMs: 1800
  };

  let scanBuffer = '';
  let lastKeyAt = 0;
  let resetTimer = null;
  let inputIdleTimer = null;
  let mode = 'sales';
  let owner = null;
  let lastInputAt = 0;
  let rapidInput = 0;
  function sessionKey(){return String(typeof currentStaffUserId==='function'?currentStaffUserId():'')+'|'+String(typeof activeRole==='undefined'?'':activeRole);}
  function clearPending(){clearTimeout(resetTimer);clearTimeout(inputIdleTimer);scanBuffer='';lastKeyAt=0;lastInputAt=0;rapidInput=0;}
  function resetMode(){mode='sales';owner=null;clearPending();}
  function syncMode(){
    const check=mode==='price';
    for(const name of ['sales','price']){const b=document.getElementById('barcodeMode-'+name);if(b){b.setAttribute('aria-pressed',String(mode===name));b.classList.toggle('selected',mode===name);}}
    const hint=document.getElementById('barcodeModeHint');if(hint)hint.textContent=check?'Read-only: scanning shows product details without adding to cart.':'Scan to add one selling unit to the current transaction.';
    const b=document.getElementById('pharmacyBarcodeAddBtn');if(b)b.textContent=check?'Check price':'Add';
    const r=document.getElementById('barcodePriceResult');if(r){r.hidden=true;r.replaceChildren();}
  }
  function changeMode(next){clearPending();mode=next;owner=sessionKey();const input=scannerInput();if(input)input.value='';syncMode();window.refreshPharmacyPosCatalog?.();input?.focus({preventScroll:true});}
  window.accuPharmacyScannerMode=()=>owner===sessionKey()?mode:'sales';
  function priceResult(p){
    const r=document.getElementById('barcodePriceResult');if(!r)return;
    r.replaceChildren();r.hidden=false;
    const add=(tag,txt,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=txt;r.appendChild(el);return el;};
    add('strong',pharmacyProductName(p),'barcode-result-name');
    if(p.brand)add('span','Brand: '+p.brand);
    add('div',p.sell!==null&&p.sell!==undefined&&p.sell!==''&&Number.isFinite(Number(p.sell))?money(p.sell):'Price not recorded','barcode-result-price');
    add('span','Selling price per configured inventory unit (before transaction discounts).');
    add('span','Stock: '+String(p.qty??'Not recorded'));
    add('span','Batch: '+(p.batch||'Not recorded')+' · Expiry: '+(p.expiry||'Not recorded'));
    add('span','Barcode: '+String(p.barcode??''));
    if(p.prescriptionRequired)add('span','Prescription required','barcode-result-warning');
    if(p.expiry&&daysUntil(p.expiry)<0)add('span','Expired — not for sale','barcode-result-warning');
    if(Number(p.qty||0)<=0)add('span','Out of stock','barcode-result-warning');
  }

  function isPharmacyPosVisible(){
    const pos = document.getElementById('pos');
    if(!pos) return false;
    const style = window.getComputedStyle(pos);
    if(style.display === 'none' || style.visibility === 'hidden') return false;
    return pos.classList.contains('active') && typeof currentSaleEntity==='function' && currentSaleEntity()==='pharmacy' && /Pharmacy Products/i.test(pos.textContent || '');
  }

  function scannerInput(){
    return document.getElementById('pharmacyBarcodeScan');
  }

  function posSearchInput(){
    const pos = document.getElementById('pos');
    if(!pos) return null;
    const headings = [...pos.querySelectorAll('h2')];
    const pharmacyHeading = headings.find(h => /Pharmacy Products/i.test(h.textContent || ''));
    const card = pharmacyHeading?.closest('.card');
    return card?.querySelector('input.search-input') || null;
  }

  function productButtons(){
    const pos = document.getElementById('pos');
    if(!pos) return [];
    const headings = [...pos.querySelectorAll('h2')];
    const pharmacyHeading = headings.find(h => /Pharmacy Products/i.test(h.textContent || ''));
    const card = pharmacyHeading?.closest('.card');
    return card ? [...card.querySelectorAll('.catalog .catalog-item')] : [];
  }

  function toast(message, kind='ok'){
    let box = document.getElementById('barcodeScannerToast');
    if(!box){
      box = document.createElement('div');
      box.id = 'barcodeScannerToast';
      box.className = 'barcode-scanner-toast';
      document.body.appendChild(box);
    }
    box.className = `barcode-scanner-toast ${kind}`;
    box.textContent = message;
    box.classList.add('show');
    clearTimeout(box._hideTimer);
    box._hideTimer = setTimeout(()=>box.classList.remove('show'), CFG.toastMs);
  }

  function setSearchValue(code){
    const search = posSearchInput();
    if(!search) return false;
    search.value = code;
    search.dispatchEvent(new Event('input', {bubbles:true}));
    return true;
  }

  function normalizeCode(value){
    return String(value || '').trim().replace(/\s+/g,'');
  }

  function processBarcode(rawCode){
    const code = String(rawCode ?? '').trim();
    clearPending();
    if(!code) return;
    if(!isPharmacyPosVisible() || currentSaleEntity()!=='pharmacy' || !can('checkout') || document.querySelector('#modalRoot .modal-backdrop')) return;
    if(owner!==sessionKey()){resetMode();owner=sessionKey();syncMode();const stale=scannerInput();if(stale)stale.value='';return;}
    const input=scannerInput(); if(input) input.value='';
    const result=document.getElementById('barcodePriceResult');if(result){result.hidden=true;result.replaceChildren();}
    if(code.replace(/\s+/g,'').toUpperCase()==='WALAYBARCODE'){toast('Missing barcode. Ask the pharmacist to assign or generate a code.','warn');return;}
    // Only the actual barcode is authoritative. Never match product names or SKU fragments.
    const matches=(db.inventory||[]).filter(p=>String(p.barcode??'').trim()===code);
    if(matches.length!==1){toast(matches.length?`Duplicate barcode ${code}. Ask the pharmacist to resolve it.`:`No product found for barcode ${code}.`,matches.length?'warn':'error');return;}
    processProduct(matches[0]);
  }

  function processProduct(p){
    if(mode==='price'){priceResult(p);scannerInput()?.focus({preventScroll:true});return;}
    const inCart=cart.filter(x=>x.kind==='Pharmacy'&&x.refId===p.id).reduce((n,x)=>n+Number(x.qty||0),0);
    if(!(Number(p.qty)>inCart) || (p.expiry&&daysUntil(p.expiry)<0)){toast('Out of stock or expired: '+pharmacyProductName(p),'warn');return;}
    if(p.sell===null||p.sell===undefined||p.sell===''||!Number.isFinite(Number(p.sell))||Number(p.sell)<0){toast('Invalid selling price: '+pharmacyProductName(p),'warn');return;}
    if(!window.addMedicine(p.id)){toast('Unable to add product. Refresh and try again.','warn');return;}
    toast(`${pharmacyProductName(p)} added to cart.`, 'ok');
    injectScannerUI();scannerInput()?.focus({preventScroll:true});
  }

  // Manual product choices use the same mode and stock rules as scans.
  // Select a specific inventory row, not a possibly duplicated barcode.
  window.accuPharmacySelectProduct=function(id){
    clearPending();
    if(!isPharmacyPosVisible()||!can('checkout')||document.querySelector('#modalRoot .modal-backdrop'))return;
    if(owner!==sessionKey()){toast('Scanner is not ready. Refresh the POS and try again.','warn');return;}
    const p=(db.inventory||[]).find(x=>String(x.id)===String(id));
    if(!p){toast('Product not found. Refresh and try again.','warn');return;}
    const input=scannerInput();if(input)input.value='';
    processProduct(p);
  };

  window.scanPharmacyBarcode = function(value){
    const input = scannerInput();
    processBarcode(value ?? input?.value ?? '');
  };

  function injectScannerUI(){
    if(!isPharmacyPosVisible()){if(owner!==null)resetMode();return;}
    if(typeof can!=='function'||!can('checkout')){resetMode();return;}
    if(owner!==sessionKey()){resetMode();owner=sessionKey();syncMode();}
    if(document.getElementById('pharmacyBarcodePanel')) return;

    const search = posSearchInput();
    if(!search) return;
    const field = search.closest('.field') || search.parentElement;
    if(!field) return;

    const panel = document.createElement('div');
    panel.id = 'pharmacyBarcodePanel';
    panel.className = 'barcode-scanner-panel';
    panel.innerHTML = `
      <div class="barcode-scanner-title">
        <span aria-hidden="true">▥</span>
        <div><strong>Barcode Scanner</strong><small>Scan product barcode or type the code</small></div>
      </div>
      <div class="barcode-mode-switch" role="group" aria-label="Scanner mode">
        <button type="button" id="barcodeMode-sales" aria-pressed="true">Sales Mode</button>
        <button type="button" id="barcodeMode-price" aria-pressed="false">Price Check</button>
      </div>
      <div id="barcodeModeHint" class="barcode-mode-hint"></div>
      <div class="barcode-scanner-controls">
        <input id="pharmacyBarcodeScan" inputmode="text" autocomplete="off" enterkeyhint="done" placeholder="Scan barcode…" aria-label="Scan pharmacy product barcode">
        <button type="button" class="primary" id="pharmacyBarcodeAddBtn">Add</button>
      </div>
      <div id="barcodePriceResult" class="barcode-price-result" role="status" aria-live="polite" hidden></div>
    `;
    field.parentElement?.insertBefore(panel, field);

    syncMode();
    window.refreshPharmacyPosCatalog?.();
    document.getElementById('barcodeMode-sales')?.addEventListener('click',()=>changeMode('sales'));
    document.getElementById('barcodeMode-price')?.addEventListener('click',()=>changeMode('price'));
    const input = scannerInput();
    input?.addEventListener('input', ()=>{
      clearTimeout(inputIdleTimer);
      const candidate = normalizeCode(input.value);
      const now=performance.now();rapidInput=now-lastInputAt<=CFG.scannerGapMs?rapidInput+1:1;lastInputAt=now;
      if(candidate.length < 4 || rapidInput<4) return;
      // Auto-submit rapid keyboard-wedge input without a suffix. Manual typing can use Enter or the action button.
      const modeAtInput=mode, ownerAtInput=owner;
      inputIdleTimer = setTimeout(()=>{if(input.isConnected&&document.activeElement===input&&mode===modeAtInput&&owner===ownerAtInput)processBarcode(input.value);}, 180);
    });
    input?.addEventListener('blur',()=>{clearTimeout(inputIdleTimer);lastInputAt=0;rapidInput=0;});
    input?.addEventListener('keydown', e=>{
      if(e.key === 'Enter' || e.key === 'Tab'){
        e.preventDefault();
        clearTimeout(inputIdleTimer);
        processBarcode(input.value);
      }
    });
    document.getElementById('pharmacyBarcodeAddBtn')?.addEventListener('click', ()=>{
      clearTimeout(inputIdleTimer);
      processBarcode(input?.value);
    });
    // If the POS just opened and nothing else is being edited, make the scanner
    // field ready immediately for keyboard-wedge USB/Bluetooth scanners.
    const active = document.activeElement;
    if(!active || active === document.body || active === document.documentElement){
      setTimeout(()=>{if(input?.isConnected&&isPharmacyPosVisible()&&!document.querySelector('#modalRoot .modal-backdrop')&&(!document.activeElement||document.activeElement===document.body||document.activeElement===document.documentElement))input.focus({preventScroll:true});},30);
    }
  }

  function injectStyles(){
    if(document.getElementById('barcodeScannerStyles')) return;
    const style = document.createElement('style');
    style.id = 'barcodeScannerStyles';
    style.textContent = `
      .barcode-scanner-panel{border:1px solid #dbe4ee;background:#f8fbff;border-radius:14px;padding:12px;margin:0 0 14px;display:grid;gap:10px}
      .barcode-scanner-title{display:flex;gap:9px;align-items:center;color:#153b66}.barcode-scanner-title>span{font-size:22px}.barcode-scanner-title strong{display:block;font-size:14px}.barcode-scanner-title small{display:block;color:#64748b;margin-top:2px}
      .barcode-mode-switch{display:grid;grid-template-columns:1fr 1fr;gap:6px}.barcode-mode-switch button{min-height:40px;border:1px solid #cbd5e1;border-radius:9px;background:white;color:#153b66;font:inherit;font-weight:600;cursor:pointer;padding:8px}.barcode-mode-switch button.selected{background:#153b66;border-color:#153b66;color:white}.barcode-mode-hint{font-size:12px;color:#475569}.barcode-price-result:not([hidden]){display:grid;gap:5px;border:1px solid #93c5fd;border-radius:10px;background:#fff;padding:12px;color:#153b66;overflow-wrap:anywhere}.barcode-price-result[hidden]{display:none}.barcode-result-name{font-size:16px}.barcode-result-price{font-size:26px;font-weight:750;color:#146c43}.barcode-price-result span{font-size:12px}.barcode-price-result .barcode-result-warning{color:#9a3412;font-weight:700}
      .barcode-scanner-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}.barcode-scanner-controls input{min-width:0;width:100%;min-height:44px;border:1px solid #cbd5e1;border-radius:10px;padding:9px 11px;background:#fff;font:inherit}
      .barcode-scanner-toast{position:fixed;left:50%;bottom:88px;transform:translate(-50%,18px);z-index:99999;max-width:min(92vw,520px);padding:11px 14px;border-radius:12px;color:#fff;background:#163b66;box-shadow:0 12px 30px rgba(15,23,42,.28);opacity:0;pointer-events:none;transition:.18s ease;text-align:center;font-size:14px}.barcode-scanner-toast.show{opacity:1;transform:translate(-50%,0)}.barcode-scanner-toast.warn{background:#9a6700}.barcode-scanner-toast.error{background:#a61b1b}.barcode-scanner-toast.ok{background:#146c43}
      @media(max-width:640px){.barcode-scanner-controls{grid-template-columns:1fr}.barcode-scanner-controls .primary{width:100%}.barcode-scanner-toast{bottom:78px}}
    `;
    document.head.appendChild(style);
  }

  // Keyboard-wedge scanners usually type the barcode very quickly and send Enter.
  // Detect that pattern when focus is not inside an editable field.
  document.addEventListener('keydown', e=>{
    if(!isPharmacyPosVisible() || !can('checkout') || document.querySelector('#modalRoot .modal-backdrop') || e.ctrlKey || e.altKey || e.metaKey) {clearPending();return;}
    const target = e.target;
    const editable = target && (target.matches?.('input,textarea,select,[contenteditable="true"]'));
    if(editable){clearTimeout(resetTimer);scanBuffer='';return;}

    const now = performance.now();
    if(e.key === 'Enter' || e.key === 'Tab'){
      if(scanBuffer.length >= 4){
        e.preventDefault();
        const code = scanBuffer;
        clearTimeout(resetTimer);
        scanBuffer = '';
        processBarcode(code);
      }
      return;
    }
    if(e.key.length !== 1) return;
    if(now - lastKeyAt > CFG.scannerGapMs) scanBuffer = '';
    scanBuffer += e.key;
    lastKeyAt = now;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(()=>{const value=scanBuffer;scanBuffer='';if(value.length>=4)processBarcode(value);}, CFG.scanResetMs);
  }, true);

  injectStyles();
  const observer = new MutationObserver(()=>injectScannerUI());
  observer.observe(document.documentElement, {subtree:true, childList:true, attributes:true, attributeFilter:['class']});
  document.addEventListener('DOMContentLoaded', injectScannerUI);
  setTimeout(injectScannerUI, 250);
})();
