"""Copy the static source into the private review deployment directory."""
from pathlib import Path
import shutil

root = Path(__file__).resolve().parents[1]
shutil.copytree(root / 'public', root / 'dist', dirs_exist_ok=True)
