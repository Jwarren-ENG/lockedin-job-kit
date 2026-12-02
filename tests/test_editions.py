import hashlib
import json
import posixpath
import re
import sys
import tempfile
import unittest
import zipfile
from io import BytesIO
from pathlib import Path, PurePosixPath

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from audit_release import audit, NATIVE_SKILL, native_skill_zip
from package import ROOT, package


class EditionTests(unittest.TestCase):
    def test_native_download_has_one_skill_and_the_complete_starter(self):
        starter = (ROOT / 'CHAT_STARTER.txt').read_bytes()
        download = (ROOT / 'downloads/job-search-kit.zip').read_bytes()
        self.assertEqual(native_skill_zip(starter), download)
        with zipfile.ZipFile(BytesIO(download)) as archive:
            self.assertEqual(archive.namelist(), ['job-search-kit/SKILL.md'])
            header, body = archive.read(archive.namelist()[0]).split(b'\n---\n\n', 1)
            self.assertRegex(header, rb'^---\nname: job-search-kit\ndescription: [^\n]{1,1024}$')
            self.assertEqual(body, starter)
            self.assertIsNone(archive.testzip())

    def test_audit_rejects_stale_or_modified_downloads_and_other_binaries(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            starter = root / 'CHAT_STARTER.txt'
            starter.write_bytes(b'Fictional setup.\r\nKeep this final line.\n')
            download = root / NATIVE_SKILL
            download.parent.mkdir()
            download.write_bytes(native_skill_zip(starter.read_bytes()))
            files = [starter.name, NATIVE_SKILL]
            manifest = root / 'release-files.json'
            manifest.write_text(json.dumps({'files': files}))
            self.assertIn(NATIVE_SKILL, audit(root))

            starter.write_bytes(starter.read_bytes() + b'Updated last instruction.\n')
            with self.assertRaisesRegex(ValueError, 'downloads/job-search-kit.zip'):
                audit(root)
            updated = native_skill_zip(starter.read_bytes())
            download.write_bytes(updated)
            self.assertIn(NATIVE_SKILL, audit(root))
            with zipfile.ZipFile(download, 'a') as archive:
                archive.writestr('extra.txt', 'unlisted data')
            with self.assertRaisesRegex(ValueError, 'downloads/job-search-kit.zip'):
                audit(root)
            download.write_bytes(updated)
            for name, content in [('extra.zip', updated), ('extra.txt', b'data\x00payload')]:
                with self.subTest(name=name):
                    (root / name).write_bytes(content)
                    manifest.write_text(json.dumps({'files': [*files, name]}))
                    with self.assertRaisesRegex(ValueError, re.escape(name)):
                        audit(root)

    def test_setup_order_in_packaged_starters_quick_starts_and_codex_prompt(self):
        starter_headings = [
            '1. Load the skill.',
            '2. Connect job email.',
            '3. Set up Firecrawl MCP or skip.',
            '4. Check browser and computer access.',
            '5. Build my application profile.',
        ]
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory)
            package(out)
            for tier in ('lite', 'local', 'advanced'):
                with zipfile.ZipFile(out / f'lockedin-{tier}.zip') as bundle:
                    for name in (name for name in bundle.namelist() if name.endswith('STARTER.txt')):
                        with self.subTest(tier=tier, starter=name):
                            starter = bundle.read(name).decode()
                            headings = re.findall(r'^\d+\. [^.\n]+\.', starter, re.MULTILINE)
                            self.assertEqual(headings, starter_headings)
                            self.assertRegex(starter, r'(?im)^5\. [^\n]*résumé')
                    generated = ['START HERE.txt'] if tier == 'advanced' else ['START HERE.txt', 'README.md']
                    for name in generated:
                        with self.subTest(tier=tier, guide=name):
                            steps = re.findall(r'^\d+\. .+$', bundle.read(name).decode().lower(), re.MULTILINE)
                            self.assertEqual(len(steps), 5)
                            topics = ['skill', 'mailbox', 'firecrawl', 'in-chat browser', 'résumé']
                            for number, (step, topic) in enumerate(zip(steps, topics), start=1):
                                self.assertTrue(step.startswith(f'{number}. '), step)
                                self.assertIn(topic, step)
                            self.assertIn('student credit', steps[2])
                            self.assertIn('intake', steps[4])
                            self.assertRegex(steps[0], r'offline.*step 5')
                    if tier == 'advanced':
                        plugin = json.loads(bundle.read('.codex-plugin/plugin.json'))
                        prompt = plugin['interface']['defaultPrompt'][0].lower().replace('é', 'e')
                        topics = re.findall(r'\b(?:skill|job email|firecrawl|in-chat browser|resume)\b', prompt)
                        self.assertEqual(topics, ['skill', 'job email', 'firecrawl', 'in-chat browser', 'resume'])

    def test_editions_ship_the_right_entrypoints_and_valid_checksums(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory)
            outputs = package(out)
            expected = {}
            for tier, starter in [('lite', 'CHAT_STARTER.txt'), ('local', 'LOCAL_STARTER.txt'),
                                  ('advanced', 'editions/ADVANCED_STARTER.txt')]:
                archive = out / f'lockedin-{tier}.zip'
                with zipfile.ZipFile(archive) as bundle:
                    files = set(bundle.namelist())
                    self.assertIn(starter, files)
                    self.assertIn(starter, bundle.read('START HERE.txt').decode())
                    self.assertEqual(bundle.read(NATIVE_SKILL), (ROOT / NATIVE_SKILL).read_bytes())
                    source_starter = 'editions/LOCAL_STARTER.txt' if tier == 'local' else starter
                    self.assertEqual(bundle.read(starter), (ROOT/source_starter).read_bytes())
                    for instruction in (b'internationalStudentMode', b'US jobs', b'CPT, OPT, STEM OPT',
                                        b'workAuthorizationToday', b'sponsorshipNeed'):
                        self.assertIn(instruction, bundle.read(starter))
                    for instruction in (b'STUDENTEDU', b'10,000', b'https://docs.firecrawl.dev/mcp-server',
                                        b'public employer posting', b'firecrawlSetup'):
                        self.assertIn(instruction, bundle.read(starter))
                    self.assertEqual(bundle.read('assets/setup.html'), (ROOT/'assets/setup.html').read_bytes())
                    self.assertNotIn(b'releases/latest/download', bundle.read('README.md'))
                    self.assertIn('OPTIONAL_OBSIDIAN.md', files)
                    self.assertEqual(bundle.read('docs/index.html'), (out/'lockedin-usage-planner.html').read_bytes())
                    self.assertEqual('scripts/jobkit.py' in files, tier == 'advanced')
                    self.assertIsNone(bundle.testzip())
                    if tier == 'advanced':
                        manifest = json.loads(bundle.read('.codex-plugin/plugin.json'))
                        self.assertEqual(manifest['interface']['displayName'], '#LOCKEDIN Job Kit')
                    for name in files:
                        if name.endswith('.md'):
                            body = bundle.read(name).decode()
                            for target in re.findall(r'\]\((?![a-z]+:|#)([^)\s]+)\)', body):
                                relative = target.split('#')[0]
                                if not relative:
                                    continue
                                path = posixpath.normpath(str(PurePosixPath(name).parent / relative))
                                self.assertIn(path, files, f'{tier}: {name} links to {target}')
            for path in outputs:
                expected[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
            manifest = dict(line.split('  ')[::-1] for line in (out/'SHA256SUMS.txt').read_text().splitlines())
            self.assertEqual(expected, manifest)
            self.assertEqual(expected['lockedin-advanced.zip'], expected['job-search-kit.plugin'])
            self.assertEqual(expected['lockedin-advanced.zip'], expected['job-search-kit.zip'])
            self.assertLess((out/'lockedin-lite.zip').stat().st_size,(out/'lockedin-advanced.zip').stat().st_size)
