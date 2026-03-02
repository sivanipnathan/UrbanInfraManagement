# Urban Infra Management Backend

This is a FastAPI backend application for Urban Infrastructure Management.

## Project Structure

- `app/main.py`: FastAPI entry point
- `app/routes/`: API route definitions
- `app/models/`: Pydantic models and ORM models
- `app/core/`: Core configuration and utilities
- `requirements.txt`: Python dependencies

## Quick Start

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run the server:
   ```bash
   uvicorn app.main:app --reload
   ```

Visit [http://127.0.0.1:8000](http://127.0.0.1:8000) to see the API documentation.
