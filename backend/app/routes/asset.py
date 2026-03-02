from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.asset_service import AssetService
from app.core.db import SessionLocal
from app.models.asset import Asset, AssetBase


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def serialize_asset(asset: Asset) -> dict:
    return {
        "id": asset.id,
        "asset_name": asset.asset_name,
        "asset_type": asset.asset_type,
        "department": asset.department,
        "zone": asset.zone,
        "ward": asset.ward,
        "latitude": asset.latitude,
        "longitude": asset.longitude,
        "installation_date": asset.installation_date.isoformat() if isinstance(asset.installation_date, date) else asset.installation_date,
        "expected_lifespan": asset.expected_lifespan,
        "condition": asset.condition,
        "status": asset.status,
        "description": asset.description,
    }


router = APIRouter(prefix="/assets", tags=["assets"])


class AssetStatusDescriptionUpdate(BaseModel):
    status: Optional[str] = None
    description: Optional[str] = None


@router.get("/", response_model=List[dict])
def get_all_assets(db: Session = Depends(get_db)):
    assets = AssetService.get_all_assets(db)
    return [serialize_asset(a) for a in assets]


@router.get("/department/{department}", response_model=List[dict])
def get_assets_by_department(department: str, db: Session = Depends(get_db)):
    assets = AssetService.get_assets_by_department(db, department)
    return [serialize_asset(a) for a in assets]


@router.get("/{asset_id}", response_model=dict)
def get_asset(asset_id: int, db: Session = Depends(get_db)):
    asset = AssetService.get_asset_by_id(db, asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return serialize_asset(asset)


@router.post("/", response_model=dict)
def create_asset(asset_data: AssetBase, db: Session = Depends(get_db)):
    asset = AssetService.add_asset(db, asset_data)
    return serialize_asset(asset)


@router.put("/{asset_id}", response_model=dict)
def update_asset(asset_id: int, asset_data: AssetBase, db: Session = Depends(get_db)):
    asset = AssetService.edit_asset(db, asset_id, asset_data)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return serialize_asset(asset)


@router.patch("/{asset_id}", response_model=dict)
def patch_asset(asset_id: int, patch_data: AssetStatusDescriptionUpdate, db: Session = Depends(get_db)):
    asset = AssetService.patch_asset(db, asset_id, patch_data.status, patch_data.description)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return serialize_asset(asset)


@router.delete("/{asset_id}", response_model=dict)
def delete_asset(asset_id: int, db: Session = Depends(get_db)):
    success = AssetService.delete_asset(db, asset_id)
    if not success:
        raise HTTPException(status_code=404, detail="Asset not found")
    return {"detail": "Asset deleted"}
