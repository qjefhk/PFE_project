import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_pfe.settings')

import django
django.setup()

from django.db import connections

print('Connecting to database...')
with connections['default'].cursor() as c:
    print('Dropping public schema...')
    c.execute('DROP SCHEMA public CASCADE;')
    print('Creating public schema...')
    c.execute('CREATE SCHEMA public;')
    c.execute("GRANT ALL ON SCHEMA public TO postgres;")

print('Schema reset completed.')
