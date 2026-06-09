const { fetchRealTimeStatus } = require('./src/services/liveDataService');
(async () => {
  try {
    const status = await fetchRealTimeStatus('vijayawada');
    console.log('Free Darshan wait:', status.darshan_metrics.free_waiting);
    console.log('Full status snapshot:', JSON.stringify(status, null, 2));
  } catch (e) {
    console.error('Error fetching status:', e);
  }
})();
