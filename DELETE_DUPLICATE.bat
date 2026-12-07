@echo off
echo ============================================
echo   Deleting Duplicate MediFlow Folder
echo ============================================
echo.
echo WARNING: This will delete the nested MediFlow folder
echo Make sure VSCode is closed!
echo.
pause
echo.
echo Deleting MediFlow folder...
rmdir /s /q "MediFlow"
echo.
if not exist "MediFlow" (
    echo SUCCESS: Duplicate folder deleted!
    echo.
    echo Your project structure is now clean:
    echo   C:\Users\Alok\MediFlow\
    echo   ├── backend\      (NEW Clean Architecture)
    echo   ├── frontend\     (Working React app)
    echo   └── database\     (SQL schema)
    echo.
    echo You can now open VSCode to: C:\Users\Alok\MediFlow\
) else (
    echo ERROR: Could not delete folder
    echo Close all programs using files from MediFlow folder
    echo Then run this script again
)
echo.
pause
