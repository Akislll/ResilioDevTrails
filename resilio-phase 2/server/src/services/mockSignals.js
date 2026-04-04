const zoneProfiles = {
  Koramangala: { rainfall: 44, temp: 33, aqi: 121, floodRisk: 0.8, socialCurfewRisk: 0.15, safetyDiscount: -2 },
  Indiranagar: { rainfall: 26, temp: 37, aqi: 168, floodRisk: 0.42, socialCurfewRisk: 0.22, safetyDiscount: 0 },
  Whitefield: { rainfall: 18, temp: 35, aqi: 92, floodRisk: 0.24, socialCurfewRisk: 0.18, safetyDiscount: -3 },
  "HSR Layout": { rainfall: 39, temp: 41, aqi: 132, floodRisk: 0.67, socialCurfewRisk: 0.72, safetyDiscount: -1 },
  "MG Road": { rainfall: 20, temp: 38, aqi: 214, floodRisk: 0.2, socialCurfewRisk: 0.31, safetyDiscount: 1 },
  Jayanagar: { rainfall: 15, temp: 31, aqi: 86, floodRisk: 0.15, socialCurfewRisk: 0.12, safetyDiscount: -4 }
};

export function getZoneSignal(zone = "Koramangala") {
  const base = zoneProfiles[zone] || zoneProfiles.Koramangala;

  return {
    zone,
    rainfallMmHr: base.rainfall,
    temperatureC: base.temp,
    aqi: base.aqi,
    floodRisk: base.floodRisk,
    socialCurfewRisk: base.socialCurfewRisk,
    safetyDiscount: base.safetyDiscount,
    triggers: [
      {
        type: "heavy-rain",
        active: base.rainfall >= 30,
        severity: base.rainfall >= 30 ? Number((base.rainfall / 30).toFixed(2)) : 0
      },
      {
        type: "heatwave",
        active: base.temp >= 40,
        severity: base.temp >= 40 ? Number((base.temp / 40).toFixed(2)) : 0
      },
      {
        type: "air-quality",
        active: base.aqi >= 180,
        severity: base.aqi >= 180 ? Number((base.aqi / 180).toFixed(2)) : 0
      },
      {
        type: "waterlogging",
        active: base.floodRisk >= 0.6,
        severity: base.floodRisk >= 0.6 ? Number((base.floodRisk * 1.4).toFixed(2)) : 0
      },
      {
        type: "social-curfew",
        active: base.socialCurfewRisk >= 0.6,
        severity: base.socialCurfewRisk >= 0.6 ? Number((base.socialCurfewRisk * 1.3).toFixed(2)) : 0
      }
    ]
  };
}

export function aggregateTriggers(zone) {
  const signal = getZoneSignal(zone);
  const active = signal.triggers.filter((t) => t.active);
  const highest = active.sort((a, b) => b.severity - a.severity)[0] || null;
  return { signal, active, highest };
}