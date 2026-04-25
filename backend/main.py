"""
=============================================================
  FASTAPI MAIN APPLICATION — Student Performance Predictor
=============================================================
  The main entry point for the backend API. Defines all
  routes including auth, prediction, and history endpoints.
=============================================================
"""

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
import pickle
import numpy as np
import os
import json

# Local modules
from database import init_db, create_user, get_user_by_email, get_user_by_id, save_prediction, get_user_predictions
from models import (
    UserSignup, UserLogin, TokenResponse, UserResponse,
    PredictionInput, PredictionResponse, PredictionHistory
)
from auth import hash_password, verify_password, create_access_token, get_current_user

# ───────────────────────────────────────────────────────────
# APP INITIALIZATION
# ───────────────────────────────────────────────────────────

app = FastAPI(
    title="Student Performance Predictor API",
    description="Predict student final grades using ML",
    version="2.0.0"
)

# Enable CORS so the React frontend can talk to the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler to ensure CORS headers are never stripped on errors
from fastapi.responses import JSONResponse

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)},
    )

# Initialize the database on startup
@app.on_event("startup")
def startup():
    init_db()


# ───────────────────────────────────────────────────────────
# LOAD ML MODEL & METADATA
# ───────────────────────────────────────────────────────────

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'ml_model.pkl')
METADATA_PATH = os.path.join(os.path.dirname(__file__), 'model_metadata.json')

ml_model = None
model_metadata = None


def load_model():
    """Load the trained ML model from disk."""
    global ml_model, model_metadata
    
    if not os.path.exists(MODEL_PATH):
        raise HTTPException(
            status_code=500,
            detail="ML model not found. Please run train_model.py first!"
        )
    
    with open(MODEL_PATH, 'rb') as f:
        ml_model = pickle.load(f)
    
    if os.path.exists(METADATA_PATH):
        with open(METADATA_PATH, 'r') as f:
            model_metadata = json.load(f)
    
    print("✅ ML Model loaded successfully!")


# Load model on startup
@app.on_event("startup")
def load_ml():
    try:
        load_model()
    except Exception as e:
        print(f"⚠️  Warning: Could not load ML model: {e}")
        print("   Run 'python train_model.py' to train and save the model.")


# ───────────────────────────────────────────────────────────
# HELPER FUNCTIONS
# ───────────────────────────────────────────────────────────

