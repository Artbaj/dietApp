from sqlalchemy import Column, Integer, String, Numeric, ForeignKey, DateTime,Date,  FetchedValue
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    nickname = Column(String(100))
    password_hash = Column(String)
    height_cm = Column(Integer)
    weight_kg = Column(Numeric(5, 2))
    sex = Column(String(10)) # male/female
    birth_date = Column(Date, nullable=False)
    activity_level = Column(String(20), nullable=False)  # sedentary/light/moderate/active/very_active
    goal = Column(String(10), nullable=False)
    bmi = Column(Numeric(4, 2), server_default=FetchedValue())


    records = relationship("Record", back_populates="user")


class Product(Base):
    __tablename__ = "products"
    product_name = Column(String(200))
    id = Column(Integer, primary_key=True, index=True)
    barcode = Column(String(50), unique=True)
    nutrition_score = Column(String(1))
    energy_kcal = Column(Integer)
    sugars_g = Column(Numeric(5, 2))
    proteins_g = Column(Numeric(5, 2))
    fat_g = Column(Numeric(5, 2))

    records = relationship("Record", back_populates="product")


class Record(Base):
    __tablename__ = "records"
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    product_id = Column(Integer, ForeignKey("products.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    portion_g = Column(Numeric(5, 2))

    user = relationship("User", back_populates="records")
    product = relationship("Product", back_populates="records")

