#!/usr/bin/env python3
"""
Script de test pour déboguer le problème d'authentification admin.
Teste le cycle : login -> permissions OK -> logout -> login -> permissions perdues
"""

import os
import sys
import django
from pathlib import Path

# Configuration Django
BASE_DIR = Path(__file__).resolve().parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_pfe.settings')
django.setup()

from django.test import TestCase, Client, override_settings
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status

User = get_user_model()

@override_settings(ALLOWED_HOSTS=['testserver'])
def test_admin_permissions():
    """Test complet du cycle d'authentification admin"""
    client = APIClient()

    print("=== TEST ADMIN PERMISSIONS ===\n")

    # 1. Créer un utilisateur admin
    print("1. Création d'un utilisateur admin...")
    admin_user, created = User.objects.get_or_create(
        email='admin@test.com',
        defaults={
            'username': 'admin@test.com',
            'first_name': 'Admin',
            'last_name': 'Test',
            'type': 'admin',
            'is_staff': True,
            'is_superuser': True
        }
    )
    if created:
        admin_user.set_password('admin123')
        admin_user.save()
        print("   ✓ Admin créé")
    else:
        print("   ✓ Admin existait déjà")

    # 2. Premier login
    print("\n2. Premier login...")
    response = client.post('/api/v1/token/', {
        'email': 'admin@test.com',
        'password': 'admin123'
    }, format='json')
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.data
        access_token = data.get('access')
        refresh_token = data.get('refresh')
        print(f"   ✓ Token obtenu: {access_token[:20]}...")
    else:
        print(f"   ✗ Erreur login: {response.data}")
        return

    # 3. Tester les permissions avec le premier token
    print("\n3. Test permissions avec premier token...")
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')

    # Test /api/admin-status/
    response = client.get('/api/v1/admin-status/')
    print(f"   admin-status: {response.status_code} - {response.data}")

    # Test /api/me/
    response = client.get('/api/v1/me/')
    print(f"   me: {response.status_code}")
    if response.status_code == 200:
        user_data = response.data
        print(f"   User type: {user_data.get('type')}, is_staff: {user_data.get('is_staff', 'N/A')}")

    # 4. Simuler logout (supprimer token côté client)
    print("\n4. Simulation logout...")
    client.credentials()  # Supprime les credentials
    print("   ✓ Token supprimé côté client")

    # 5. Deuxième login
    print("\n5. Deuxième login...")
    response = client.post('/api/v1/token/', {
        'email': 'admin@test.com',
        'password': 'admin123'
    }, format='json')
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.data
        new_access_token = data.get('access')
        new_refresh_token = data.get('refresh')
        print(f"   ✓ Nouveau token: {new_access_token[:20]}...")
    else:
        print(f"   ✗ Erreur login: {response.data}")
        return

    # 6. Tester les permissions avec le deuxième token
    print("\n6. Test permissions avec deuxième token...")
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {new_access_token}')

    # Test /api/admin-status/
    response = client.get('/api/v1/admin-status/')
    print(f"   admin-status: {response.status_code} - {response.data}")

    # Test /api/me/
    response = client.get('/api/v1/me/')
    print(f"   me: {response.status_code}")
    if response.status_code == 200:
        user_data = response.data
        print(f"   User type: {user_data.get('type')}, is_staff: {user_data.get('is_staff', 'N/A')}")

    print("\n=== TEST TERMINÉ ===")

if __name__ == '__main__':
    test_admin_permissions()