# PostgreSQL Migration Guide

## Prerequisites
1. Install PostgreSQL on your system
2. Install the psycopg2 adapter:
   ```bash
   pip install psycopg2-binary
   ```

## Step 1: Backup SQLite Data
```bash
cd c:\Users\SALMA\Desktop\pfee\django_pfe
python manage.py dumpdata > backup.json
```

## Step 2: Create PostgreSQL Database
```sql
CREATE DATABASE pfee_db;
CREATE USER pfee_user WITH PASSWORD 'your_secure_password';
ALTER ROLE pfee_user SET client_encoding TO 'utf8';
ALTER ROLE pfee_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE pfee_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE pfee_db TO pfee_user;
```

## Step 3: Update Django Settings
In `backend_pfe/settings.py`:
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'pfee_db',
        'USER': 'pfee_user',
        'PASSWORD': 'your_secure_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

## Step 4: Run Migrations
```bash
python manage.py migrate
```

## Step 5: Load Data
```bash
python manage.py loaddata backup.json
```

## Best Practices
- Use environment variables for database credentials
- Create a `.env` file (add to .gitignore)
- Use `dj-database-url` for flexible database configuration
