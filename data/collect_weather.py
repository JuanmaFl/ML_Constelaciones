import openmeteo_requests
import requests_cache
import pandas as pd
from retry_requests import retry
from datetime import datetime
from dateutil.relativedelta import relativedelta
import time
import os
from cities import CITIES

# Setup the Open-Meteo API client with cache and retry on error
cache_session = requests_cache.CachedSession('.cache', expire_after = -1)
retry_session = retry(cache_session, retries = 5, backoff_factor = 0.2)
openmeteo = openmeteo_requests.Client(session = retry_session)

def fetch_weather_for_city(city_info, start_date, end_date):
    print(f"Fetching weather for {city_info['name']}...")
    url = "https://archive-api.open-meteo.com/v1/archive"
    
    # We want hourly cloud cover, humidity, temperature, visibility, precipitation, pressure
    params = {
        "latitude": city_info["lat"],
        "longitude": city_info["lon"],
        "start_date": start_date,
        "end_date": end_date,
        "hourly": ["temperature_2m", "relative_humidity_2m", "precipitation", "surface_pressure", "cloud_cover", "visibility"]
    }
    
    responses = openmeteo.weather_api(url, params=params)
    response = responses[0]
    
    hourly = response.Hourly()
    hourly_temperature_2m = hourly.Variables(0).ValuesAsNumpy()
    hourly_relative_humidity_2m = hourly.Variables(1).ValuesAsNumpy()
    hourly_precipitation = hourly.Variables(2).ValuesAsNumpy()
    hourly_surface_pressure = hourly.Variables(3).ValuesAsNumpy()
    hourly_cloud_cover = hourly.Variables(4).ValuesAsNumpy()
    hourly_visibility = hourly.Variables(5).ValuesAsNumpy()

    hourly_data = {"date": pd.date_range(
        start = pd.to_datetime(hourly.Time(), unit = "s", utc = True),
        end = pd.to_datetime(hourly.TimeEnd(), unit = "s", utc = True),
        freq = pd.Timedelta(seconds = hourly.Interval()),
        inclusive = "left"
    )}
    
    hourly_data["temperature_2m"] = hourly_temperature_2m
    hourly_data["relative_humidity_2m"] = hourly_relative_humidity_2m
    hourly_data["precipitation"] = hourly_precipitation
    hourly_data["surface_pressure"] = hourly_surface_pressure
    hourly_data["cloud_cover"] = hourly_cloud_cover
    hourly_data["visibility"] = hourly_visibility
    
    df = pd.DataFrame(data = hourly_data)
    df["city"] = city_info["name"]
    df["lat"] = city_info["lat"]
    df["lon"] = city_info["lon"]
    df["elevation"] = city_info["elevation"]
    
    return df

if __name__ == "__main__":
    # Fetch data for the last 2 years
    end_date = datetime.now().strftime("%Y-%m-%d")
    start_date = (datetime.now() - relativedelta(years=2)).strftime("%Y-%m-%d")
    
    print(f"Fetching weather data from {start_date} to {end_date}")
    
    all_city_data = []
    for city in CITIES:
        try:
            df = fetch_weather_for_city(city, start_date, end_date)
            all_city_data.append(df)
            time.sleep(1) # Be nice to the API
        except Exception as e:
            print(f"Failed to fetch {city['name']}: {e}")
            
    final_df = pd.concat(all_city_data, ignore_index=True)
    os.makedirs('dataset', exist_ok=True)
    out_path = 'dataset/historical_weather.csv'
    final_df.to_csv(out_path, index=False)
    print(f"Data saved to {out_path} with {len(final_df)} rows.")

