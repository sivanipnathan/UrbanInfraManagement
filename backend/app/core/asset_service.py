from sqlalchemy.orm import Session
from app.models.asset import Asset, AssetBase


class AssetService:
    @staticmethod
    def get_all_assets(db: Session) -> list[Asset]:
        return db.query(Asset).all()

    @staticmethod
    def get_assets_by_department(db: Session, department: str) -> list[Asset]:
        return db.query(Asset).filter(Asset.department == department).all()

    @staticmethod
    def get_asset_by_id(db: Session, asset_id: int) -> Asset | None:
        return db.query(Asset).filter(Asset.id == asset_id).first()

    @staticmethod
    def add_asset(db: Session, asset_data: AssetBase) -> Asset:
        asset = Asset(**asset_data.model_dump())
        db.add(asset)
        db.commit()
        db.refresh(asset)
        return asset

    @staticmethod
    def edit_asset(db: Session, asset_id: int, asset_data: AssetBase) -> Asset | None:
        asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if not asset:
            return None
        for key, value in asset_data.model_dump(exclude_unset=True).items():
            setattr(asset, key, value)
        db.commit()
        db.refresh(asset)
        return asset

    @staticmethod
    def patch_asset(db: Session, asset_id: int, status: str | None, description: str | None) -> Asset | None:
        asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if not asset:
            return None
        if status is not None:
            asset.status = status
        if description is not None:
            asset.description = description
        db.commit()
        db.refresh(asset)
        return asset

    @staticmethod
    def delete_asset(db: Session, asset_id: int) -> bool:
        asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if not asset:
            return False
        db.delete(asset)
        db.commit()
        return True
