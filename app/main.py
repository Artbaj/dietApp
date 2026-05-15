from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import engine, get_db
from app.gateway import get_product_from_off
from datetime import datetime

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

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
@app.get("/products/{barcode}", response_model=schemas.ProductResponse)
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
@app.get("/records/{user_id}", response_model=schemas.RecordResponse)
async def get_user_records_from_date(user_id: int, db : Session = Depends(get_db)):
    db_records = db.query(models.Record).filter(models.Record.created_at == datetime.now())

    products = []

    if db_records:
        for db_record in db_records:
            await products.append(get_product(db_record))
    else:
        raise HTTPException(status_code=404, detail="User does not have any records today")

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