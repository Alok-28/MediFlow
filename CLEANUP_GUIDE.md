# MediFlow Project Cleanup Guide

## ⚠️ Problem Detected

You have duplicate backend structures causing conflicts:

```
C:\Users\Alok\MediFlow\
├── backend\              ✅ CORRECT (New Clean Architecture)
│   └── app\
│       ├── api\v1\
│       ├── core\
│       ├── database\
│       └── schemas\
│
└── MediFlow\             ❌ DUPLICATE (Old structure)
    ├── backend\          ❌ Has old files
    │   ├── auth.py
    │   ├── database.py
    │   ├── main.py
    │   ├── models.py
    │   └── schemas.py
    └── frontend\
```

## 🔧 Solution

You have TWO options:

### Option 1: Keep Root Level (RECOMMENDED)

**Keep:**
- `C:\Users\Alok\MediFlow\backend\` (new structure)
- `C:\Users\Alok\MediFlow\frontend\` (move from nested)
- `C:\Users\Alok\MediFlow\database\` (new schema)

**Delete:**
- `C:\Users\Alok\MediFlow\MediFlow\` (entire nested folder)

**Steps:**
```powershell
# 1. Move frontend if not already at root
# If frontend is only in MediFlow\frontend, copy it:
# xcopy /E /I "C:\Users\Alok\MediFlow\MediFlow\frontend" "C:\Users\Alok\MediFlow\frontend"

# 2. Delete the duplicate nested folder
# rmdir /s "C:\Users\Alok\MediFlow\MediFlow"
```

### Option 2: Use Nested Folder

If you prefer to work inside `MediFlow\MediFlow\`:

**Move everything:**
```powershell
# Move new backend
xcopy /E /I "C:\Users\Alok\MediFlow\backend" "C:\Users\Alok\MediFlow\MediFlow\backend_new"

# Move database
xcopy /E /I "C:\Users\Alok\MediFlow\database" "C:\Users\Alok\MediFlow\MediFlow\database"

# Then delete old backend files and rename backend_new to backend
```

## ✅ Recommended: Clean Structure

**Final structure should be:**

```
C:\Users\Alok\MediFlow\
│
├── frontend/                    # React application
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
│
├── backend/                     # FastAPI application
│   ├── app/
│   │   ├── api/v1/             # API endpoints
│   │   ├── core/               # Config & security
│   │   ├── database/           # Database layer
│   │   ├── schemas/            # Pydantic models
│   │   └── main.py             # App entry point
│   ├── venv/                   # Virtual environment
│   ├── requirements.txt
│   └── .env
│
├── database/                    # Database schema
│   └── schema.sql
│
├── README.md
├── DATABASE_SETUP.md
└── QUICK_START.md
```

## 🚀 Quick Fix Command

**To use the root level (RECOMMENDED):**

```powershell
# Check if frontend exists at root
dir "C:\Users\Alok\MediFlow\frontend"

# If not, copy it from nested folder
# xcopy /E /I "C:\Users\Alok\MediFlow\MediFlow\frontend" "C:\Users\Alok\MediFlow\frontend"

# Then delete the duplicate nested MediFlow folder
# rmdir /s "C:\Users\Alok\MediFlow\MediFlow"
```

## 🧪 Verify Clean Structure

After cleanup, verify:

```powershell
cd C:\Users\Alok\MediFlow

# Should show: backend, frontend, database folders
dir

# Check backend structure
dir backend\app

# Check frontend structure
dir frontend\src

# Check database
dir database
```

## ⚙️ Update VSCode Workspace

After cleanup, open the **correct** folder in VSCode:

```
File → Open Folder → C:\Users\Alok\MediFlow
```

**NOT:**
```
❌ C:\Users\Alok\MediFlow\MediFlow  (this is the old nested one)
```

## 📝 After Cleanup

Once you have a clean structure:

1. ✅ One `backend/` with Clean Architecture
2. ✅ One `frontend/` with React app
3. ✅ One `database/` with SQL schema
4. ✅ Documentation files at root

Then follow `QUICK_START.md` to configure and run!

## 🆘 Still Confused?

Check which folder VSCode is currently open in:
- Look at the bottom left of VSCode window
- It should show: `MediFlow` (not `MediFlow > MediFlow`)

If it shows `MediFlow > MediFlow`, you're in the wrong folder!

Close VSCode and reopen the correct folder:
```
C:\Users\Alok\MediFlow
```
