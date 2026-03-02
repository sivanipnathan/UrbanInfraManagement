from datetime import date
from enum import Enum

from pydantic import BaseModel
from sqlalchemy import Column, Integer, String, Float, Date
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()


class AssetCondition(str, Enum):
    excellent = "excellent"
    good = "good"
    fair = "fair"
    poor = "poor"
    critical = "critical"


class AssetStatus(str, Enum):
    active = "active"
    inactive = "inactive"
    under_maintenance = "under_maintenance"
    decommissioned = "decommissioned"


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    asset_name = Column(String, nullable=False, index=True)
    asset_type = Column(String, nullable=False)
    department = Column(String, nullable=False, index=True)
    zone = Column(String, nullable=True)
    ward = Column(String, nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    installation_date = Column(Date, nullable=True)
    expected_lifespan = Column(Integer, nullable=True)
    condition = Column(String, nullable=False, default=AssetCondition.good)
    status = Column(String, nullable=False, default=AssetStatus.active)
    description = Column(String, nullable=True)


class AssetBase(BaseModel):
    asset_name: str
    asset_type: str
    department: str
    zone: str | None = None
    ward: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    installation_date: date | None = None
    expected_lifespan: int | None = None
    condition: AssetCondition = AssetCondition.good
    status: AssetStatus = AssetStatus.active
    description: str | None = None
