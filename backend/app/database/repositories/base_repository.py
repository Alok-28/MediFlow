"""
Base repository with common CRUD operations
"""
from typing import List, Optional, Dict, Any
from supabase import Client


class BaseRepository:
    """Base repository for common database operations"""
    
    def __init__(self, supabase: Client, table_name: str):
        self.supabase = supabase
        self.table_name = table_name
    
    async def create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new record"""
        response = self.supabase.table(self.table_name).insert(data).execute()
        return response.data[0] if response.data else None
    
    async def get_by_id(self, id: str, select: str = "*") -> Optional[Dict[str, Any]]:
        """Get record by ID"""
        response = self.supabase.table(self.table_name).select(select).eq("id", id).single().execute()
        return response.data if response.data else None
    
    async def get_all(
        self, 
        select: str = "*", 
        filters: Optional[Dict[str, Any]] = None,
        limit: int = 100,
        offset: int = 0
    ) -> List[Dict[str, Any]]:
        """Get all records with optional filters"""
        query = self.supabase.table(self.table_name).select(select)
        
        if filters:
            for key, value in filters.items():
                query = query.eq(key, value)
        
        query = query.limit(limit).offset(offset)
        response = query.execute()
        
        return response.data if response.data else []
    
    async def update(self, id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update a record"""
        response = self.supabase.table(self.table_name).update(data).eq("id", id).execute()
        return response.data[0] if response.data else None
    
    async def delete(self, id: str) -> bool:
        """Delete a record"""
        response = self.supabase.table(self.table_name).delete().eq("id", id).execute()
        return bool(response.data)
    
    async def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        """Count records"""
        query = self.supabase.table(self.table_name).select("id", count="exact")
        
        if filters:
            for key, value in filters.items():
                query = query.eq(key, value)
        
        response = query.execute()
        return response.count if hasattr(response, 'count') else 0
