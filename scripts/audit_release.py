#!/usr/bin/env python3
"""Audit the release allowlist and, when present, tracked Git paths."""
import json
from io import BytesIO
from pathlib import Path
import re
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
NATIVE_SKILL = 'downloads/job-search-kit.zip'
TEXT_SUFFIXES = {'.cjs', '.css', '.html', '.json', '.md', '.mjs', '.py', '.tex', '.ts', '.tsx', '.txt', '.yaml'}


def native_skill_zip(starter):
    header = (
        '---\n'
        'name: job-search-kit\n'
        'description: Set up a private job search, review résumé facts, find relevant openings, and track applications.\n'
        '---\n\n'
    ).encode('utf-8')
    buffer = BytesIO()
    # Fixed metadata and stored bytes make the download independent of clocks and zlib versions.
    with zipfile.ZipFile(buffer, 'w') as archive:
        member = zipfile.ZipInfo('job-search-kit/SKILL.md')
        member.create_system = 3
        member.external_attr = 0o100644 << 16
        archive.writestr(member, header + starter)
    return buffer.getvalue()


def audit(root=ROOT):
    root = root.resolve()
    files=json.loads((root/'release-files.json').read_text())['files']+['release-files.json']
    if len(files)!=len(set(files)): raise ValueError('Duplicate allowlist path')
    for required in ('CHAT_STARTER.txt', NATIVE_SKILL):
        if required not in files:
            raise ValueError('Missing from release allowlist: ' + required)
    checks=[r'gh[pousr]_[A-Za-z0-9]{30,}',r'sk-[A-Za-z0-9_-]{24,}',r'-----BEGIN [A-Z ]*PRIVATE KEY-----',r'/(?:Users|home)/[A-Za-z0-9_.-]+/',r'[A-Z]:\\Users\\[^\\]+\\']
    for name in files:
        p=root/name
        if p.is_symlink() or not p.is_file() or not p.resolve().is_relative_to(root): raise ValueError('Invalid path: '+name)
        if name == NATIVE_SKILL:
            continue
        if p.name in ('profile.json','demographics.json','permissions.json'):
            raise ValueError('Private/generated file: '+name)
        if p.suffix not in TEXT_SUFFIXES and p.name not in ('.gitignore', '.nojekyll', 'LICENSE'):
            raise ValueError('Unsupported release file type: ' + name)
        try:
            text = p.read_text(encoding='utf-8')
        except UnicodeDecodeError as error:
            raise ValueError('Binary data in ' + name) from error
        if re.search(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', text):
            raise ValueError('Binary data in ' + name)
        if any(re.search(pattern,text) for pattern in checks): raise ValueError('Possible secret or local identity path in '+name)
    if (root / NATIVE_SKILL).read_bytes() != native_skill_zip((root / 'CHAT_STARTER.txt').read_bytes()):
        raise ValueError(f'Stale or modified {NATIVE_SKILL}. Run python3 scripts/package.py --refresh-skill')
    if (root/'.git').exists():
        tracked=subprocess.check_output(['git','ls-files','-z'],cwd=root).decode().split('\0')
        extra=set(filter(None,tracked))-set(files)
        if extra: raise ValueError('Tracked files outside release allowlist: '+', '.join(sorted(extra)))
    return files

if __name__=='__main__':print('Release audit passed: '+str(len(audit()))+' allowed files. Review free-text content for personal data before publishing.')
