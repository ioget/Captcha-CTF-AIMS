# Commands to Start the Project

## Backend (Flask API)

### Prerequisites
- Python 3.11+
- Virtual environment already created in `backend/venv/`

### Start the Backend Server

1. Navigate to the backend directory:
```bash
cd /home/rosly/Documents/Projet-School/jobs-backend/backend
```

2. Activate the virtual environment:
```bash
source venv/bin/activate
```

3. Install missing dependencies (if needed):
```bash
pip install flask-limiter flask-cors numpy
```

4. Run the Flask application:
```bash
python -m app.main
```

The backend server will start on: `http://127.0.0.1:5000`

### Dependencies Installed
- From `requirements.txt`: bcrypt, blinker, click, Flask, Flask-JWT-Extended, Flask-SQLAlchemy, greenlet, itsdangerous, Jinja2, MarkupSafe, pillow, PyJWT, python-dotenv, SQLAlchemy, typing_extensions, Werkzeug
- Additional packages: flask-limiter, flask-cors, numpy

## Frontend (React/TypeScript)

### Prerequisites
- Node.js
- Bun (package manager)

### Start the Frontend Development Server

1. Navigate to the frontend directory:
```bash
cd /home/rosly/Documents/Projet-School/jobs-frontend
```

2. Install dependencies:
```bash
bun install
```

3. Start the development server:
```bash
bun dev
```

The frontend server will typically start on: `http://localhost:5173` or `http://localhost:3000`

## Quick Start Summary

### Backend
```bash
cd /home/rosly/Documents/Projet-School/jobs-backend/backend
source venv/bin/activate
python -m app.main
```

### Frontend
```bash
cd /home/rosly/Documents/Projet-School/jobs-frontend
bun install
bun dev
```

## Notes
- The backend uses Flask with SQLAlchemy for the database
- The frontend uses React with TypeScript and TailwindCSS
- CORS is configured to allow requests from `localhost:5173` and `localhost:3000`
- The backend includes rate limiting and JWT authentication
- Database: SQLite (default) - will create `jobfinder.db` file on first run
