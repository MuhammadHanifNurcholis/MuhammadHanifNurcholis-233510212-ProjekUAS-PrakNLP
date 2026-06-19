import pytest

@pytest.fixture
def sample_df():
    import pandas as pd
    return pd.DataFrame({
        'date': ['2024-01-01', '2024-01-02', '2024-01-03'],
        'revenue': [1000000, 1500000, 1200000],
        'product': ['Product A', 'Product B', 'Product A'],
        'category': ['Electronics', 'Clothing', 'Electronics'],
        'quantity': [10, 15, 8]
    })
