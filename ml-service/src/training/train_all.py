import os
import json
import torch
from src.config import ProblemType, NUM_CLASSES, EPOCHS, MODELS_DIR
from src.data.dataset import get_dataloaders
from src.models.efficientnet import EfficientNetClassifier
from src.training.trainer import ModelTrainer

def main():
    print("🚂 Starting complete model training pipeline...")
    os.makedirs(MODELS_DIR, exist_ok=True)
    
    benchmark_results = {}
    
    for pt in ProblemType:
        problem = pt.value
        print(f"\n{'='*50}\nTraining Model: {problem.upper()}\n{'='*50}")
        
        num_classes = NUM_CLASSES[problem]
        
        # 1. Load Data
        train_loader, val_loader, test_loader = get_dataloaders(problem)
        
        # 2. Init Model
        model = EfficientNetClassifier(num_classes=num_classes)
        
        # 3. Init Trainer
        trainer = ModelTrainer(model, train_loader, val_loader, problem)
        
        # 4. Train
        trainer.train(num_epochs=EPOCHS)
        
        # 5. Final Evaluation on Test Set
        # Load best weights
        best_path = os.path.join(MODELS_DIR, f"{problem}_best.pth")
        if os.path.exists(best_path):
            model.load_state_dict(torch.load(best_path, weights_only=True))
            
        test_loss, test_acc, test_f1, _ = trainer.evaluate(test_loader, save_cm=True)
        
        # Count params
        total_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
        
        benchmark_results[problem] = {
            "test_acc": float(test_acc),
            "test_f1": float(test_f1),
            "params": total_params
        }
        
        print(f"✅ {problem.upper()} finished! Test Acc: {test_acc:.4f} | Test F1: {test_f1:.4f}")
        
    # Save benchmarks
    with open(os.path.join(MODELS_DIR, "benchmark_results.json"), "w") as f:
        json.dump(benchmark_results, f, indent=4)
        
    print("\n🏆 All training complete! Summary:")
    print("-" * 50)
    print(f"{'Model':<15} | {'Test Acc':<10} | {'Test F1':<10} | {'Params'}")
    print("-" * 50)
    for model_name, res in benchmark_results.items():
        print(f"{model_name:<15} | {res['test_acc']:<10.4f} | {res['test_f1']:<10.4f} | {res['params']}")

if __name__ == "__main__":
    main()
