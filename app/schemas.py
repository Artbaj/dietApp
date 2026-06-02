from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from decimal import Decimal
from enum import Enum

class SexEnum(str, Enum):
    male = "male"
    female = "female"


class ProductBase(BaseModel):
    product_name: Optional[str] = None
    barcode: str
    energy_kcal: int
    nutrition_score: Optional[str] = None
    sugars_g: Optional[Decimal] = None
    proteins_g: Optional[Decimal] = None
    fat_g: Optional[Decimal] = None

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
    sex: SexEnum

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

class SummaryResponse(BaseModel):
    total_kcal: int
    total_sugars_g: float
    total_proteins_g: float
    total_fat_g: float