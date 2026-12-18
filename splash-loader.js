/* Explicit startup state. Do not infer auth readiness from badge text or elapsed time. */
(() => {
  const root=document.documentElement;
  let timer;
  const el=()=>document.getElementById('accuStartupSplash');
  const message=()=>document.getElementById('accuStartupMessage');
  const retry=()=>document.getElementById('accuStartupRetry');
  function begin(){
    root.classList.add('accu-booting','accu-auth-locked');
    if(el())el().hidden=false;
    if(message())message().textContent='';
    if(retry())retry().hidden=true;
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(!root.classList.contains('accu-booting'))return;
      if(message())message().textContent='Connection is taking longer than usual.';
      if(retry())retry().hidden=false;
    },15000);
  }
  function finish(state){
    clearTimeout(timer);
    // Only the app may explicitly confirm authenticated, rendered workspace.
    root.classList.toggle('accu-auth-locked',state!=='workspace');
    root.classList.remove('accu-booting');
    if(el())el().hidden=true;
  }
  window.ACCUStartup={begin,finish};
  if(retry())retry().onclick=()=>location.reload();
  begin();
})();
