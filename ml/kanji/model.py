import torch.nn as nn


class Step(nn.Module):
    """Two small convolutions around a shortcut, which keeps a deeper network easy to train."""

    def __init__(self, inside, out, stride):
        super().__init__()
        self.work = nn.Sequential(
            nn.Conv2d(inside, out, 3, stride, 1, bias=False), nn.BatchNorm2d(out), nn.ReLU(inplace=True),
            nn.Conv2d(out, out, 3, 1, 1, bias=False), nn.BatchNorm2d(out),
        )
        same = stride == 1 and inside == out
        self.skip = nn.Identity() if same else nn.Sequential(nn.Conv2d(inside, out, 1, stride, bias=False), nn.BatchNorm2d(out))
        self.end = nn.ReLU(inplace=True)

    def forward(self, x):
        return self.end(self.work(x) + self.skip(x))


class KanjiNet(nn.Module):
    """A small CNN: 64 x 64 picture in, one score for each kanji out.

    Its last layers keep a 4 x 4 map, because many kanji have the same parts in other places.
    """

    def __init__(self, classes, width=32):
        super().__init__()
        self.see = nn.Sequential(
            nn.Conv2d(1, width, 5, 2, 2, bias=False), nn.BatchNorm2d(width), nn.ReLU(inplace=True),
            Step(width, width, 1),
            Step(width, width * 2, 2), Step(width * 2, width * 2, 1),
            Step(width * 2, width * 4, 2), Step(width * 4, width * 4, 1),
            Step(width * 4, width * 6, 2),
        )
        self.decide = nn.Sequential(
            nn.Conv2d(width * 6, width * 8, 4, groups=width * 2, bias=False), nn.BatchNorm2d(width * 8), nn.ReLU(inplace=True),
            nn.Flatten(), nn.Dropout(0.2), nn.Linear(width * 8, classes),
        )

    def forward(self, pictures):
        return self.decide(self.see(pictures))
