import { fetchRealTimeStatus } from './src/services/liveDataService.js';

(async () => {
  try {
    const status = await fetchRealTimeStatus('vijayawada');
    console.log('Vijayawada live status:', JSON.stringify(status, null, 2));
  } catch (err) {
    console.error('Error fetching status:', err);
  }
})();
