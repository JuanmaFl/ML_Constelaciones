import pandas as pd
import numpy as np
from astropy.time import Time
from astropy.coordinates import EarthLocation, AltAz, SkyCoord, get_sun, get_body
import astropy.units as u
from constellations_data import CONSTELLATIONS
from tqdm import tqdm

def calculate_astronomy_features(weather_csv_path, output_path):
    print(f"Loading weather data from {weather_csv_path}...")
    df = pd.read_csv(weather_csv_path)
    df['date'] = pd.to_datetime(df['date'])
    
    # We will expand the dataframe. For each row in weather, we calculate constellation info.
    # To avoid memory issues with 2 years * 20 cities * 24 hrs * 88 constellations = 30 million rows,
    # it's better to compute an ephemeris or create a subset. 50k samples were requested.
    # Let's sample 1000 random hours per city, then for those hours calculate all 88 constellations,
    # resulting in ~ 1.7 million rows, which is plenty.
    
    # Actually, we can just randomly sample exactly 100,000 combinations of (city, date, hour, constellation) 
    # and compute for them directly to save time and memory.
    
    print("Sampling 100,000 random combinations across the dataset for deep learning...")
    
    # Sample from the dataframe
    sample_df = df.sample(n=min(len(df), 2000), random_state=42).copy()
    
    # For these hours, we will expand out to all 88 constellations (2000 * 88 = 176k samples)
    records = []
    
    print("Computing astronomical positions...")
    for idx, row in tqdm(sample_df.iterrows(), total=len(sample_df)):
        obstime = Time(row['date'])
        lat = row['lat']
        lon = row['lon']
        elevation = row['elevation']
        
        loc = EarthLocation(lat=lat*u.deg, lon=lon*u.deg, height=elevation*u.m)
        altaz_frame = AltAz(obstime=obstime, location=loc)
        
        # Get Sun and Moon
        sun = get_sun(obstime).transform_to(altaz_frame)
        moon = get_body('moon', obstime).transform_to(altaz_frame)
        
        sun_alt = sun.alt.degree
        moon_alt = moon.alt.degree
        
        # Very simple moon phase (0 to 1)
        # We can approximate by the elongation from the sun
        elongation = sun.separation(moon).degree
        moon_phase = (1 - np.cos(np.radians(elongation))) / 2.0
        
        for const in CONSTELLATIONS:
            coord = SkyCoord(ra=const['ra']*u.hour, dec=const['dec']*u.deg, frame='icrs')
            altaz = coord.transform_to(altaz_frame)
            
            records.append({
                "city": row['city'],
                "lat": lat,
                "lon": lon,
                "elevation": elevation,
                "date": row['date'],
                "temperature_2m": row['temperature_2m'],
                "relative_humidity_2m": row['relative_humidity_2m'],
                "precipitation": row['precipitation'],
                "surface_pressure": row['surface_pressure'],
                "cloud_cover": row['cloud_cover'],
                "visibility": row['visibility'],
                "constellation": const['name'],
                "constellation_abbr": const['abbr'],
                "const_alt": altaz.alt.degree,
                "const_az": altaz.az.degree,
                "sun_alt": sun_alt,
                "moon_alt": moon_alt,
                "moon_phase": moon_phase
            })
            
    final_df = pd.DataFrame(records)
    
    # Feature Engineering
    final_df['month'] = final_df['date'].dt.month
    final_df['hour'] = final_df['date'].dt.hour
    final_df['day_of_year'] = final_df['date'].dt.dayofyear
    
    # Define Target Variable
    # Altitude > 15°, cloud_cover < 40%, sun_altitude < -12° (astronomical twilight), precipitation == 0
    final_df['visible'] = (
        (final_df['const_alt'] > 15) & 
        (final_df['cloud_cover'] < 40) & 
        (final_df['sun_alt'] < -12) & 
        (final_df['precipitation'] == 0)
    ).astype(int)
    
    import os
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    final_df.to_csv(output_path, index=False)
    print(f"Dataset generated at {output_path} with {len(final_df)} samples, {(final_df['visible']==1).sum()} positive cases.")

if __name__ == "__main__":
    calculate_astronomy_features('dataset/historical_weather.csv', 'dataset/starsight_dataset.csv')
