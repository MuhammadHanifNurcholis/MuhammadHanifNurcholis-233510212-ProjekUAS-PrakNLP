from ..core.logging import Logger
from ..core.config import settings

logger = Logger().get_logger('data_processor')

class DataProcessor:
    def __init__(self):
        self.column_detector = None
        self._init_column_detector()
    
    def _init_column_detector(self):
        try:
            from ..core.column_detector import ColumnDetector
            self.column_detector = ColumnDetector()
        except ImportError:
            self.column_detector = None
            logger.warning("ColumnDetector not available, using basic detection")
    
    def process_dataframe(self, df):
        try:
            df_cleaned = df.copy()
            for col in df_cleaned.columns:
                if df_cleaned[col].dtype == 'object':
                    df_cleaned[col] = df_cleaned[col].fillna('')
                else:
                    df_cleaned[col] = df_cleaned[col].fillna(0)
            
            return {
                'shape': df_cleaned.shape,
                'dtypes': df_cleaned.dtypes.astype(str).to_dict(),
                'missing_values': df_cleaned.isnull().sum().to_dict(),
                'memory_usage': df_cleaned.memory_usage(deep=True).sum() / (1024 * 1024)
            }
        except Exception as e:
            logger.error(f"Error processing dataframe: {e}")
            return {'error': str(e)}
    
    def get_summary(self, df):
        try:
            numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
            categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
            date_cols = df.select_dtypes(include=['datetime64']).columns.tolist()
            
            summary = {
                'total_rows': len(df),
                'total_columns': len(df.columns),
                'numeric_columns': numeric_cols,
                'categorical_columns': categorical_cols,
                'date_columns': date_cols,
                'memory_size_mb': df.memory_usage(deep=True).sum() / (1024 * 1024)
            }
            
            if numeric_cols:
                summary['numeric_stats'] = df[numeric_cols].describe().to_dict()
            
            return summary
        except Exception as e:
            logger.error(f"Error getting dataframe summary: {e}")
            return {'error': str(e)}
    
    def calculate_kpis(self, df):
        try:
            result = {
                'total_revenue': {'value': 0.0, 'formatted': 'Rp 0'},
                'total_transactions': 0,
                'average_transaction_value': {'value': 0.0, 'formatted': 'Rp 0'}
            }
            
            revenue_col = self.column_detector.find_revenue_column(df) if self.column_detector else None
            
            if revenue_col:
                total_revenue = df[revenue_col].sum()
                avg_transaction = df[revenue_col].mean()
                result['total_revenue'] = {
                    'value': float(total_revenue),
                    'formatted': f"Rp {total_revenue:,.0f}"
                }
                result['average_transaction_value'] = {
                    'value': float(avg_transaction),
                    'formatted': f"Rp {avg_transaction:,.0f}"
                }
            
            result['total_transactions'] = len(df)
            
            product_col = self.column_detector.find_product_column(df) if self.column_detector else None
            if product_col and revenue_col:
                product_sales = df.groupby(product_col)[revenue_col].sum().sort_values(ascending=False)
                if len(product_sales) > 0:
                    top_product = product_sales.index[0]
                    top_value = product_sales.iloc[0]
                    total_rev = df[revenue_col].sum()
                    result['top_product'] = {
                        'name': str(top_product),
                        'revenue': float(top_value),
                        'formatted': f"Rp {top_value:,.0f}",
                        'top_product_share': float(top_value / total_rev * 100) if total_rev > 0 else 0
                    }
            
            category_col = self.column_detector.find_category_column(df) if self.column_detector else None
            if category_col and revenue_col:
                category_sales = df.groupby(category_col)[revenue_col].sum().sort_values(ascending=False)
                if len(category_sales) > 0:
                    result['top_category'] = {
                        'name': str(category_sales.index[0]),
                        'revenue': float(category_sales.iloc[0])
                    }
            
            location_col = self.column_detector.find_location_column(df) if self.column_detector else None
            if location_col and revenue_col:
                location_sales = df.groupby(location_col)[revenue_col].sum().sort_values(ascending=False)
                if len(location_sales) > 0:
                    result['top_location'] = {
                        'name': str(location_sales.index[0]),
                        'revenue': float(location_sales.iloc[0])
                    }
            
            return result
        except Exception as e:
            logger.error(f"Error calculating KPIs: {e}")
            return {'error': str(e)}
    
    def validate_upload(self, filename: str, content: bytes):
        try:
            extension = filename.split('.')[-1].lower()
            if extension not in ['csv', 'xlsx', 'xls']:
                return False, f"Unsupported file format. Allowed: csv, xlsx, xls"
            
            max_size = settings.MAX_UPLOAD_SIZE
            if len(content) > max_size:
                return False, f"File too large. Maximum size: {max_size / (1024 * 1024)}MB"
            
            if len(content) == 0:
                return False, "File is empty"
            
            return True, "Valid"
        except Exception as e:
            logger.error(f"Error validating upload: {e}")
            return False, str(e)
    
    def detect_date_column(self, df):
        if self.column_detector:
            return self.column_detector.find_date_column(df)
        return None
    
    def detect_quantity_column(self, df):
        if self.column_detector:
            return self.column_detector.find_quantity_column(df)
        return None

data_processor = DataProcessor()
