
import os
import django
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_pfe.settings')

django.setup()

from django.contrib.auth import get_user_model
from api.models import Admin

User = get_user_model()

# Configuration de l'admin
ADMIN_EMAIL = 'admin@academiaconnect.com'
ADMIN_PASSWORD = 'admin123'
ADMIN_FIRST_NAME = 'Admin'
ADMIN_LAST_NAME = 'System'

# Vérifier si l'utilisateur admin existe déjà
if not User.objects.filter(email=ADMIN_EMAIL).exists():
    # Créer l'utilisateur avec type='admin'
    user = User.objects.create_superuser(
        username='admin',
        email=ADMIN_EMAIL,
        password=ADMIN_PASSWORD,
        first_name=ADMIN_FIRST_NAME,
        last_name=ADMIN_LAST_NAME,
        type='admin',
        is_staff=True,
        is_superuser=True
    )
    
    # Créer le profil Admin associé
    Admin.objects.create(
        user=user,
        scope='application',
        telephone=''
    )
    
    print(f"✅ Admin créé avec succès!")
    print(f"   Email: {ADMIN_EMAIL}")
    print(f"   Mot de passe: {ADMIN_PASSWORD}")
    print(f"   Type: {user.type}")
else:
    user = User.objects.get(email=ADMIN_EMAIL)
    # S'assurer que le profil Admin existe
    if not hasattr(user, 'admin_profile'):
        Admin.objects.create(
            user=user,
            scope='application',
            telephone=''
        )
        print(f"✅ Profil Admin créé pour l'utilisateur existant: {ADMIN_EMAIL}")
    else:
        print(f"ℹ️  L'admin existe déjà: {ADMIN_EMAIL}")
    
    # S'assurer que l'utilisateur est bien admin
    if user.type != 'admin':
        user.type = 'admin'
        user.save()
        print(f"✅ Type utilisateur mis à jour: 'admin'")
    
    # S'assurer que is_staff et is_superuser sont True
    if not user.is_staff or not user.is_superuser:
        user.is_staff = True
        user.is_superuser = True
        user.save()
        print(f"✅ Permissions admin mises à jour")

