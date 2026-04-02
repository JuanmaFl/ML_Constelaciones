"""
StarSight FastAPI Backend
Predicts constellation visibility based on location, date, and weather.
"""

import os
import sys
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, date
from typing import Optional, List

import httpx
import numpy as np
from astropy.coordinates import EarthLocation, AltAz, SkyCoord, get_sun, get_body
from astropy.time import Time
import astropy.units as u
from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from data.constellations_data import CONSTELLATIONS
from backend import ml_model
from backend.database import init_db, save_prediction, get_history, get_connection
from backend.auth import hash_password, verify_password, create_access_token, get_current_user, get_optional_user

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load model and init DB on startup."""
    init_db()
    ml_model.load_model()
    yield

app = FastAPI(
    title="StarSight API",
    description="Constellation visibility predictor powered by Deep Learning",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # update to specific origins in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------
# Pydantic Schemas
# -------------------------
class PredictRequest(BaseModel):
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    date: str = Field(..., description="Date in YYYY-MM-DD format")
    hour: int = Field(..., ge=0, le=23)
    elevation: Optional[float] = Field(default=50.0, ge=0)

class ConstellationResult(BaseModel):
    name: str
    abbreviation: str
    visibility_probability: float
    altitude_deg: float
    azimuth_deg: float
    compass_direction: str

class PredictResponse(BaseModel):
    location: dict
    datetime_utc: str
    weather: dict
    constellations: List[ConstellationResult]
    sky_quality_score: float

class WeatherResponse(BaseModel):
    cloud_cover: float
    humidity: float
    temperature: float
    precipitation: float
    pressure: float
    moon_phase: float
    sun_altitude: float
    sky_quality_score: float

class SignupRequest(BaseModel):
    email: str
    password: str
    name: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class FavoriteRequest(BaseModel):
    lat: float
    lon: float
    label: str

class FeedbackRequest(BaseModel):
    prediction_id: int
    constellation: str
    user_saw_it: bool
    confidence: int = Field(default=5, ge=0, le=10)
    notes: str = ""

# -------------------------
# Helper Functions
# -------------------------
def azimuth_to_compass(azimuth: float) -> str:
    dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    idx = round(azimuth / 45) % 8
    return dirs[idx]

async def fetch_weather(lat: float, lon: float, date_str: str, hour: int) -> dict:
    """Fetch hourly weather from Open-Meteo for a specific date and hour."""
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": "temperature_2m,relative_humidity_2m,precipitation,surface_pressure,cloud_cover",
        "start_date": date_str,
        "end_date": date_str,
        "timezone": "UTC"
    }
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(url, params=params)
        resp.raise_for_status()
        data = resp.json()

    idx = hour  # hourly index corresponds to hour of day
    hourly = data.get("hourly", {})
    return {
        "temperature": hourly.get("temperature_2m", [None])[idx],
        "humidity": hourly.get("relative_humidity_2m", [None])[idx],
        "precipitation": hourly.get("precipitation", [0])[idx] or 0,
        "pressure": hourly.get("surface_pressure", [1013])[idx] or 1013,
        "cloud_cover": hourly.get("cloud_cover", [50])[idx] or 50,
    }

def compute_sky_quality(cloud_cover, moon_phase, sun_alt, precipitation):
    """Returns a 0-100 score. Higher = better viewing conditions."""
    cloud_penalty = cloud_cover  # 0-100
    moon_penalty  = moon_phase * 30
    sun_penalty   = max(0, (sun_alt + 12) * 5) if sun_alt > -18 else 0
    rain_penalty  = 100 if precipitation > 0 else 0
    score = max(0, 100 - cloud_penalty - moon_penalty - sun_penalty - rain_penalty)
    return round(score, 1)

def compute_moon_phase(obstime: Time) -> float:
    sun = get_sun(obstime)
    moon = get_body('moon', obstime)
    elongation = sun.separation(moon).degree
    return round((1 - np.cos(np.radians(elongation))) / 2.0, 4)

# -------------------------
# Endpoints
# -------------------------
@app.get("/")
async def root():
    return {"message": "StarSight API is running 🌠"}

@app.get("/constellations", summary="Get full constellation catalog")
async def list_constellations():
    """Returns all 88 IAU constellations with metadata."""
    return {"count": len(CONSTELLATIONS), "constellations": CONSTELLATIONS}

@app.get("/weather-preview", response_model=WeatherResponse, summary="Get atmospheric conditions preview")
async def weather_preview(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    date: str = Query(...),
    hour: int = Query(..., ge=0, le=23),
):
    try:
        weather = await fetch_weather(lat, lon, date, hour)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Weather API error: {e}")

    target_dt = datetime.fromisoformat(f"{date}T{hour:02d}:00:00")
    obstime = Time(target_dt)

    loc = EarthLocation(lat=lat*u.deg, lon=lon*u.deg)
    altaz_frame = AltAz(obstime=obstime, location=loc)
    sun = get_sun(obstime).transform_to(altaz_frame)
    sun_alt = float(sun.alt.degree)
    moon_phase = compute_moon_phase(obstime)

    sky_score = compute_sky_quality(
        weather["cloud_cover"], moon_phase, sun_alt, weather["precipitation"]
    )

    return WeatherResponse(
        cloud_cover=weather["cloud_cover"],
        humidity=weather["humidity"],
        temperature=weather["temperature"],
        precipitation=weather["precipitation"],
        pressure=weather["pressure"],
        moon_phase=moon_phase,
        sun_altitude=sun_alt,
        sky_quality_score=sky_score
    )

@app.post("/predict", response_model=PredictResponse, summary="Predict constellation visibility")
async def predict(request: PredictRequest, user_id: Optional[str] = Depends(get_optional_user)):
    lat, lon = request.latitude, request.longitude
    hour = request.hour
    date_str = request.date
    elevation = request.elevation or 50.0

    # Fetch real-time weather
    try:
        weather = await fetch_weather(lat, lon, date_str, hour)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Weather API error: {e}")

    # Build observation time
    target_dt = datetime.fromisoformat(f"{date_str}T{hour:02d}:00:00")
    obstime = Time(target_dt)
    loc = EarthLocation(lat=lat*u.deg, lon=lon*u.deg, height=elevation*u.m)
    altaz_frame = AltAz(obstime=obstime, location=loc)

    sun = get_sun(obstime).transform_to(altaz_frame)
    sun_alt = float(sun.alt.degree)
    moon = get_body('moon', obstime).transform_to(altaz_frame)
    moon_alt = float(moon.alt.degree)
    moon_phase = compute_moon_phase(obstime)

    dt = datetime.fromisoformat(date_str)
    month = dt.month
    day_of_year = dt.timetuple().tm_yday

    # Get encoders if available (for categorical features)
    city_enc, abbr_enc = ml_model.get_cat_encoders()

    results = []
    for const in CONSTELLATIONS:
        coord = SkyCoord(ra=const['ra']*u.hour, dec=const['dec']*u.deg, frame='icrs')
        altaz = coord.transform_to(altaz_frame)
        const_alt = float(altaz.alt.degree)
        const_az  = float(altaz.az.degree)

        # Use model if loaded, otherwise fallback to rule-based
        if ml_model._model_loaded and city_enc is not None and abbr_enc is not None:
            # Encode categories — use 0 for unknown city
            try:
                city_label = 0  # Unknown city → nearest encoding
                abbr_label = abbr_enc.transform([const['abbr']])[0]
            except Exception:
                abbr_label = 0

            prob = ml_model.predict_visibility(
                lat, lon, elevation, weather, city_label, abbr_label,
                month, hour, day_of_year, const_alt, const_az,
                sun_alt, moon_alt, moon_phase
            )
        else:
            # Rule-based fallback
            visible = (
                const_alt > 15
                and weather.get("cloud_cover", 100) < 40
                and sun_alt < -12
                and weather.get("precipitation", 1) == 0
            )
            prob = 0.80 if visible else 0.10

        results.append(ConstellationResult(
            name=const['name'],
            abbreviation=const['abbr'],
            visibility_probability=round(prob, 4),
            altitude_deg=round(const_alt, 2),
            azimuth_deg=round(const_az, 2),
            compass_direction=azimuth_to_compass(const_az)
        ))

    # Sort by probability descending
    results.sort(key=lambda x: x.visibility_probability, reverse=True)

    sky_score = compute_sky_quality(weather["cloud_cover"], moon_phase, sun_alt, weather.get("precipitation", 0))

    # Persist to history
    serialised = [r.model_dump() for r in results[:10]]
    save_prediction(lat, lon, date_str, hour, serialised, user_id=user_id)

    return PredictResponse(
        location={"latitude": lat, "longitude": lon, "elevation": elevation},
        datetime_utc=target_dt.isoformat(),
        weather={**weather, "moon_phase": moon_phase, "sun_altitude": sun_alt},
        constellations=results,
        sky_quality_score=sky_score
    )

@app.get("/history", summary="Get past prediction history")
async def history(limit: int = Query(default=20, le=100)):
    """Returns the most recent predictions stored in the database."""
    rows = get_history(limit)
    import json
    for row in rows:
        row["results"] = json.loads(row["results"])
    return {"count": len(rows), "history": rows}

# -------------------------
# Auth Endpoints
# -------------------------
@app.post("/auth/signup")
async def signup(request: SignupRequest):
    from backend.database import get_user_by_email, create_user
    if get_user_by_email(request.email):
        raise HTTPException(status_code=400, detail="Email ya registrado")
    user_id = str(uuid.uuid4())
    name = request.name or request.email.split("@")[0]
    user = create_user(user_id, request.email, hash_password(request.password), name)
    token = create_access_token(user_id)
    return {"access_token": token, "token_type": "bearer", "user": {"id": user["id"], "email": user["email"], "name": user["name"]}}

@app.post("/auth/login")
async def login(request: LoginRequest):
    from backend.database import get_user_by_email
    user = get_user_by_email(request.email)
    if not user or not verify_password(request.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    token = create_access_token(user["id"])
    return {"access_token": token, "token_type": "bearer", "user": {"id": user["id"], "email": user["email"], "name": user["name"]}}

@app.get("/auth/me")
async def get_me(user_id: str = Depends(get_current_user)):
    from backend.database import get_user_by_id
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return {"id": user["id"], "email": user["email"], "name": user["name"]}

# -------------------------
# User Endpoints
# -------------------------
@app.get("/user/history")
async def user_history(limit: int = Query(default=50, le=100), user_id: str = Depends(get_current_user)):
    from backend.database import get_user_history
    import json
    rows = get_user_history(user_id, limit)
    for row in rows:
        row["results"] = json.loads(row["results"])
    return {"count": len(rows), "history": rows}

@app.post("/user/favorites")
async def add_favorite(request: FavoriteRequest, user_id: str = Depends(get_current_user)):
    from backend.database import add_favorite
    add_favorite(user_id, request.lat, request.lon, request.label)
    return {"message": "Favorito guardado"}

@app.get("/user/favorites")
async def get_favorites(user_id: str = Depends(get_current_user)):
    from backend.database import get_user_favorites
    return {"favorites": get_user_favorites(user_id)}

@app.delete("/user/favorites/{favorite_id}")
async def delete_favorite(favorite_id: int, user_id: str = Depends(get_current_user)):
    from backend.database import remove_favorite
    remove_favorite(favorite_id, user_id)
    return {"message": "Favorito eliminado"}

@app.post("/feedback")
async def submit_feedback(request: FeedbackRequest, user_id: str = Depends(get_current_user)):
    # Store feedback in DB for model validation
    from backend.database import get_connection
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT OR IGNORE INTO feedback (user_id, prediction_id, constellation, user_saw_it, confidence, notes, created_at) VALUES (?,?,?,?,?,?,?)",
        (user_id, request.prediction_id, request.constellation, request.user_saw_it, request.confidence, request.notes, datetime.utcnow().isoformat())
    )
    conn.commit()
    conn.close()
    return {"message": "Feedback guardado. ¡Gracias por ayudarnos a mejorar!"}
