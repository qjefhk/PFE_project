import os
import sys
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_pfe.settings')

import django
django.setup()

from django.test import Client

c = Client()

payload = {
    'email': 'testuser@example.com',
    'password': 'Testpass123',
    'first_name': 'Test',
    'last_name': 'User',
    'type': 'chercheur'
}

resp = c.post('/api/register/', data=json.dumps(payload), content_type='application/json')
print('status_code=', resp.status_code)
try:
    print('content=', resp.json())
except Exception:
    print('content=', resp.content)
