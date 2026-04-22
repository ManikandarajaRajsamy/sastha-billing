# Sri Sastha Paruthipaal Mobile Web Billing Application

## Project Overview
A mobile-responsive web billing application for Sri Sastha Paruthipaal beverage shop, featuring Angular frontend, FastAPI backend, and PostgreSQL database.

## Tech Stack
- **Frontend:** Angular 18+ with SCSS
- **Backend:** FastAPI with Python 3.14+
- **Database:** PostgreSQL
- **Authentication:** JWT tokens
- **Deployment:** Local development setup

## Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- PostgreSQL 12+
- Git

## Setup Instructions

### 1. Clone and Navigate
```bash
cd "d:\Billing App"
```

### 2. Backend Setup
```bash
# Navigate to backend
cd backend

# Activate virtual environment (already configured)
# Install dependencies (already done)

# Setup PostgreSQL database
# Install PostgreSQL if not installed
# winget install PostgreSQL.PostgreSQL

# Create database
psql -U postgres -c "CREATE DATABASE billing_db;"
psql -U postgres -c "CREATE USER billing_user WITH PASSWORD 'billing_password';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE billing_db TO billing_user;"

# Run database migrations
python -m alembic upgrade head

# Start backend server
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Frontend Setup
```bash
# Navigate to frontend
cd frontend/billing-app

# Install dependencies (already done via ng new)

# Start development server
ng serve --host 127.0.0.1 --port 4200
```

### 4. Access Application
- Frontend: http://127.0.0.1:4200
- Backend API: http://127.0.0.1:8000
- API Docs: http://127.0.0.1:8000/docs

## Development Workflow
1. Backend changes: Auto-reload enabled
2. Frontend changes: Auto-reload enabled
3. Database changes: Use Alembic for migrations

## Project Structure
```
d:\Billing App\
├── MASTER_REQUIREMENTS.md    # Complete SRS and development plan
├── backend\
│   ├── main.py              # FastAPI application
│   ├── models.py            # SQLAlchemy models
│   └── ...                  # Other backend files
├── frontend\
│   └── billing-app\         # Angular project
│       ├── src\
│       ├── angular.json
│       └── ...
└── README.md
```

## Next Steps
- Implement authentication system
- Create product management
- Build billing interface
- Add printer integration

See MASTER_REQUIREMENTS.md for detailed specifications.