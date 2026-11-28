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
  let lastProcessedCode = '';
  let lastProcessedAt = 0;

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
    clearTimeout(inputIdleTimer);
    if(!code) return;
    if(!isPharmacyPosVisible() || currentSaleEntity()!=='pharmacy' || !can('checkout') || document.querySelector('#modalRoot .modal-backdrop')) return;
    const input=scannerInput(); if(input) input.value='';
    if(code.replace(/\s+/g,'').toUpperCase()==='WALAYBARCODE'){toast('Missing barcode. Ask the pharmacist to assign or generate a code.','warn');return;}
    // Only the actual barcode is authoritative. Never match product names or SKU fragments.
    const matches=(db.inventory||[]).filter(p=>String(p.barcode??'').trim()===code);
    if(matches.length!==1){toast(matches.length?`Duplicate barcode ${code}. Ask the pharmacist to resolve it.`:`No product found for barcode ${code}.`,matches.length?'warn':'error');return;}
    const p=matches[0],inCart=cart.filter(x=>x.kind==='Pharmacy'&&x.refId===p.id).reduce((n,x)=>n+Number(x.qty||0),0);
    if(Number(p.qty||0)<=inCart || (p.expiry&&daysUntil(p.expiry)<0)){toast('Out of stock or expired: '+pharmacyProductName(p),'warn');return;}
    window.addMedicine(p.id);
    toast(`${pharmacyProductName(p)} added to cart.`, 'ok');
    // Rendering replaces the input, so recreate and refocus it immediately.
    injectScannerUI();scannerInput()?.focus({preventScroll:true});
  }

  window.scanPharmacyBarcode = function(value){
    const input = scannerInput();
    processBarcode(value ?? input?.value ?? '');
  };

  function injectScannerUI(){
    if(!isPharmacyPosVisible()) return;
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
      <div class="barcode-scanner-controls">
        <input id="pharmacyBarcodeScan" inputmode="text" autocomplete="off" enterkeyhint="done" placeholder="Scan barcode…" aria-label="Scan pharmacy product barcode">
        <button type="button" class="primary" id="pharmacyBarcodeAddBtn">Add</button>
      </div>
    `;
    field.parentElement?.insertBefore(panel, field);

    const input = scannerInput();
    input?.addEventListener('input', ()=>{
      clearTimeout(inputIdleTimer);
      const candidate = normalizeCode(input.value);
      if(candidate.length < 4) return;
      // Most scanners type much faster than a person. Process after a brief idle
      // so models without an Enter/CR suffix still work.
      inputIdleTimer = setTimeout(()=>processBarcode(input.value), 160);
    });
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
      setTimeout(()=>input?.focus({preventScroll:true}), 30);
    }
  }

  function injectStyles(){
    if(document.getElementById('barcodeScannerStyles')) return;
    const style = document.createElement('style');
    style.id = 'barcodeScannerStyles';
    style.textContent = `
      .barcode-scanner-panel{border:1px solid #dbe4ee;background:#f8fbff;border-radius:14px;padding:12px;margin:0 0 14px;display:grid;gap:10px}
      .barcode-scanner-title{display:flex;gap:9px;align-items:center;color:#153b66}.barcode-scanner-title>span{font-size:22px}.barcode-scanner-title strong{display:block;font-size:14px}.barcode-scanner-title small{display:block;color:#64748b;margin-top:2px}
      .barcode-scanner-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}.barcode-scanner-controls input{min-width:0;width:100%;min-height:44px;border:1px solid #cbd5e1;border-radius:10px;padding:9px 11px;background:#fff;font:inherit}
      .barcode-scanner-toast{position:fixed;left:50%;bottom:88px;transform:translate(-50%,18px);z-index:99999;max-width:min(92vw,520px);padding:11px 14px;border-radius:12px;color:#fff;background:#163b66;box-shadow:0 12px 30px rgba(15,23,42,.28);opacity:0;pointer-events:none;transition:.18s ease;text-align:center;font-size:14px}.barcode-scanner-toast.show{opacity:1;transform:translate(-50%,0)}.barcode-scanner-toast.warn{background:#9a6700}.barcode-scanner-toast.error{background:#a61b1b}.barcode-scanner-toast.ok{background:#146c43}
      @media(max-width:640px){.barcode-scanner-controls{grid-template-columns:1fr}.barcode-scanner-controls .primary{width:100%}.barcode-scanner-toast{bottom:78px}}
    `;
    document.head.appendChild(style);
  }

  // Keyboard-wedge scanners usually type the barcode very quickly and send Enter.
  // Detect that pattern when focus is not inside an editable field.
  document.addEventListener('keydown', e=>{
    if(!isPharmacyPosVisible() || document.querySelector('#modalRoot .modal-backdrop')) return;
    const target = e.target;
    const editable = target && (target.matches?.('input,textarea,select,[contenteditable="true"]'));
    if(editable) return;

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
  observer.observe(document.documentElement, {subtree:true, childList:true});
  document.addEventListener('DOMContentLoaded', injectScannerUI);
  setTimeout(injectScannerUI, 250);
})();
