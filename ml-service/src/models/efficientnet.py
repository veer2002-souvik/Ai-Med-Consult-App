import torch
import torch.nn as nn
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights

class EfficientNetClassifier(nn.Module):
    def __init__(self, num_classes: int):
        super().__init__()
        # Load pre-trained EfficientNet-B0
        weights = EfficientNet_B0_Weights.IMAGENET1K_V1
        self.model = efficientnet_b0(weights=weights)
        
        # Freeze first 60% of backbone layers
        total_layers = len(list(self.model.features.children()))
        freeze_until = int(total_layers * 0.6)
        
        for idx, child in enumerate(self.model.features.children()):
            if idx < freeze_until:
                for param in child.parameters():
                    param.requires_grad = False
                    
        # Replace classifier head
        # IMPORTANT: inplace=False is required to avoid corrupting
        # the autograd graph when using mixed precision (autocast)
        in_features = self.model.classifier[1].in_features
        self.model.classifier = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, 256),
            nn.ReLU(),
            nn.Dropout(p=0.2),
            nn.Linear(256, num_classes)
        )

    def forward(self, x):
        return self.model(x)
