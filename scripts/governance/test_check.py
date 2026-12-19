import subprocess
import unittest
from unittest.mock import patch
from check import allowed, catalog, changes


class Governance(unittest.TestCase):
    def test_scope(self):
        names = catalog()
        self.assertTrue(allowed('skills/craft-code-review/SKILL.md', names))
        for path in ['backend/src/main/java/io/craft/audit/Add.java', 'frontend/src/main.ts',
                     'backend/src/main/resources/db/migration/V1.sql', 'docs/99-management/evidence/x.md',
                     'skills/not-planned/SKILL.md', 'scripts/governance/../backend.sh',
                     'backend/.env', 'docs/08-detailed-design/baseline.csv']:
            with self.subTest(path=path):
                self.assertFalse(allowed(path, names))

    @patch('check.git')
    def test_diff_layers(self, git):
        git.side_effect = [b'', b'old\0new\0', b'staged\0', b'edited\0', b'new file\0']
        self.assertEqual(changes('abcdef0'), {'old', 'new', 'staged', 'edited', 'new file'})
        with self.assertRaises(ValueError):
            changes('HEAD')
        git.side_effect = subprocess.CalledProcessError(1, 'git')
        with self.assertRaises(subprocess.CalledProcessError):
            changes('abcdef0')


if __name__ == '__main__':
    unittest.main()
