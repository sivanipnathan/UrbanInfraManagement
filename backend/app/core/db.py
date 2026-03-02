from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import app.models.user  # noqa: F401
import app.models.asset  # noqa: F401
from app.models.user import Base as UserBase
from app.models.asset import Base as AssetBase

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    UserBase.metadata.create_all(bind=engine)
    AssetBase.metadata.create_all(bind=engine)
