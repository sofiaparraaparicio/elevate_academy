import pytest
import torch


@pytest.fixture
def datos_sinteticos():
    """Imágenes 3 × 64 × 64 de dos clases fáciles de separar: más rojas o más azules."""
    g = torch.Generator().manual_seed(0)
    n = 96
    y = torch.arange(n) % 2
    x = torch.rand(n, 3, 64, 64, generator=g) * 0.5
    x[y == 0, 0] += 0.5
    x[y == 1, 2] += 0.5
    return x, y
