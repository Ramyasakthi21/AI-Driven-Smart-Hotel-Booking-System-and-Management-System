I found and fixed the issue causing the backend to crash. It was a syntax error in `backend/app/admin/rooms.py` (duplicate arguments).

Please restart the backend server (`python run.py`). It should start up correctly now.

Once running, you can log in with:
*   Email: `admin@hotel.com`
*   Password: `admin123`
