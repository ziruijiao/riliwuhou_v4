"""从当前项目目录构建可复验、中文文件名标记正确的 V4.1 Plus ZIP。"""
from pathlib import Path
import zipfile
import hashlib
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
output = root.parent / (root.name + '.zip')
files = sorted(path for path in root.rglob('*') if path.is_file() and '__pycache__' not in path.parts)
with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED, compresslevel=8) as archive:
    for file in files:
        relative = file.relative_to(root).as_posix()
        # Python zipfile 会为包含非 ASCII 字符的成员自动写入 UTF-8 文件名及标志位。
        archive.write(file, arcname=f'{root.name}/{relative}')
subprocess.run([sys.executable, str(root/'tests/release_check.py'), str(output)],check=True)
print('ZIP:',output)
print('SHA256:',hashlib.sha256(output.read_bytes()).hexdigest())
