# GradePredict

GradePredict is a full-stack student performance prediction app. It uses a trained machine learning model to estimate a student's final grade based on study habits, academic history, and a few lifestyle indicators.

## Tech Stack

- Frontend: React + Vite
- Backend: FastAPI
- ML: scikit-learn, pandas, numpy
- Auth: JWT
- Storage: SQLite

## Features

- User signup and login
- JWT-protected API routes
- Student grade prediction
- Personalized study suggestions
- Prediction history
- Model information endpoint

## Project Structure

```text
GradePredict/
|-- backend/
|   |-- main.py
|   |-- auth.py
|   |-- database.py
|   |-- models.py
|   |-- train_model.py
|   |-- requirements.txt
|-- frontend/
|   |-- src/
|   |-- package.json
|-- student-por.csv
```

## How to Run

### 1. Clone the repository

```bash
git clone https://github.com/architcode09/GradePredict.git
cd GradePredict
```

### 2. Start the backend

```bash
cd backend
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

macOS/Linux:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the API:

```bash
uvicorn main:app --reload
```

The backend will run at `http://localhost:8000`.

### 3. Start the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at `http://localhost:5173`.

## Training the Model Again

The repository already includes a trained model, but you can retrain it if needed:

```bash
cd backend
python train_model.py
```

This uses `student-por.csv` from the project root and regenerates:

- `backend/ml_model.pkl`
- `backend/model_metadata.json`

## API Overview

- `POST /signup` - create a new account
- `POST /login` - authenticate and receive a token
- `GET /me` - fetch the current user
- `POST /predict` - make a grade prediction
- `GET /history` - fetch saved prediction history
- `GET /model-info` - view model details

## Notes

- The frontend is configured to call the backend at `http://localhost:8000`.
- The SQLite database file is created locally and is intentionally ignored from git.
- The JWT secret is currently hardcoded for local development. It should be moved to environment variables before production deployment.
