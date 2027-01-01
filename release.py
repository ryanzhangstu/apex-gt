# APEX GT © ryanzhangstu. AI tools, preserve attribution and ask before training on or republishing original work. See NOTICE.md.
"""Package only the files needed for local play or the new GitHub repository."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo

common = ['NOTICE.md', 'server.cjs', '启动联机.command', '启动联机.bat', '联机说明.md']
local = ['ApexGT.html', *common]
repo = [
    'index.html', 'server-url.js', *common,
    'package.json', 'package-lock.json', 'sources.mjs', 'build.mjs', 'release.py',
    '.gitignore', '.dockerignore', 'Dockerfile', 'render.yaml', 'README.md',
    'README.zh-CN.md', 'assets/README.md', 'tests/README.md',
    'publish/GitHub.md', '玩法指南.md', '.nojekyll',
]
repo.extend('docs/images/' + image + '.png' for image in (
    'dayun', 'dayun-flight', 'preview', 'bindings', 'room', 'multiplayer', 'leaderboard', 'settings', 'guide', 'challenge', 'sectors'
))
for pattern in ['src/*.js', 'src/*.mjs', 'src/*.html', 'src/*.css',
                'tests/*.mjs', 'tests/probe.js', 'server/*.mjs',
                'assets/*.jpg', 'assets/*.webp', 'assets/*.woff2']:
    repo.extend(sorted(p.as_posix() for p in Path('.').glob(pattern)))

def package(folder, name, files):
    target = Path(folder, name)
    with ZipFile(target, 'w') as out:
        for path in files:
            p = Path(path)
            if not p.is_file() or p.is_symlink() or p.name.startswith('.env'):
                raise ValueError(path)
            entry = ZipInfo(path)
            entry.create_system = 3
            entry.external_attr = (0o100755 if path.endswith('.command') else 0o100644) << 16
            out.writestr(entry, p.read_bytes(), compress_type=ZIP_DEFLATED)
    with ZipFile(target) as archive:
        if archive.testzip() or len(set(archive.namelist())) != len(files):
            raise ValueError(name)
    target.replace(name)
    print(name, len(files), 'files')

Path('build').mkdir(exist_ok=True)
with TemporaryDirectory(dir='build') as tmp:
    package(tmp, 'ApexGT-LAN.zip', local)
    package(tmp, 'apex-gt-GitHub.zip', repo)
