(async ()=>{
  try{
    const fs=require('fs'); const path=require('path');
    const raw=fs.readFileSync(path.join(__dirname,'..','data','templeKnowledge.json'),'utf8');
    const parsed=JSON.parse(raw); const entries=parsed.templeKnowledge||[];
    const text='tirupati';
    const found=entries.filter(e=> (e.name||'').toLowerCase().includes(text) || (e.id||'').toLowerCase().includes(text)).slice(0,5).map(e=>({id:e.id,name:e.name}));
    const sectorKeys = ['tirupati','sabarimala','vijayawada','srisailam','simhachalam','annavaram','madurai_meenakshi','varanasi_kashi','puri_jagannath','kedarnath','badrinath','somnath'];
    const detectSector = (t) => sectorKeys.find(k => t.includes(k) || (t.indexOf(k.replace('_',' ')) !== -1));
    const joined = (found && found.length) ? found.map(f => ((f.id||'') + ' ' + (f.name||'')).toLowerCase()).join(' ') : '';
    const candidate = (joined && joined.length) ? joined : text;
    console.log('found sample:', found.slice(0,3));
    console.log('joined:', joined.split(' ').slice(0,10).join(' '));
    console.log('candidate includes tirupati?', candidate.includes('tirupati'));
    console.log('detectSector(candidate):', detectSector(candidate));
    console.log('detectSector(text):', detectSector(text));
  }catch(e){ console.error(e && e.message);} process.exit(0);})();
