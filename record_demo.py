"""Fresh field simulation. The normal app database is never opened."""
from pathlib import Path
from tempfile import TemporaryDirectory
import uvicorn
from backend import database

if __name__ == '__main__':
    with TemporaryDirectory(prefix='khetkhali-') as directory:
        database.DATABASE = Path(directory) / 'recording.db'
        from backend.main import app
        print('Temporary demo • Ctrl+C discards this take',flush=True)
        uvicorn.run(app,host='127.0.0.1',port=8011,access_log=False)
