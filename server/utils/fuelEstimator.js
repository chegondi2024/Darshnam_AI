function estimateFuelAndCost(distanceMeters, vehicleType = 'bike', fuelPricePerLitre = 100) {
  // distanceMeters -> km
  const km = (distanceMeters || 0) / 1000;
  // default consumption (km per litre)
  const consumptionMap = {
    bike: 35,
    scooter: 40,
    car: 15,
    suv: 12
  };
  const consumption = consumptionMap[vehicleType] || 15;
  const litres = km / consumption;
  const cost = litres * fuelPricePerLitre;
  return {
    distanceKm: Number(km.toFixed(2)),
    litres: Number(litres.toFixed(2)),
    fuelPricePerLitre,
    cost: Number(cost.toFixed(2)),
  };
}

module.exports = { estimateFuelAndCost };
