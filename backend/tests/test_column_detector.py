import pytest
import pandas as pd
from app.core.column_detector import ColumnDetector

@pytest.fixture
def sample_df():
    return pd.DataFrame({
        'date': ['2024-01-01', '2024-01-02', '2024-01-03'],
        'revenue': [1000000, 1500000, 1200000],
        'product': ['A', 'B', 'A'],
        'category': ['Electronics', 'Clothing', 'Electronics'],
        'location': ['Jakarta', 'Bandung', 'Surabaya'],
        'quantity': [10, 15, 8]
    })

class TestColumnDetector:
    
    def test_find_revenue_column(self, sample_df):
        result = ColumnDetector.find_revenue_column(sample_df)
        assert result == 'revenue'
    
    def test_find_date_column(self, sample_df):
        result = ColumnDetector.find_date_column(sample_df)
        assert result == 'date'
    
    def test_find_product_column(self, sample_df):
        result = ColumnDetector.find_product_column(sample_df)
        assert result == 'product'
    
    def test_find_category_column(self, sample_df):
        result = ColumnDetector.find_category_column(sample_df)
        assert result == 'category'
    
    def test_find_location_column(self, sample_df):
        result = ColumnDetector.find_location_column(sample_df)
        assert result == 'location'
    
    def test_find_quantity_column(self, sample_df):
        result = ColumnDetector.find_quantity_column(sample_df)
        assert result == 'quantity'
    
    def test_find_column_not_found(self, sample_df):
        result = ColumnDetector.find_revenue_column(sample_df[['product', 'category']])
        assert result is None
