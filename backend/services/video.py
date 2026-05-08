import subprocess
import os

def extract_frames(video_path: str, dest_folder: str, fps: int = 1):
    os.makedirs(dest_folder, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-i",
        video_path,
        "-vf",
        f"fps={fps}",
        os.path.join(dest_folder, "frame_%06d.jpg"),
    ]
    subprocess.run(cmd, check=False)
    return dest_folder