def generate_suggestions(studytime: float, failures: float, absences: float,
                         g1: float, g2: float, predicted_g3: float,
                         age: float = None, medu: float = None, fedu: float = None,
                         traveltime: float = None, freetime: float = None,
                         goout: float = None, health: float = None,
                         higher: float = None) -> list:
    """
    Generate personalized improvement suggestions based on
    the student's input data and prediction.
    """
    suggestions = []
    
    # Study time suggestions (1=<2h, 2=2-5h, 3=5-10h, 4=>10h)
    if studytime <= 1:
        suggestions.append("📚 Your study time is very low. Try to study at least 2-5 hours per week to improve performance.")
    elif studytime <= 2:
        suggestions.append("📖 Consider increasing your study time to 5-10 hours per week for better results.")
    
    # Failure suggestions
    if failures >= 2:
        suggestions.append("⚠️ You have multiple past failures. Consider seeking tutoring or extra help sessions.")
    elif failures >= 1:
        suggestions.append("💪 You had a past failure — focus on understanding core concepts and don't hesitate to ask for help.")
    
    # Absence suggestions
    if absences > 15:
        suggestions.append("🏫 Your absence count is very high. Regular attendance is strongly linked to better grades.")
    elif absences > 8:
        suggestions.append("📅 Try to reduce absences. Consistent attendance helps reinforce learning.")
    
    # Grade trend suggestions (G1 vs G2)
    if g2 < g1:
        suggestions.append("📉 Your grades dropped from G1 to G2. Review recent material and identify weak areas.")
    elif g2 > g1:
        suggestions.append("📈 Great improvement from G1 to G2! Keep up the momentum.")
    
    # Travel time suggestions
    if traveltime is not None and traveltime >= 3:
        suggestions.append("🚌 Your commute is long (30+ min). Plan study time during travel or consider online resources.")
    
    # Going out / free time balance
    if goout is not None and goout >= 4 and studytime <= 2:
        suggestions.append("🎉 You go out frequently but study little. Balancing social time with academics could boost your grades.")
    
    # Free time management
    if freetime is not None and freetime >= 4 and studytime <= 2:
        suggestions.append("⏰ You have plenty of free time — dedicating more of it to studying could make a big difference.")
    
    # Health-related suggestions
    if health is not None and health <= 2:
        suggestions.append("🩺 Your health status is low. Physical well-being affects academic performance — take care of yourself.")
    
    # Higher education motivation
    if higher is not None and higher == 0:
        suggestions.append("🎓 Consider the long-term benefits of higher education — it opens doors to better career opportunities.")
    
    # Parent education context
    if medu is not None and fedu is not None and medu <= 1 and fedu <= 1:
        suggestions.append("👨‍👩‍👧 First-generation student support: Seek guidance counselors and mentoring programs at your school.")
    
    # Overall performance
    if predicted_g3 < 10:
        suggestions.append("🎯 Focus on building strong fundamentals. Consider a study group or mentorship program.")
    
    # If doing well, encourage them
    if predicted_g3 >= 15 and len(suggestions) == 0:
        suggestions.append("🌟 Excellent work! You're on track for a strong performance. Keep your current habits.")
    
    if not suggestions:
        suggestions.append("✅ You're doing well overall. Maintain your current study habits and attendance.")
    
    return suggestions


def get_performance_label(predicted_g3: float) -> str:
    """Determine performance label based on predicted grade."""
    # G3 is on 0-20 scale; 40% of 20 = 8
    if predicted_g3 < 8:
        return "Needs Improvement"
    else:
        return "Good Performance"


# ───────────────────────────────────────────────────────────
# ROUTES — Root
# ───────────────────────────────────────────────────────────

@app.get("/")
def root():
    """Health check endpoint."""
    return {
        "message": "Student Performance Predictor API",
        "status": "running",
        "version": "2.0.0"
    }


# ───────────────────────────────────────────────────────────
# ROUTES — Authentication
# ───────────────────────────────────────────────────────────

@app.post("/signup", response_model=TokenResponse)
def signup(user_data: UserSignup):
    """
    Register a new user account.
    
    - Hashes the password with bcrypt
    - Stores in database
    - Returns JWT token for immediate login
    """
    # Check if email already exists
    existing = get_user_by_email(user_data.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Hash the password
    hashed = hash_password(user_data.password)
    
    # Create the user
    user = create_user(user_data.name, user_data.email, hashed)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user"
        )
    
    # Generate JWT token
    token = create_access_token(data={"sub": str(user["id"])})
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(**user)
    )


@app.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin):
    """
    Authenticate a user and return a JWT token.
    
    - Validates email exists
    - Verifies password against hash
    - Returns JWT token
    """
    # Find the user
    user = get_user_by_email(credentials.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Verify password
    if not verify_password(credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Generate JWT token
    token = create_access_token(data={"sub": str(user["id"])})
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user["id"],
            name=user["name"],
            email=user["email"]
        )
    )


@app.get("/me", response_model=UserResponse)
def get_me(user_id: int = Depends(get_current_user)):
    """Get the current logged-in user's info."""
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user)


# ───────────────────────────────────────────────────────────
# ROUTES — Prediction
# ───────────────────────────────────────────────────────────

