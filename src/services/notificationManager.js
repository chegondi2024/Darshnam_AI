/**
 * Sacred Neural Notification Manager
 * bridge between the Darshanam AI Grid and the Browser Notification API.
 */

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    console.error("This browser does not support desktop notification");
    return false;
  }

  if (Notification.permission === "granted") {
    return true;
  }

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  }

  return false;
};

let notificationConfig = null;

const fetchConfig = async () => {
   if (notificationConfig) return notificationConfig;
   try {
      const res = await fetch('/api/notifications/config');
      notificationConfig = await res.json();
      return notificationConfig;
   } catch (e) {
      console.warn('[NOTIFY] Config Load Failed, using safety defaults.');
      return null;
   }
};

const interpolate = (str, params) => {
   let result = str;
   Object.entries(params).forEach(([key, val]) => {
      result = result.replace(new RegExp(`{${key}}`, 'g'), val);
   });
   return result;
};

export const sendNeuralNotification = async (category, type, params = {}, options = {}) => {
  const config = await fetchConfig();
  if (Notification.permission === "granted" && config) {
    const template = config[category]?.[type];
    if (!template) return;

    const body = interpolate(template, params);
    const defaultOptions = {
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      silent: false,
      vibrate: [200, 100, 200],
      body,
      ...options
    };
    
    return new Notification(`Darshanam AI: Mission Alert`, defaultOptions);
  }
};

/**
 * High-Speed Logic for threshold alerts
 */
export const checkWaitTimeAlerts = (prevData, newData) => {
  if (!prevData || !newData) return;

  const sectors = ['free_waiting', 'ticket_waiting'];
  
  sectors.forEach(type => {
    const prevTime = prevData.darshan_metrics[type].value;
    const newTime = newData.darshan_metrics[type].value;
    const label = newData.darshan_metrics[type].label;

    if (newTime < prevTime && (prevTime - newTime >= 2 || newTime <= 4)) {
       sendNeuralNotification('crowd_openings', 'DROP', {
          label,
          new_time: newTime,
          sector: newData.sector
       });
    }
  });
};

/**
 * PROACTIVE AI SENTINEL (V14.1)
 * Weather & Surge Awareness
 */
export const checkPredictiveAlerts = (sector, currentData, predictionService) => {
   if (!predictionService || !currentData) return;

   // 1. Weather Logic (V14.1)
   const weather = currentData.weather?.condition || 'CLEAR';
   if (weather === 'RAIN' || weather === 'STORM') {
      sendNeuralNotification('weather_priority', weather, {
         target_time: '2 PM',
         activity: 'Darshan',
         optimized_time: '11 AM'
      }, { tag: `weather-${sector}` });
   }

   // 2. Surge Logic
   const forecast = predictionService.get24HourForecast(sector);
   const currentIntensity = forecast[0].intensity;
   const upcomingPeak = forecast.slice(1, 4).find(f => f.intensity > currentIntensity + 0.2);

   if (upcomingPeak) {
      sendNeuralNotification('crowd_openings', 'SURGE', {
         target_time: upcomingPeak.displayHour,
         optimized_time: forecast[0].displayHour
      }, { tag: `predictive-surge-${sector}` });
   }
};
