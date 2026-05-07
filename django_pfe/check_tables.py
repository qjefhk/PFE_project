import sqlite3
import os

db_path = 'db.sqlite3'
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("\n" + "="*60)
print("VERIFICATION DES TABLES")
print("="*60 + "\n")

# Récupérer toutes les tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")
tables = cursor.fetchall()

print("✓ TABLES EXISTANTES:\n")
for table in tables:
    table_name = table[0]
    if not table_name.startswith('sqlite'):
        print(f"  • {table_name}")

# Vérifier les tables critiques
print("\n\n" + "="*60)
print("SCHEMA DES TABLES CRITIQUES")
print("="*60 + "\n")

critical_tables = [
    ('api_utilisateur', 'Utilisateurs'),
    ('api_offre', 'Offres d\'emploi'),
    ('postule', 'Candidatures'),
    ('consulte', 'Consultations'),
    ('api_universite', 'Universités'),
]

for table_name, description in critical_tables:
    cursor.execute(f"PRAGMA table_info({table_name});")
    columns = cursor.fetchall()
    
    if columns:
        print(f"\n📋 {description} ({table_name}):")
        print("-" * 50)
        for col in columns:
            col_id, name, col_type, notnull, default, pk = col
            nullable = "NOT NULL" if notnull else "NULL"
            pk_marker = "[🔑 PK]" if pk else "       "
            print(f"  {pk_marker}  {name:<25} {col_type:<15} {nullable}")
    else:
        cursor.execute(f"SELECT name FROM sqlite_master WHERE type='table' AND name='{table_name}';")
        if cursor.fetchone():
            print(f"\n⚠️  {description} ({table_name}): TABLE EXISTS but no columns")
        else:
            print(f"\n❌ {description} ({table_name}): TABLE NOT FOUND")

# Vérifier les relations (foreign keys)
print("\n\n" + "="*60)
print("RELATIONS (FOREIGN KEYS)")
print("="*60 + "\n")

for table_name, description in critical_tables:
    cursor.execute(f"PRAGMA foreign_key_list({table_name});")
    fks = cursor.fetchall()
    if fks:
        print(f"\n{description} ({table_name}):")
        for fk in fks:
            id, seq, ref_table, from_col, to_col, on_delete, on_update, match = fk
            print(f"  → {from_col} → {ref_table}.{to_col} (ON DELETE: {on_delete})")

# Statistiques
print("\n\n" + "="*60)
print("STATISTIQUES")
print("="*60 + "\n")

for table_name, description in critical_tables:
    cursor.execute(f"SELECT COUNT(*) FROM {table_name};")
    count = cursor.fetchone()[0]
    print(f"  {description:<25} : {count:>5} lignes")

conn.close()

print("\n" + "="*60 + "\n")