@app.post("/predict", response_model=PredictionResponse)
def predict(input_data: PredictionInput, user_id: int = Depends(get_current_user)):
    """
    Predict the student's final grade (G3).
    
    - Protected route (requires JWT)
    - Uses the trained ML model with 13 features
    - Stores prediction in database
    - Returns prediction with suggestions
    """
    global ml_model
    
    if ml_model is None:
        raise HTTPException(
            status_code=500,
            detail="ML model not loaded. Please train the model first."
        )
    
    # Prepare input features as numpy array (must match training feature order)
    features = np.array([[
        input_data.studytime,
        input_data.failures,
        input_data.absences,
        input_data.G1,
        input_data.G2,
        input_data.age,
        input_data.Medu,
        input_data.Fedu,
        input_data.traveltime,
        input_data.freetime,
        input_data.goout,
        input_data.health,
        input_data.higher
    ]])
    
    # Make prediction
    predicted_g3 = float(ml_model.predict(features)[0])
    
    # Clamp prediction to valid range (0-20)
    predicted_g3 = max(0, min(20, predicted_g3))
    predicted_g3 = round(predicted_g3, 2)
    
    # Get performance label and suggestions
    performance = get_performance_label(predicted_g3)
    suggestions = generate_suggestions(
        input_data.studytime, input_data.failures,
        input_data.absences, input_data.G1, input_data.G2,
        predicted_g3,
        age=input_data.age, medu=input_data.Medu, fedu=input_data.Fedu,
        traveltime=input_data.traveltime, freetime=input_data.freetime,
        goout=input_data.goout, health=input_data.health,
        higher=input_data.higher
    )
    
    # Save to database
    saved = save_prediction(
        user_id=user_id,
        studytime=input_data.studytime,
        failures=input_data.failures,
        absences=input_data.absences,
        g1=input_data.G1,
        g2=input_data.G2,
        predicted_g3=predicted_g3,
        age=input_data.age,
        medu=input_data.Medu,
        fedu=input_data.Fedu,
        traveltime=input_data.traveltime,
        freetime=input_data.freetime,
        goout=input_data.goout,
        health=input_data.health,
        higher=input_data.higher
    )
    
    return PredictionResponse(
        id=saved["id"],
        predicted_G3=predicted_g3,
        performance=performance,
        suggestions=suggestions,
        input_data=input_data,
        created_at=saved["created_at"]
    )


# ───────────────────────────────────────────────────────────
# ROUTES — History
# ───────────────────────────────────────────────────────────

@app.get("/history")
def get_history(user_id: int = Depends(get_current_user)):
    """
    Get all past predictions for the logged-in user.
    
    - Protected route (requires JWT)
    - Returns predictions sorted by newest first
    """
    predictions = get_user_predictions(user_id)
    
    # Add performance label to each prediction
    result = []
    for p in predictions:
        result.append({
            "id": p["id"],
            "studytime": p["studytime"],
            "failures": p["failures"],
            "absences": p["absences"],
            "G1": p["G1"],
            "G2": p["G2"],
            "predicted_G3": p["predicted_G3"],
            "performance": get_performance_label(p["predicted_G3"]),
            "created_at": p["created_at"],
            "age": p.get("age"),
            "Medu": p.get("Medu"),
            "Fedu": p.get("Fedu"),
            "traveltime": p.get("traveltime"),
            "freetime": p.get("freetime"),
            "goout": p.get("goout"),
            "health": p.get("health"),
            "higher": p.get("higher"),
        })
    
    return result


# ───────────────────────────────────────────────────────────
# ROUTES — Model Info
# ───────────────────────────────────────────────────────────

@app.get("/model-info")
def get_model_info(user_id: int = Depends(get_current_user)):
    """
    Get information about the trained ML model.
    
    - Returns model name, metrics, feature importance
    - Protected route
    """
    if model_metadata is None:
        return {"message": "No model metadata available"}
    
    return {
        "model_name": model_metadata.get("model_name"),
        "r2_score": model_metadata.get("r2_score"),
        "mse": model_metadata.get("mse"),
        "features": model_metadata.get("features"),
        "feature_importance": model_metadata.get("feature_importance"),
        "comparison": model_metadata.get("comparison")
    }
