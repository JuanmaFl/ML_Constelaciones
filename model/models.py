import torch
import torch.nn as nn
import math

class TabMLP(nn.Module):
    """
    Simple Multi-Layer Perceptron for tabular data with category embeddings.
    """
    def __init__(self, num_numerical, cat_dims, embed_dim=8, hidden_dims=[128, 64, 32]):
        super().__init__()
        
        self.embeddings = nn.ModuleList([
            nn.Embedding(num_embeddings=d, embedding_dim=embed_dim) 
            for d in cat_dims
        ])
        
        input_dim = num_numerical + sum([embed_dim]*len(cat_dims))
        
        layers = []
        in_dim = input_dim
        for h in hidden_dims:
            layers.append(nn.Linear(in_dim, h))
            layers.append(nn.ReLU())
            layers.append(nn.BatchNorm1d(h))
            layers.append(nn.Dropout(0.2))
            in_dim = h
            
        layers.append(nn.Linear(in_dim, 1))
        # Sigmoid will be applied with BCEWithLogitsLoss
        
        self.mlp = nn.Sequential(*layers)
        
    def forward(self, x_num, x_cat):
        # x_num: (batch, num_numerical)
        # x_cat: (batch, num_categorical)
        
        embeds = []
        for i, emp in enumerate(self.embeddings):
            embeds.append(emp(x_cat[:, i]))
            
        x_cat_emb = torch.cat(embeds, dim=1)
        
        x = torch.cat([x_num, x_cat_emb], dim=1)
        return self.mlp(x)

class TabTransformerEncoder(nn.Module):
    """
    A simplified TabTransformer implementation.
    Self-attention over categorical features, concatenated with numericals.
    """
    def __init__(self, num_numerical, cat_dims, dim=32, depth=3, heads=4, mlp_hidden=64):
        super().__init__()
        
        self.num_categorical = len(cat_dims)
        self.dim = dim
        
        # We need a shared embedding space dimension for all categorical features
        self.embeddings = nn.ModuleList([
            nn.Embedding(num_embeddings=d, embedding_dim=dim)
            for d in cat_dims
        ])
        
        # Class token / column embeddings (optional but helps)
        self.col_embeddings = nn.Parameter(torch.randn(1, self.num_categorical, dim))
        
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=dim, 
            nhead=heads, 
            dim_feedforward=mlp_hidden, 
            dropout=0.1, 
            batch_first=True
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=depth)
        
        self.num_norm = nn.LayerNorm(num_numerical)
        
        # Final MLP
        mlp_input_dim = (self.num_categorical * dim) + num_numerical
        self.mlp = nn.Sequential(
            nn.Linear(mlp_input_dim, 128),
            nn.ReLU(),
            nn.LayerNorm(128),
            nn.Dropout(0.2),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.LayerNorm(64),
            nn.Linear(64, 1)
        )
        
    def forward(self, x_num, x_cat):
        x_num = self.num_norm(x_num)
        
        embeds = []
        for i, emp in enumerate(self.embeddings):
            # (batch, dim) -> (batch, 1, dim)
            embeds.append(emp(x_cat[:, i]).unsqueeze(1))
            
        # (batch, num_cat, dim)
        x_cat_emb = torch.cat(embeds, dim=1) 
        
        # Add column embeddings
        x_cat_emb = x_cat_emb + self.col_embeddings
        
        # Transformer
        x_cat_encoded = self.transformer(x_cat_emb)
        
        # Flatten
        x_cat_flat = x_cat_encoded.view(x_cat.size(0), -1)
        
        x = torch.cat([x_num, x_cat_flat], dim=1)
        return self.mlp(x)
