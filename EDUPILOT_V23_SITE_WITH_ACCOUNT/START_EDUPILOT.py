import os, sys, time, socket, subprocess, webbrowser
from pathlib import Path
from urllib.request import urlopen

root = Path(__file__).resolve().parent
server = root / "server.py"
url = "http://127.0.0.1:8080"

def is_running():
    try:
        with urlopen(url + "/api/me", timeout=0.5) as response:
            return response.status == 200
    except Exception:
        return False

if not is_running():
    flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    subprocess.Popen([sys.executable, str(server)], cwd=str(root), stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=flags, close_fds=True)
    for _ in range(40):
        if is_running(): break
        time.sleep(0.25)
if is_running():
    webbrowser.open(url)
else:
    # Fallback: open the address; the user can inspect server.py if startup fails.
    webbrowser.open(url)
