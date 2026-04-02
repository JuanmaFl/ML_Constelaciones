import copy
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'model'))

import torch
import numpy as np
from models import TabMLP
from sklearn.preprocessing import LabelEncoder
import pickle

# -------------------------
# Load Model at startup
# -------------------------
_model = None
_stats = None
_model_loaded = False

def load_model():
    global _model, _stats, _model_loaded
    model_path = os.path.join(os.path.dirname(__file__), '..', 'model', 'starsight_model.pt')
    if not os.path.exists(model_path):
        print("WARNING: starsight_model.pt not found — predictions will be unavailable.")
        return
    
    data = torch.load(model_path, map_location='cpu', weights_only=False)
    _stats = data['stats']
    
    model_type = data.get('model_type', 'tabmlp')
    if model_type == 'tabmlp':
        _model = TabMLP(
            num_numerical=_stats['num_features'],
            cat_dims=_stats['cat_dims'],
            embed_dim=8,
            hidden_dims=[128, 64, 32]
        )
    else:
        from models import TabTransformerEncoder
        _model = TabTransformerEncoder(
            num_numerical=_stats['num_features'],
            cat_dims=_stats['cat_dims'],
            dim=32, depth=3, heads=4
        )
    
    _model.load_state_dict(data['model_state'])
    _model.eval()
    _model_loaded = True
    print("Model loaded successfully.")
    
def predict_visibility(lat, lon, elevation, weather, city_label, constellation_label,
                        month, hour, day_of_year, const_alt, const_az, 
                        sun_alt, moon_alt, moon_phase):
    """
    Returns probability of visibility for a single (hour, constellation) row.
    """
    if not _model_loaded:
        return 0.5  # fallback
    
    # Cyclical time encoding
    month_sin = np.sin(2 * np.pi * month / 12.0)
    month_cos = np.cos(2 * np.pi * month / 12.0)
    hour_sin  = np.sin(2 * np.pi * hour / 24.0)
    hour_cos  = np.cos(2 * np.pi * hour / 24.0)
    doy_sin   = np.sin(2 * np.pi * day_of_year / 365.25)
    doy_cos   = np.cos(2 * np.pi * day_of_year / 365.25)
    
    num_feats = np.array([[
        lat, lon, elevation,
        weather['temperature'], weather['humidity'],
        weather['precipitation'], weather['pressure'], weather['cloud_cover'],
        const_alt, const_az,
        sun_alt, moon_alt, moon_phase,
        month_sin, month_cos, hour_sin, hour_cos, doy_sin, doy_cos
    ]], dtype=np.float32)
    
    # Normalize
    num_feats = (num_feats - _stats['scaler_mean']) / _stats['scaler_scale']
    
    x_num = torch.tensor(num_feats, dtype=torch.float32)
    x_cat = torch.tensor([[city_label, constellation_label]], dtype=torch.long)
    
    with torch.no_grad():
        logit = _model(x_num, x_cat)
        prob = torch.sigmoid(logit).item()
        
    return prob

def get_cat_encoders():
    if _stats is None:
        return None, None
    return _stats['encoders'].get('city'), _stats['encoders'].get('constellation_abbr')
