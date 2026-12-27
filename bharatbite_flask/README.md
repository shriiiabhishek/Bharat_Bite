# BharatBite — Phase 1 Setup Guide (VS Code + Python + Flask + SQLite)

## 1. Prerequisites
- Python 3.10+ installed
- VS Code with Python extension

## 2. Virtual Environment Setup
```bash
cd bharatbite_flask

# Windows (PowerShell)
python -m venv venv
venv\Scripts\Activate.ps1

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

## 3. Install Dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

## 4. Seed the SQLite Database (`instance/bharatbite.db`)
```bash
python seed.py
```

## 5. Run the Flask Development Server
```bash
python app.py
```
Open: `http://127.0.0.1:5000`

## 6. Expected Browser Output
- Sticky 3-zone header (`BharatBite` | `Flavours`, `Locations`, `Festivals`, `About` | `Select Location`)
- Animated festival banner strip with shimmer
- Hero headline: `One India. Every Taste. Every Celebration.`
- 4-column KPI strip: `36` States & UTs, `6` Proposed HQs, `7` Food Categories, `8` Seeded Dishes
- Live state dropdown updating suggested language and recalculating `/api/products?state=<code>` from SQLite

## 7. Troubleshooting
- `ModuleNotFoundError: No module named 'flask'`: Ensure your virtual environment is activated before running `python app.py`.
- `ExecutionPolicy` error on Windows PowerShell: Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`.
- Database tables missing: Re-run `python seed.py` to create and seed `instance/bharatbite.db`.
