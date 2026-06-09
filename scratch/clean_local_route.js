      app.post('/api/ai/local', async (req, res) => {
       try {
          const { prompt, sector: currentSector = 'tirupati' } = req.body || {};
          if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

          const text = String(prompt).toLowerCase();
          const base = `http://localhost:${PORT}`;

          // Hub Detection
          const allSectors = ['tirupati', 'vijayawada', 'srisailam', 'simhachalam', 'annavaram', 'sabarimala', 'madurai_meenakshi', 'varanasi_kashi', 'puri_jagannath', 'kedarnath', 'badrinath', 'somnath'];
          const targetSector = allSectors.find(s => text.includes(s.split('_')[0])) || currentSector;

          // 1) NAV & ROUTING RULE
          if (text.includes('route') || text.includes('directions') || text.includes('how to reach')) {
             const localPois = LOCAL_POIS[targetSector] || LOCAL_POIS.tirupati;
             const target = localPois.find(p => text.includes(p.id.toLowerCase()) || text.includes(p.name.toLowerCase().split(' ')[0]));
             const start = localPois.find(p => text.includes('from') && text.includes(p.id.toLowerCase())) || localPois[0];
             
             if (target) {
                return res.json({ 
                   ok: true, 
                   provider: 'local-rule', 
                   answer: `Plotting route to ${target.name} in ${targetSector}.`, 
                   map_commands: [
                      { action: 'draw_route', label: `To ${target.name}`, points: [start.coords, target.coords], zoom: 15 },
                      { action: 'set_view', id: targetSector, center: target.coords, zoom: 15 }
                   ]
                });
             }
          }

          // 2) VIRTUAL DARSHAN RULE
          if (text.includes('virtual') || text.includes('online') || text.includes('360')) {
             return res.json({ 
                ok: true, 
                provider: 'local-rule', 
                answer: `Initiating virtual 360 darshan for ${targetSector}.`, 
                map_commands: [{ action: 'virtual_darshan', label: 'Start View', id: targetSector }]
             });
          }

          // 3) STATUS/LIVE RULE
          if (text.includes('status') || text.includes('wait') || text.includes('live')) {
             const liveRes = await axios.get(`${base}/api/live/${targetSector}`).catch(() => null);
             if (liveRes && liveRes.data) {
                const wait = liveRes.data.darshan_metrics?.free_waiting?.value || 'unknown';
                return res.json({ 
                   ok: true, 
                   provider: 'local-rule', 
                   answer: `Current wait time at ${targetSector} is approximately ${wait} hours.`, 
                   live_data: liveRes.data
                });
             }
          }

          // 4) Generic Fallback
          return res.json({ 
             ok: true, 
             provider: 'local-rule', 
             answer: `I am in local mode for ${targetSector}. Please ask for routes, status, or history.` 
          });

       } catch (e) {
          console.error('[AI-LOCAL] failed:', e);
          return res.status(500).json({ error: 'Local AI failed', detail: e.message || e });
       }
    });
