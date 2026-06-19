import pytest
import pandas as pd
from app.services.data_processor import DataProcessor

@pytest.fixture
def data_processor():
    return DataProcessor()

@pytest.fixture
def sample_df():
    return pd.DataFrame({
        'date': ['2024-01-01', '2024-01-02', '2024-01-03'],
        'revenue': [1000000, 1500000, 1200000],
        'product': ['Product A', 'Product B', 'Product A'],
        'category': ['Electronics', 'Clothing', 'Electronics'],
        'quantity': [10, 15, 8]
    })

class TestDataProcessor:
    
    def test_calculate_kpis(self, data_processor, sample_df):
        kpis = data_processor.calculate_kpis(sample_df)
        
        assert 'total_revenue' in kpis
        assert 'total_transactions' in kpis
        assert 'average_transaction_value' in kpis
        assert kpis['total_transactions'] == 3
        assert kpis['total_revenue']['value'] == 3700000
    
    def test_get_summary(self, data_processor, sample_df):
        summary = data_processor.get_summary(sample_df)
        
        assert summary['total_rows'] == 3
        assert summary['total_columns'] == 5
        assert 'revenue' in summary['numeric_columns']
        assert 'product' in summary['categorical_columns']
    
    def test_validate_upload_success(self, data_processor):
        is_valid, message = data_processor.validate_upload("test.csv", b"test,data\n1,2\n3,4")
        assert is_valid is True
    
    def test_validate_upload_invalid_format(self, data_processor):
        is_valid, message = data_processor.validate_upload("test.txt", b"test data")
        assert is_valid is False
        assert "Unsupported file format" in message
    
    def test_validate_upload_empty_file(self, data_processor):
        is_valid, message = data_processor.validate_upload("test.csv", b"")
        assert is_valid is False
        assert "empty" in message.lower()
    
    def test_process_dataframe(self, data_processor, sample_df):
        result = data_processor.process_dataframe(sample_df)
        
        assert 'shape' in result
        assert 'dtypes' in result
        assert result['shape'] == (3, 5)
