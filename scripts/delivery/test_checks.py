import unittest
from pathlib import Path
from preflight import violations
from inventory import component, digest
from bundle import verify
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import json


class Checks(unittest.TestCase):
    def test_secrets(self):
        for text in [b'POSTGRES_PASSWORD=' + b'fake-value', b'-----BEGIN ' + b'PRIVATE KEY-----',
                     b'api_key: "fake-value"', b'ghp_' + b'x' * 36]:
            self.assertTrue(list(violations(Path('settings'), text)))
        self.assertTrue(list(violations(Path('.env'), b'')))
        self.assertFalse(list(violations(Path('.env.example'), b'POSTGRES_PASSWORD=')))

    def test_tamper(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / 'bad.zip'
            with ZipFile(path, 'w') as package:
                package.writestr('manifest.json', json.dumps({'purpose': 'verification',
                    'files': {'sample': digest(b'expected')}}))
                package.writestr('sample', b'changed')
            for checksum in (digest(path.read_bytes()), digest(b'original')):
                with self.assertRaises(ValueError):
                    verify(path, checksum)

    def test_dependency_version(self):
        for version in ['0.1-SNAPSHOT', '[1,2)', '^3']:
            with self.assertRaises(ValueError):
                component('pkg:npm/demo', 'demo', version, None, 'SHA-512', '')


if __name__ == '__main__':
    unittest.main()
