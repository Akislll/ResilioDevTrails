from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import List, Dict

app = FastAPI(title="Resilio AI Pricing Service")

ZONE_RISK = {
    "Koramangala": 1.18,
    "Indiranagar": 1.10,
    "Whitefield": 0.92,
    "HSR Layout": 1.15,
    "MG Road": 1.06,
    "Jayanagar": 0.89,
}

PLATFORM_FACTOR = {
    "Zomato": 1.05,
    "Swiggy": 1.02,
    "Uber Eats": 0.98,
    "Dunzo": 1.01
}


class PricingRequest(BaseModel):
    tier: str = "Standard"
    trustScore: int = Field(default=85, ge=0, le=100)
    zones: List[str] = []
    platforms: List[str] = []
    zoneSignals: List[str] = []


@app.get("/health")
def health():
    return {"ok": True, "service": "resilio-ai"}


@app.post("/premium/recommend")
def recommend(payload: PricingRequest):
    base_map = {
        "Basic": {"premium": 20, "cap": 800},
        "Standard": {"premium": 40, "cap": 1800},
        "Premium": {"premium": 80, "cap": 3500},
    }
    base = base_map.get(payload.tier, base_map["Standard"])

    zone_factor = 1.0
    if payload.zones:
        zone_factor = sum(ZONE_RISK.get(z, 1.0) for z in payload.zones) / len(payload.zones)

    platform_factor = 1.0
    if payload.platforms:
        platform_factor = sum(PLATFORM_FACTOR.get(p, 1.0) for p in payload.platforms) / len(payload.platforms)

    trust_modifier = 1 - max(-0.10, min(0.15, (payload.trustScore - 80) * 0.005))
    safe_zone_discount = -2 if zone_factor < 1 else 0
    premium = round(base["premium"] * zone_factor * platform_factor * trust_modifier)
    premium = max(18, premium + safe_zone_discount)

    coverage_cap = round(base["cap"] * (1 + max(0, (payload.trustScore - 85) * 0.01)))

    reason = []
    if zone_factor < 1:
        reason.append("safe-zone discount applied")
    elif zone_factor > 1.1:
        reason.append("high urban weather exposure loaded")
    if payload.trustScore >= 90:
        reason.append("high trust-score adjustment lowered premium")
    if len(payload.platforms) > 1:
        reason.append("multi-platform exposure included")

    return {
        "tier": payload.tier,
        "weeklyPremium": premium,
        "coverageCap": coverage_cap,
        "zoneFactor": round(zone_factor, 2),
        "platformFactor": round(platform_factor, 2),
        "trustModifier": round(trust_modifier, 2),
        "recommendation": ", ".join(reason) or "standard pricing applied"
    }
