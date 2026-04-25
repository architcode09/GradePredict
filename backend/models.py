"""
=============================================================
  PYDANTIC MODELS — Request/Response Schemas
=============================================================
  Defines the data shapes for API requests and responses.
  Uses Pydantic for automatic validation.
=============================================================
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# ───────────────────────────────────────────────────────────
# USER MODELS
# ───────────────────────────────────────────────────────────

class UserSignup(BaseModel):
    """Schema for user registration."""
    name: str = Field(..., min_length=2, max_length=100, description="Full name")
    email: str = Field(..., description="Email address")
    password: str = Field(..., min_length=6, description="Password (min 6 chars)")


class UserLogin(BaseModel):
    """Schema for user login."""
    email: str = Field(..., description="Email address")
    password: str = Field(..., description="Password")


class UserResponse(BaseModel):
    """Schema for user data in responses."""
    id: int
    name: str
    email: str


class TokenResponse(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ───────────────────────────────────────────────────────────
# PREDICTION MODELS
# ───────────────────────────────────────────────────────────

class PredictionInput(BaseModel):
    """
    Schema for prediction request.

    Features:
    - studytime: weekly study time (1=<2h, 2=2-5h, 3=5-10h, 4=>10h)
    - failures: number of past class failures (0-4)
    - absences: number of school absences (0-93)
    - G1: first period grade (0-20)
    - G2: second period grade (0-20)
    - age: student age (15-22)
    - Medu: mother's education (0=none .. 4=higher education)
    - Fedu: father's education (0=none .. 4=higher education)
    - traveltime: home to school travel time (1=<15min .. 4=>1h)
    - freetime: free time after school (1=very low .. 5=very high)
    - goout: going out with friends (1=very low .. 5=very high)
    - health: current health status (1=very bad .. 5=very good)
    - higher: wants higher education (0=no, 1=yes)
    """
    studytime: float = Field(..., ge=1, le=4, description="Weekly study time (1-4)")
    failures: float = Field(..., ge=0, le=4, description="Past failures (0-4)")
    absences: float = Field(..., ge=0, le=93, description="School absences (0-93)")
    G1: float = Field(..., ge=0, le=20, description="First period grade (0-20)")
    G2: float = Field(..., ge=0, le=20, description="Second period grade (0-20)")
    age: float = Field(..., ge=15, le=22, description="Student age (15-22)")
    Medu: float = Field(..., ge=0, le=4, description="Mother's education (0-4)")
    Fedu: float = Field(..., ge=0, le=4, description="Father's education (0-4)")
    traveltime: float = Field(..., ge=1, le=4, description="Travel time to school (1-4)")
    freetime: float = Field(..., ge=1, le=5, description="Free time after school (1-5)")
    goout: float = Field(..., ge=1, le=5, description="Going out with friends (1-5)")
    health: float = Field(..., ge=1, le=5, description="Health status (1-5)")
    higher: float = Field(..., ge=0, le=1, description="Wants higher education (0 or 1)")


class PredictionResponse(BaseModel):
    """Schema for prediction result."""
    id: int
    predicted_G3: float
    performance: str  # "Good Performance" or "Needs Improvement"
    suggestions: List[str]  # Personalized suggestions
    input_data: PredictionInput
    created_at: str


class PredictionHistory(BaseModel):
    """Schema for a single history entry."""
    id: int
    studytime: float
    failures: float
    absences: float
    G1: float
    G2: float
    predicted_G3: float
    performance: str
    created_at: str
    age: Optional[float] = None
    Medu: Optional[float] = None
    Fedu: Optional[float] = None
    traveltime: Optional[float] = None
    freetime: Optional[float] = None
    goout: Optional[float] = None
    health: Optional[float] = None
    higher: Optional[float] = None
