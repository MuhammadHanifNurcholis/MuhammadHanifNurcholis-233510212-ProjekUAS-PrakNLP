import pandas as pd
from typing import Dict, Any, List, Optional
import re
from datetime import datetime

class ColumnDetector:
    @staticmethod
    def find_column(df: pd.DataFrame, possible_names: List[str], column_type: str = "") -> Optional[str]:
        df_columns_lower = [col.lower() for col in df.columns]
        
        for idx, col_lower in enumerate(df_columns_lower):
            for name in possible_names:
                if name in col_lower:
                    return df.columns[idx]
        
        if column_type and len(df.columns) > 0:
            numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
            if numeric_cols:
                return numeric_cols[0]
        
        return None
    
    @classmethod
    def find_revenue_column(cls, df: pd.DataFrame) -> Optional[str]:
        possible_names = [
            'amount', 'revenue', 'total', 'price', 'sales', 'omzet', 
            'pendapatan', 'income', 'profit', 'gross', 'net',
            'penjualan', 'pemasukan', 'uang', 'duit', 'tagihan',
            'jumlah_transaksi'
        ]
        return cls.find_column(df, possible_names, "revenue")
    
    @classmethod
    def find_product_column(cls, df: pd.DataFrame) -> Optional[str]:
        possible_names = [
            'product', 'item', 'product_name', 'nama_produk', 'barang',
            'barang_nama', 'produk', 'jenis', 'category', 'kategori',
            'nama_barang', 'nama_item', 'barang_jenis'
        ]
        return cls.find_column(df, possible_names, "product")
    
    @classmethod
    def find_date_column(cls, df: pd.DataFrame) -> Optional[str]:
        possible_names = [
            'date', 'tanggal', 'transaction_date', 'order_date', 'created_at',
            'waktu', 'hari', 'bulan', 'tahun', 'time', 'jam',
            'waktu_transaksi', 'tanggal_transaksi', 'waktu_order'
        ]
        
        for idx, col in enumerate(df.columns):
            for name in possible_names:
                if name in col.lower():
                    return df.columns[idx]
        
        for col in df.columns:
            if pd.api.types.is_datetime64_any_dtype(df[col]):
                return col
        
        for col in df.columns:
            sample_values = df[col].dropna().head(10)
            if len(sample_values) > 0:
                sample_str = ' '.join(sample_values.astype(str).tolist())
                date_patterns = [
                    r'\d{4}-\d{2}-\d{2}',
                    r'\d{2}/\d{2}/\d{4}',
                    r'\d{2}-\d{2}-\d{4}',
                ]
                for pattern in date_patterns:
                    if re.search(pattern, sample_str):
                        return col
        
        return None
    
    @classmethod
    def find_quantity_column(cls, df: pd.DataFrame) -> Optional[str]:
        possible_names = [
            'quantity', 'qty', 'jumlah', 'banyak', 'count', 'pieces',
            'biji', 'unit', 'pcs', 'buah', 'jumlah_barang'
        ]
        return cls.find_column(df, possible_names, "quantity")
    
    @classmethod
    def find_category_column(cls, df: pd.DataFrame) -> Optional[str]:
        possible_names = [
            'category', 'kategori', 'tipe', 'jenis', 'group', 'grup',
            'tipe_barang', 'grup_produk', 'kategori_barang'
        ]
        return cls.find_column(df, possible_names, "category")
    
    @classmethod
    def find_location_column(cls, df: pd.DataFrame) -> Optional[str]:
        possible_names = [
            'location', 'lokasi', 'cabang', 'branch', 'store', 'toko',
            'area', 'region', 'provinsi', 'kota', 'perusahaan', 'outlet'
        ]
        return cls.find_column(df, possible_names, "location")
    
    @classmethod
    def find_profit_column(cls, df: pd.DataFrame) -> Optional[str]:
        possible_names = [
            'profit', 'keuntungan', 'margin', 'income', 'pendapatan',
            'laba', 'net_profit', 'gross_profit', 'keuntungan_bersih'
        ]
        return cls.find_column(df, possible_names, "profit")
    
    @classmethod
    def find_cost_column(cls, df: pd.DataFrame) -> Optional[str]:
        possible_names = [
            'cost', 'biaya', 'harga_beli', 'expense', 'pengeluaran',
            'modal', 'hpp', 'hargaPokok', 'beban'
        ]
        return cls.find_column(df, possible_names, "cost")
