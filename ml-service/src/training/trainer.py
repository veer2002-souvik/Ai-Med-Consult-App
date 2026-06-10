import os
import json
import torch
import torch.nn as nn
from torch.optim import AdamW
from torch.optim.lr_scheduler import CosineAnnealingLR
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix
from src.config import DEVICE, MODELS_DIR

class ModelTrainer:
    def __init__(self, model, train_loader, val_loader, problem_type):
        self.model = model.to(DEVICE)
        self.train_loader = train_loader
        self.val_loader = val_loader
        self.problem_type = problem_type
        
        self.optimizer = AdamW(self.model.parameters(), lr=1e-4, weight_decay=1e-4)
        self.scheduler = CosineAnnealingLR(self.optimizer, T_max=20)
        self.criterion = nn.CrossEntropyLoss()
        
        # Mixed precision — use modern API, only enable on CUDA
        self.use_amp = (DEVICE == "cuda")
        self.scaler = torch.amp.GradScaler('cuda', enabled=self.use_amp)
        self.history = {"train_loss": [], "val_loss": [], "val_acc": [], "val_f1": []}
        self.best_val_loss = float('inf')
        self.patience_counter = 0

    def train(self, num_epochs=30, patience=5):
        print(f"🚀 Starting training for {self.problem_type} on {DEVICE} (AMP: {self.use_amp})")
        
        for epoch in range(num_epochs):
            # ── Train Step ──
            self.model.train()
            train_loss = 0.0
            
            for inputs, labels in self.train_loader:
                inputs, labels = inputs.to(DEVICE), labels.to(DEVICE)
                
                self.optimizer.zero_grad()
                
                with torch.amp.autocast('cuda', enabled=self.use_amp):
                    outputs = self.model(inputs)
                    loss = self.criterion(outputs, labels)
                    
                self.scaler.scale(loss).backward()
                self.scaler.unscale_(self.optimizer)
                torch.nn.utils.clip_grad_norm_(self.model.parameters(), max_norm=1.0)
                
                self.scaler.step(self.optimizer)
                self.scaler.update()
                
                train_loss += loss.item() * inputs.size(0)
                
            self.scheduler.step()
            train_loss = train_loss / len(self.train_loader.dataset)
            
            # ── Validation Step ──
            val_loss, val_acc, val_f1, _ = self.evaluate(self.val_loader)
            
            self.history["train_loss"].append(train_loss)
            self.history["val_loss"].append(val_loss)
            self.history["val_acc"].append(val_acc)
            self.history["val_f1"].append(val_f1)
            
            print(f"Epoch {epoch+1}/{num_epochs} - Train Loss: {train_loss:.4f} | Val Loss: {val_loss:.4f} | Val Acc: {val_acc:.4f} | Val F1: {val_f1:.4f}")
            
            # ── Early Stopping & Checkpoint ──
            if val_loss < self.best_val_loss:
                self.best_val_loss = val_loss
                self.patience_counter = 0
                torch.save(self.model.state_dict(), os.path.join(MODELS_DIR, f"{self.problem_type}_best.pth"))
                print(f"🌟 New best model saved!")
            else:
                self.patience_counter += 1
                if self.patience_counter >= patience:
                    print(f"🛑 Early stopping triggered at epoch {epoch+1}")
                    break
                    
        self._save_history()

    def evaluate(self, loader, save_cm=False):
        self.model.eval()
        val_loss = 0.0
        all_preds = []
        all_labels = []
        
        with torch.no_grad():
            for inputs, labels in loader:
                inputs, labels = inputs.to(DEVICE), labels.to(DEVICE)
                outputs = self.model(inputs)
                loss = self.criterion(outputs, labels)
                
                val_loss += loss.item() * inputs.size(0)
                _, preds = torch.max(outputs, 1)
                
                all_preds.extend(preds.cpu().numpy())
                all_labels.extend(labels.cpu().numpy())
                
        val_loss = val_loss / max(1, len(loader.dataset))
        
        # Handle empty arrays safely if dataset is empty during dry run
        if len(all_labels) == 0:
            return val_loss, 0.0, 0.0, (0.0, 0.0)
            
        acc = accuracy_score(all_labels, all_preds)
        precision, recall, f1, _ = precision_recall_fscore_support(all_labels, all_preds, average="macro", zero_division=0)
        
        if save_cm:
            self._save_confusion_matrix(all_labels, all_preds)
            
        return val_loss, acc, f1, (precision, recall)

    def _save_history(self):
        hist_path = os.path.join(MODELS_DIR, f"{self.problem_type}_history.json")
        with open(hist_path, "w") as f:
            json.dump(self.history, f, indent=4)

    def _save_confusion_matrix(self, y_true, y_pred):
        if len(y_true) == 0:
            return
        cm = confusion_matrix(y_true, y_pred)
        plt.figure(figsize=(8,6))
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
        plt.title(f"Confusion Matrix - {self.problem_type}")
        plt.ylabel("True Label")
        plt.xlabel("Predicted Label")
        plt.savefig(os.path.join(MODELS_DIR, f"{self.problem_type}_cm.png"))
        plt.close()
