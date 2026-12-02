#!/usr/bin/env python3
"""Build three shareable editions from the audited files in this repository.

After editing CHAT_STARTER.txt, regenerate the public native skill with
python3 scripts/package.py --refresh-skill, then run python3 scripts/audit_release.py.
Build the editions and plugin aliases with python3 scripts/package.py dist.
"""
import argparse
import hashlib
import shutil
import zipfile
from pathlib import Path

from audit_release import NATIVE_SKILL, ROOT, audit, native_skill_zip


def write_archive(path, members):
    # A clean checkout produces the same archive on every computer.
    with zipfile.ZipFile(path, 'w') as archive:
        for name, content in sorted(members.items()):
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, content, compress_type=zipfile.ZIP_DEFLATED)


def package(destination):
    if destination.resolve() == (ROOT / NATIVE_SKILL).parent:
        raise ValueError('Choose a build directory separate from the public skill download.')
    allowed = {name: (ROOT / name).read_bytes() for name in audit()}
    destination.mkdir(parents=True, exist_ok=True)

    def emit(name, contents):
        target = destination / name
        write_archive(target, contents)
        return target

    def setup_steps(starter, app):
        return (
            f'1. Load Job Search Kit in a private chat in {app}. To install the reusable Lite skill, '
            f'upload {NATIVE_SKILL} in your host’s skill installer and invoke job-search-kit. '
            f'To load this edition from text, paste the contents of {starter}. '
            'If you choose to work offline, go straight to step 5.\n'
            '2. Choose your applicant mailbox. Connect and verify that account in the chat, or track replies manually.\n'
            '3. Connect Firecrawl if you want help reading postings. If eligible, check your student credit grant '
            'in your Firecrawl account. You can skip this step.\n'
            '4. If you want to browse, ask the in-chat browser to open a public employer posting. '
            'You can paste a posting to work offline.\n'
            '5. Share your résumé or paste your work history. Confirm or correct the facts, '
            'then answer the remaining intake questions.\n'
        )

    def quick_start(edition, guide, steps):
        return (
            f'#LOCKEDIN Job Kit | {edition}\n\n'
            f'{steps}\n'
            f'Open {guide} for step by step setup. Keep completed files in a private folder.\n'
        ).encode()

    full = dict(allowed)
    advanced_steps = setup_steps('editions/ADVANCED_STARTER.txt', 'your assistant with access to the kit folder')
    full['START HERE.txt'] = quick_start('Advanced', 'ADVANCED.md', advanced_steps)
    advanced = emit('lockedin-advanced.zip', full)
    outputs = [advanced]
    for name in ('job-search-kit.plugin', 'job-search-kit.zip'):
        outputs.append(Path(shutil.copyfile(advanced, destination / name)))

    # Include the reading material offline. Only Advanced needs the executable tools.
    guides = [NATIVE_SKILL, 'BEGINNER.md', 'ADVANCED.md', 'LOCAL.md', 'OPTIONAL_OBSIDIAN.md',
              'START_HERE.md', 'assets/setup.html', 'docs/index.html', 'references/obsidian.md', 'references/hosts.md',
              'references/tracking.md', 'skills/obsidian/SKILL.md', 'LICENSE']
    shared = {name: allowed[name] for name in guides}
    shared['CHAT_STARTER.txt'] = allowed['CHAT_STARTER.txt']
    shared['editions/LOCAL_STARTER.txt'] = allowed['editions/LOCAL_STARTER.txt']
    for tier, guide, starter in [('lite', 'BEGINNER.md', 'CHAT_STARTER.txt'),
                                 ('local', 'LOCAL.md', 'LOCAL_STARTER.txt')]:
        members = dict(shared)
        app = 'your local model app' if tier == 'local' else 'ChatGPT or Claude'
        steps = setup_steps(starter, app)
        members['START HERE.txt'] = quick_start(tier.title(), guide, steps)
        if tier == 'local':
            members[starter] = allowed['editions/LOCAL_STARTER.txt']
        members['README.md'] = (
            f'# #LOCKEDIN Job Kit | {tier.title()}\n\n'
            f'Open [{guide}]({guide}) for setup. This edition includes the [native skill ZIP]({NATIVE_SKILL}) '
            f'and a [chat starter]({starter}).\n\n'
            f'{steps}\n'
            'For the offline form, open [browser setup](assets/setup.html). Job preferences includes the optional '
            'US job search for international students on visas. Bring your reviewed setup to the same chat.\n\n'
            'Open the [workload planner](docs/index.html) to estimate daily and weekly effort offline.\n\n'
            'The other guides are included for offline reading. Desktop tools referenced in the Advanced guide '
            'are in the [current main ZIP](https://github.com/Jwarren-ENG/lockedin-job-kit/archive/refs/heads/main.zip).\n'
        ).encode()
        outputs.append(emit(f'lockedin-{tier}.zip', members))

    starter = destination / 'CHAT_STARTER.txt'
    starter.write_bytes(allowed[starter.name])
    outputs.append(starter)
    planner = destination / 'lockedin-usage-planner.html'
    planner.write_bytes(allowed['docs/index.html'])
    outputs.append(planner)
    lines = [f'{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}\n' for path in sorted(outputs)]
    (destination / 'SHA256SUMS.txt').write_text(''.join(lines))
    return outputs


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument('destination', nargs='?', type=Path, help='output directory for the edition archives')
    action.add_argument('--refresh-skill', action='store_true', help='regenerate the public native skill ZIP')
    args = parser.parse_args()
    if args.refresh_skill:
        download = ROOT / NATIVE_SKILL
        download.parent.mkdir(exist_ok=True)
        download.write_bytes(native_skill_zip((ROOT / 'CHAT_STARTER.txt').read_bytes()))
        print(NATIVE_SKILL)
    else:
        for artifact in package(args.destination.resolve()):
            print(artifact.name)
