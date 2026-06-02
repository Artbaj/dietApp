from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import engine, get_db
from app.gateway import get_product_from_off
from datetime import datetime, date, timezone
from typing import List
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

models.Base.metadata.create_all(bind=engine)

app = FastAPI()


def get_today_products(user_id: int, db: Session):
    now_utc = datetime.now(timezone.utc)
    today_start = now_utc.replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = now_utc.replace(hour=23, minute=59, second=59, microsecond=999999)

    db_records = db.query(models.Record).filter(
        models.Record.user_id == user_id,
        models.Record.created_at >= today_start,
        models.Record.created_at <= today_end
    ).all()

    if not db_records:
        return []

    products = []
    for db_record in db_records:
        product = db.query(models.Product).filter(models.Product.id == db_record.product_id).first()
        if product:
            products.append(product)

    return products

# add product info
@app.post("/products/", response_model=schemas.ProductResponse)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

# get product info by product id
@app.get("/products/{product_id}", response_model=schemas.ProductResponse)
def read_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

# add new user
# TODO: add password hashing mechanism
@app.post("/users/", response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    hashed_password = pwd_context.hash(user.password_hash)
    user.password_hash = hashed_password
    db_user = models.User(**user.model_dump())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# get user via user id
@app.get("/users/{user_id}", response_model=schemas.UserResponse)
def user_info(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# get product via barcode
@app.get("/products/barcode/{barcode}", response_model=schemas.ProductResponse)
async def get_product(barcode: str, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.barcode == barcode).first()

    if db_product:
        return db_product

    off_data = await get_product_from_off(barcode)

    if off_data:
        new_product = models.Product(**off_data)
        db.add(new_product)
        db.commit()
        db.refresh(new_product)
        return new_product

    raise HTTPException(status_code=404, detail="Product not found locally or in OpenFoodFacts")

# get users records from today
# TODO: check if it works xd
@app.get("/records/{user_id}", response_model=List[schemas.ProductResponse])
def get_user_records_from_date(user_id: int, db: Session = Depends(get_db)):
    products = get_today_products(user_id, db)
    if not products:
        raise HTTPException(status_code=404, detail="User does not have any records today")
    return products

# scan new product
# 1. check if product is present in our database
#   yes - get it from there
#   no - get it from OpenFoodFacts API
# 2. add product to records
@app.post("/scan/", response_model=schemas.ProductResponse)
async def scan_product(data: schemas.RecordCreate, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.barcode == data.barcode).first()

    if not db_product:
        off_data = await get_product_from_off(data.barcode)
        if not off_data:
            raise HTTPException(status_code=404, detail="Produkt nie istnieje w bazie OFF")

        db_product = models.Product(**off_data)
        db.add(db_product)
        db.commit()
        db.refresh(db_product)

    new_record = models.Record(
        product_id=db_product.id,
        user_id=data.user_id
    )
    db.add(new_record)
    db.commit()

    return db_product


@app.get("/summary/{user_id}", response_model=schemas.SummaryResponse)
def get_summary(user_id: int, db: Session = Depends(get_db)):
    products = get_today_products(user_id, db)
    if not products:
        raise HTTPException(status_code=404, detail="User does not have any records today")

    return {
        "total_kcal": sum(p.energy_kcal for p in products),
        "total_sugars_g": float(sum(p.sugars_g or 0 for p in products)),
        "total_proteins_g": float(sum(p.proteins_g or 0 for p in products)),
        "total_fat_g": float(sum(p.fat_g or 0 for p in products))
    }