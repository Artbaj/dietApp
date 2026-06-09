from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import engine, get_db
from app.gateway import get_product_from_off
from datetime import datetime, date , timezone
from typing import List, Optional
from passlib.context import CryptContext
from zoneinfo import ZoneInfo
from fastapi.security import OAuth2PasswordRequestForm
from app.auth import create_access_token, get_current_user

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------------------------------- #
# Mnożniki aktywności (Mifflin-St Jeor TDEE)
# --------------------------------------------------------------------------- #
ACTIVITY_MULTIPLIERS = {
    "sedentary":   1.2,
    "light":       1.375,
    "moderate":    1.55,
    "active":      1.725,
    "very_active": 1.9,
}

# Cel
GOAL_ADJUSTMENTS = {
    "loss":     -300,
    "maintain": 0,
    "gain":     +300,
}


def calculate_tdee(user: models.User) -> float:
    """
    Oblicza TDEE metodą Mifflin-St Jeor.

    BMR:
      mężczyźni: 10*kg + 6.25*cm - 5*wiek + 5
      kobiety:   10*kg + 6.25*cm - 5*wiek - 161

    TDEE = BMR * mnożnik_aktywności + korekta_celu
    """
    age = (date.today() - user.birth_date).days // 365
    weight = float(user.weight_kg)
    height = float(user.height_cm)

    if user.sex == "male":
        bmr = 10 * weight + 6.25 * height - 5 * age + 5
    else:
        bmr = 10 * weight + 6.25 * height - 5 * age - 161

    multiplier = ACTIVITY_MULTIPLIERS.get(user.activity_level, 1.2)
    adjustment = GOAL_ADJUSTMENTS.get(user.goal, 0)

    return round(bmr * multiplier + adjustment, 1)


# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #

def get_today_products(user_id: int, db: Session, record_date: date = None):
    tz_poland = ZoneInfo("Europe/Warsaw")
    now_local = datetime.now(tz_poland)

    target = record_date if record_date else now_local.date()

    local_start = datetime(target.year, target.month, target.day, 0, 0, 0, tzinfo=tz_poland)
    local_end   = datetime(target.year, target.month, target.day, 23, 59, 59, tzinfo=tz_poland)

    today_start_utc = local_start.astimezone(timezone.utc)
    today_end_utc   = local_end.astimezone(timezone.utc)

    db_data = db.query(models.Record, models.Product).join(
        models.Product, models.Record.product_id == models.Product.id
    ).filter(
        models.Record.user_id == user_id,
        models.Record.created_at >= today_start_utc,
        models.Record.created_at <= today_end_utc
    ).all()

    result = []
    for db_record, product in db_data:
        if not product:
            continue
        portion = float(db_record.portion_g) if db_record.portion_g else 0
        ratio = portion / 100
        result.append({
            "record_id":       db_record.id,
            "product_name":    product.product_name,
            "barcode":         product.barcode,
            "nutrition_score": product.nutrition_score,
            "energy_kcal":     round(product.energy_kcal * ratio),
            "sugars_g":        round(float(product.sugars_g or 0) * ratio, 2),
            "proteins_g":      round(float(product.proteins_g or 0) * ratio, 2),
            "fat_g":           round(float(product.fat_g or 0) * ratio, 2),
            "portion_g":       portion,
        })
    return result


def attach_nutrition_targets(user: models.User):

    tdee = calculate_tdee(user)

    protein_kcal = 20/100 * tdee
    fat_kcal = 30/100 * tdee
    carbs_kcal= 50/100 * tdee

    protein_g = protein_kcal / 4.0
    fat_g = fat_kcal / 9.0
    carbs_g = carbs_kcal / 4.0

    user.tdee = tdee
    user.protein_goal_g = round(protein_g)
    user.carb_goal_g = round(carbs_g)
    user.fat_goal_g = round(fat_g)

    tolerance = 0.10

    # DOCZEPIASZ WIDEŁKI DYNAMICZNIE
    user.protein_min_g = max(0, round(protein_g * (1 - tolerance)))
    user.protein_max_g = round(protein_g * (1 + tolerance))

    user.fat_min_g = max(0, round(fat_g * (1 - tolerance)))
    user.fat_max_g = round(fat_g * (1 + tolerance))

    user.carb_min_g = max(0, round(carbs_g * (1 - tolerance)))
    user.carb_max_g = round(carbs_g * (1 + tolerance))


#endpointy

@app.post("/products/", response_model=schemas.ProductResponse)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


@app.get("/products/{product_id}", response_model=schemas.ProductResponse)
def read_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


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



@app.post("/users/", response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    user_data = user.model_dump(exclude={"password"})
    db_user = models.User(
        **user_data,
        password_hash=pwd_context.hash(user.password)
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    attach_nutrition_targets(db_user)
    return db_user


@app.post("/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.nickname == form_data.username).first()
    if not user or not pwd_context.verify(form_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Zły login lub hasło")
    return {"access_token": create_access_token(user.id), "token_type": "bearer"}


@app.get("/users/me", response_model=schemas.UserResponse)
def user_info(current_user:models.User = Depends(get_current_user)):
    attach_nutrition_targets(current_user)
    return current_user


@app.get("/records/", response_model=List[schemas.RecordWithProductResponse])
def get_user_records_from_date(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
    record_date: Optional[date] = None
):
    items = get_today_products(current_user.id, db, record_date)
    if not items:
        raise HTTPException(status_code=404, detail="No records found for this date")
    return items


@app.post("/scan/", response_model=schemas.RecordResponse)
async def scan_product(data: schemas.RecordCreate,current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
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
        user_id=current_user.id,
        portion_g=data.portion_g,
    )
    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return db_product


@app.delete("/records/{record_id}")
def delete_record(record_id: int,current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    record = db.query(models.Record).filter(
        models.Record.id == record_id,
        models.Record.user_id == current_user.id
    ).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(record)
    db.commit()
    return {"message": "Record deleted"}



@app.get("/summary/", response_model=schemas.SummaryResponse)
def get_summary(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = get_today_products(current_user.id, db)
    if not items:
        raise HTTPException(status_code=404, detail="User does not have any records today")

    total_kcal = sum(i["energy_kcal"] for i in items)
    tdee = calculate_tdee(current_user)

    return {
        "total_kcal":       total_kcal,
        "total_sugars_g":   sum(i["sugars_g"]   for i in items),
        "total_proteins_g": sum(i["proteins_g"] for i in items),
        "total_fat_g":      sum(i["fat_g"]      for i in items),
        "tdee":             tdee,
        "kcal_left":        round(tdee - total_kcal, 1),
    }


@app.patch("/users/me", response_model=schemas.UserResponse)
def update_user(data: schemas.UserUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(current_user, field, value)

    db.commit()
    db.refresh(current_user)
    attach_nutrition_targets(current_user)
    return current_user