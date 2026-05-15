from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from decimal import Decimal

class ProductBase(BaseModel):
    product_name: Optional[str] = None
    barcode: str
    energy_kcal: int
    nutrition_score: Optional[str] = None

class ProductCreate(ProductBase):
    pass

class ProductResponse(ProductBase):
    id: int
    class Config:
        from_attributes = True

class UserBase(BaseModel):
    nickname: str
    height_cm: int
    weight_kg: Decimal
    sex: str

class UserCreate(UserBase):
    password_hash: str

class UserResponse(UserBase):
    id: int
    bmi: float

    class Config:
        from_attributes = True

class RecordCreate(BaseModel):
    barcode: str
    user_id: int

class RecordResponse(BaseModel):
    id: int