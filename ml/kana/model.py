import torch.nn as nn


def block(inside, out):
    return nn.Sequential(
        nn.Conv2d(inside, out, 3, padding=1, bias=False), nn.BatchNorm2d(out), nn.ReLU(inplace=True),
        nn.Conv2d(out, out, 3, padding=1, bias=False), nn.BatchNorm2d(out), nn.ReLU(inplace=True),
        nn.MaxPool2d(2),
    )


class KanaNet(nn.Module):
    """A small CNN: 48 x 48 picture in, one score for each kana out."""

    def __init__(self, classes, width=24):
        super().__init__()
        self.see = nn.Sequential(block(1, width), block(width, width * 2), block(width * 2, width * 4))
        self.decide = nn.Sequential(
            nn.Conv2d(width * 4, 128, 3, bias=False), nn.BatchNorm2d(128), nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Dropout(0.2), nn.Linear(128, classes),
        )

    def forward(self, pictures):
        return self.decide(self.see(pictures))
