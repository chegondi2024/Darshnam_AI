(async ()=>{
  try{
    const fetch = globalThis.fetch || (await import('node-fetch')).default;
    const res = await (await fetch('http://localhost:5000/api/ai/find-temple-timings', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({text:'Tirupati'})})).json();
    console.log('keys:', Object.keys(res));
    console.log('live present?', Object.prototype.hasOwnProperty.call(res,'live'));
    console.log(JSON.stringify(res, null, 2));
  }catch(e){ console.error(e && e.message);} process.exit(0);
})();
