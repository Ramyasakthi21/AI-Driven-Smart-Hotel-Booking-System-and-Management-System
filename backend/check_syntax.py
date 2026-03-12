try:
    from app.admin import branches
    print("Successfully imported app.admin.branches")
except Exception as e:
    print(f"Failed to import app.admin.branches: {e}")
