import os
from pathlib import Path

# Base Data Paths
default_data_dir = os.environ.get("ANIME_DATA_DIR")
if not default_data_dir:
    # Try /data/anime-gallery if running on dedicated Linux server with /data
    try:
        cand = Path("/data/anime-gallery")
        cand.mkdir(parents=True, exist_ok=True)
        default_data_dir = str(cand)
    except Exception:
        # Fallback to local ./data folder (for Windows, macOS, local development, or non-root VPS)
        default_data_dir = str(Path(__file__).resolve().parent / "data")

DATA_ROOT = Path(default_data_dir)
TEMP_DIR = DATA_ROOT / "temp"
FAVORITES_DIR = DATA_ROOT / "favorites"
CACHE_DIR = DATA_ROOT / "cache"
DB_DIR = DATA_ROOT / "db"

# Ensure all essential directories exist
for d in [DATA_ROOT, TEMP_DIR, FAVORITES_DIR, CACHE_DIR, DB_DIR]:
    d.mkdir(parents=True, exist_ok=True)

DB_PATH = DB_DIR / "gallery.sqlite3"

# System Defaults
DEFAULT_SEARCH_LIMIT = 100
MAX_SEARCH_LIMIT = 300
THUMBNAIL_SIZE = (800, 1060)  # High-DPI crisp responsive WebP preview
PHASH_SIMILARITY_THRESHOLD = 5  # Hamming distance <= 5 considered duplicate/highly similar

# Server Config
SERVER_HOST = os.environ.get("HOST", "0.0.0.0")
SERVER_PORT = int(os.environ.get("PORT", "8088"))
