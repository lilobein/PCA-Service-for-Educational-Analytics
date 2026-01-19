from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_db
from app.ml.hull_utils import AnalysisService
from app.ml.year_comparison import YearComparisonService

router = APIRouter(prefix="/analysis", tags=["Analysis"])

@router.get("/pca-hull")
def get_pca(year: int = 2025, db: Session = Depends(get_db)):
    return AnalysisService(db).pca_with_hull(year)

@router.get("/compare-years")
def compare_years(
    year_a: int = Query(...),
    year_b: int = Query(...),
    db: Session = Depends(get_db)
):
    return YearComparisonService(db).compare_years(year_a, year_b)