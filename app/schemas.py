from pydantic import BaseModel, Field
from datetime import datetime, date
from typing import Optional
from decimal import Decimal
from enum import Enum

class SexEnum(str, Enum):
    male = "male"
    female = "female"

class ActivityLevelEnum(str, Enum):
    sedentary   = "sedentary"
    light       = "light"
    moderate    = "moderate"
    active      = "active"
    very_active = "very_active"

class GoalEnum(str, Enum):
    loss     = "loss"
    maintain = "maintain"
    gain     = "gain"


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
    birth_date: date
    activity_level: ActivityLevelEnum
    goal: GoalEnum

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    bmi: float
    tdee: float
    protein_goal_g: int
    carb_goal_g: int
    fat_goal_g: int
    protein_min_g: int
    protein_max_g: int
    fat_min_g: int
    fat_max_g: int
    carb_min_g: int
    carb_max_g: int

    class Config:
        from_attributes = True

class RecordCreate(BaseModel):
    barcode: str
    portion_g: float = Field(gt=0)

class RecordResponse(BaseModel):
    id: int
    product_name: Optional[str] = None

class SummaryResponse(BaseModel):
    total_kcal: float
    total_sugars_g: float
    total_proteins_g: float
    total_fat_g: float
    tdee: float
    kcal_left: float

class RecordWithProductResponse(BaseModel):
    record_id: int
    product_name: Optional[str] = None
    barcode: str
    energy_kcal: int
    nutrition_score: Optional[str] = None
    sugars_g: Optional[Decimal] = None
    proteins_g: Optional[Decimal] = None
    fat_g: Optional[Decimal] = None
    portion_g: Optional[float] = None

    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    weight_kg: Optional[Decimal] = None
    height_cm: Optional[int] = None
    activity_level: Optional[ActivityLevelEnum] = None
    goal: Optional[GoalEnum] = None

