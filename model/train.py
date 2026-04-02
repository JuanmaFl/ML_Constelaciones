import torch
import torch.nn as nn
import torch.optim as optim
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, roc_auc_score
from dataset import get_dataloaders
from models import TabMLP, TabTransformerEncoder
import json
import os
import argparse

def evaluate_model(model, dataloader, criterion, device):
    model.eval()
    total_loss = 0.0
    all_preds = []
    all_targets = []
    
    with torch.no_grad():
        for x_num, x_cat, y in dataloader:
            x_num, x_cat, y = x_num.to(device), x_cat.to(device), y.to(device)
            
            outputs = model(x_num, x_cat)
            loss = criterion(outputs, y)
            
            total_loss += loss.item()
            
            preds = torch.sigmoid(outputs).cpu().numpy()
            all_preds.extend(preds)
            all_targets.extend(y.cpu().numpy())
            
    avg_loss = total_loss / len(dataloader)
    
    # Calculate metrics
    preds_binary = [1 if p > 0.5 else 0 for p in all_preds]
    acc = accuracy_score(all_targets, preds_binary)
    f1 = f1_score(all_targets, preds_binary, zero_division=0)
    precision = precision_score(all_targets, preds_binary, zero_division=0)
    recall = recall_score(all_targets, preds_binary, zero_division=0)
    roc_auc = roc_auc_score(all_targets, all_preds)
    
    return {
        'loss': avg_loss,
        'accuracy': acc,
        'f1': f1,
        'precision': precision,
        'recall': recall,
        'roc_auc': roc_auc
    }


def train():
    parser = argparse.ArgumentParser()
    parser.add_argument('--model', type=str, default='tabmlp', choices=['tabmlp', 'transformer'])
    parser.add_argument('--epochs', type=int, default=10)
    parser.add_argument('--batch_size', type=int, default=512)
    parser.add_argument('--lr', type=float, default=1e-4)
    args = parser.parse_args()
    
    print(f"Loading data...")
    train_loader, val_loader, test_loader, stats = get_dataloaders('../data/dataset/starsight_dataset.csv', batch_size=args.batch_size)
    
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    if args.model == 'tabmlp':
        model = TabMLP(
            num_numerical=stats['num_features'], 
            cat_dims=stats['cat_dims'],
            embed_dim=8,
            hidden_dims=[128, 64, 32]
        ).to(device)
    else:
        model = TabTransformerEncoder(
            num_numerical=stats['num_features'], 
            cat_dims=stats['cat_dims'],
            dim=32, depth=3, heads=4
        ).to(device)
        
    print(model)
    
    # Calculate pos_weight for BCEWithLogitsLoss due to class imbalance
    # Roughly looking at our generation, visible is rare (~12k true vs 160k false)
    # So weight ~ 160/12 ~ 13
    pos_weight = torch.tensor([13.0]).to(device)
    criterion = nn.BCEWithLogitsLoss(pos_weight=pos_weight)
    
    optimizer = optim.AdamW(model.parameters(), lr=args.lr, weight_decay=1e-4)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', patience=2, factor=0.5)
    
    best_val_auc = 0.0
    
    metrics_history = []
    
    print("Starting training...")
    for epoch in range(args.epochs):
        model.train()
        total_loss = 0.0
        
        for batch_idx, (x_num, x_cat, y) in enumerate(train_loader):
            x_num, x_cat, y = x_num.to(device), x_cat.to(device), y.to(device)
            
            optimizer.zero_grad()
            outputs = model(x_num, x_cat)
            loss = criterion(outputs, y)
            
            loss.backward()
            optimizer.step()
            
            total_loss += loss.item()
            
            if batch_idx % 50 == 0:
                print(f"Epoch {epoch+1}/{args.epochs} [{batch_idx}/{len(train_loader)}] Loss: {loss.item():.4f}")
                
        # Validation
        val_metrics = evaluate_model(model, val_loader, criterion, device)
        scheduler.step(val_metrics['loss'])
        
        print(f"Epoch {epoch+1} Validation - Loss: {val_metrics['loss']:.4f}, AUC: {val_metrics['roc_auc']:.4f}, F1: {val_metrics['f1']:.4f}")
        
        metrics_history.append({
            'epoch': epoch + 1,
            'train_loss': total_loss / len(train_loader),
            'val_loss': val_metrics['loss'],
            'val_auc': val_metrics['roc_auc'],
            'val_f1': val_metrics['f1']
        })
        
        if val_metrics['roc_auc'] > best_val_auc:
            best_val_auc = val_metrics['roc_auc']
            print(f"New best model found! Saving...")
            torch.save(model.state_dict(), f'best_{args.model}.pt')
            
    # Test Evaluation
    print("Loading best model for testing...")
    model.load_state_dict(torch.load(f'best_{args.model}.pt'))
    test_metrics = evaluate_model(model, test_loader, criterion, device)
    
    print("\n--- Final Test Metrics ---")
    for k, v in test_metrics.items():
        print(f"{k}: {v:.4f}")
        
    # Save test metrics
    with open(f'{args.model}_metrics.json', 'w') as f:
        json.dump(test_metrics, f, indent=4)
        
    print("Saving model artifact for inference...")
    # Export state dict and stats needed for inference
    inference_data = {
        'model_state': model.state_dict(),
        'model_type': args.model,
        'stats': stats
    }
    torch.save(inference_data, 'starsight_model.pt')
    print("Training complete.")

if __name__ == '__main__':
    train()
