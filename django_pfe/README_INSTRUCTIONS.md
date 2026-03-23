# AcademiaConnect - Back-end & Database

Ce dossier contient la partie back-end (Django) et la configuration de la base de donnees (SQLite) pour le projet AcademiaConnect.

## Contenu du dossier
- **/backend_pfe**: Projet Django principal.
- **/api**: Application Django gerant l'API REST.
- **database_schema.md**: Documentation de l'architecture de la base de donnees.

## Installation et Configuration

### 1. Base de donnees SQLite
Aucune installation externe n'est requise. Django cree automatiquement le fichier `db.sqlite3` dans le dossier du projet.

### 2. Back-end Django
1. Installez les dependances :
   ```bash
   pip install django djangorestframework django-cors-headers
   ```
2. Appliquez les migrations Django :
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```
3. Lancez le serveur :
   ```bash
   python manage.py runserver
   ```

L'API sera accessible sur `http://127.0.0.1:8000/api/`.
