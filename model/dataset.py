import pandas as pd
import numpy as np
import torch
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder

class StarSightDataset(Dataset):
    def __init__(self, X_num, X_cat, y):
        self.X_num = torch.tensor(X_num, dtype=torch.float32)
        self.X_cat = torch.tensor(X_cat, dtype=torch.long)
        self.y = torch.tensor(y, dtype=torch.float32).unsqueeze(1)
        
    def __len__(self):
        return len(self.y)
        
    def __getitem__(self, idx):
        return self.X_num[idx], self.X_cat[idx], self.y[idx]

def get_dataloaders(csv_path, batch_size=256):
    df = pd.read_csv(csv_path)
    
    # Cyclic encoding for time features
    df['month_sin'] = np.sin(2 * np.pi * df['month']/12.0)
    df['month_cos'] = np.cos(2 * np.pi * df['month']/12.0)
    df['hour_sin'] = np.sin(2 * np.pi * df['hour']/24.0)
    df['hour_cos'] = np.cos(2 * np.pi * df['hour']/24.0)
    df['doy_sin'] = np.sin(2 * np.pi * df['day_of_year']/365.25)
    df['doy_cos'] = np.cos(2 * np.pi * df['day_of_year']/365.25)
    
    numerical_cols = [
        'lat', 'lon', 'elevation', 'temperature_2m', 'relative_humidity_2m',
        'precipitation', 'surface_pressure', 'cloud_cover',
        # 'visibility' is omitted — entirely NaN in Open-Meteo archive data
        'const_alt', 'const_az', 'sun_alt', 'moon_alt', 'moon_phase',
        'month_sin', 'month_cos', 'hour_sin', 'hour_cos', 'doy_sin', 'doy_cos'
    ]
    
    categorical_cols = ['city', 'constellation_abbr']
    
    # Handle missing values (if any)
    df[numerical_cols] = df[numerical_cols].fillna(df[numerical_cols].median())
    df[numerical_cols] = df[numerical_cols].fillna(0.0)
    
    # Encode categorical
    encoders = {}
    X_cat_list = []
    
    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = df[col].astype(str)
        df[col + '_encoded'] = le.fit_transform(df[col])
        X_cat_list.append(df[col + '_encoded'].values)
        encoders[col] = le
        
    X_cat = np.column_stack(X_cat_list)
    
    # Scale numerical
    scaler = StandardScaler()
    X_num = scaler.fit_transform(df[numerical_cols])
    
    y = df['visible'].values
    
    # Split: stratify by city to avoid data leakage
    # we can just use the target `visible` to ensure class balance
    X_num_train, X_num_temp, X_cat_train, X_cat_temp, y_train, y_temp = train_test_split(
        X_num, X_cat, y, test_size=0.3, random_state=42, stratify=y
    )
    
    X_num_val, X_num_test, X_cat_val, X_cat_test, y_val, y_test = train_test_split(
        X_num_temp, X_cat_temp, y_temp, test_size=0.5, random_state=42, stratify=y_temp
    )
    
    train_dataset = StarSightDataset(X_num_train, X_cat_train, y_train)
    val_dataset = StarSightDataset(X_num_val, X_cat_val, y_val)
    test_dataset = StarSightDataset(X_num_test, X_cat_test, y_test)
    
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False)
    test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False)
    
    # Save statistics for inference later
    stats = {
        'num_features': len(numerical_cols),
        'cat_dims': [len(encoders[col].classes_) for col in categorical_cols],
        'scaler_mean': scaler.mean_,
        'scaler_scale': scaler.scale_,
        'numerical_cols': numerical_cols,
        'categorical_cols': categorical_cols,
        'encoders': encoders
    }
    
    return train_loader, val_loader, test_loader, stats

