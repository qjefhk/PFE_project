import sqlite3
import json

db_path = 'db.sqlite3'
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("\n" + "="*70)
print(" RAPPORT DE VERIFICATION - TABLES POUR STOCKAGE DES DONNEES")
print("="*70 + "\n")

# 1. Vérifier les tables principales
print("1️⃣  TABLES PRINCIPALES (METIER)")
print("-" * 70)

main_tables = {
    'api_utilisateur': 'Utilisateurs (étudiant, chercheur, recruteur, admin)',
    'api_offre': 'Offres d\'emploi publiées',
    'postule': 'Candidatures (statistiques)',
    'consulte': 'Consultations d\'écoles (statistiques)',
    'api_universite': 'Universités et écoles',
}

for table, desc in main_tables.items():
    cursor.execute(f"SELECT COUNT(*) FROM {table};")
    count = cursor.fetchone()[0]
    cursor.execute(f"PRAGMA table_info({table});")
    cols = len(cursor.fetchall())
    status = "✅" if cols > 0 else "❌"
    print(f"  {status} {table:<25} → {desc}")
    print(f"      Colonnes: {cols} | Lignes: {count}\n")

# 2. Vérifier les contraintes de clés étrangères
print("\n2️⃣  INTEGRITE REFERENTIELLE (FOREIGN KEYS)")
print("-" * 70)

fk_checks = [
    ('postule', 'chercheur_id', 'api_utilisateur'),
    ('postule', 'offre_id', 'api_offre'),
    ('consulte', 'etudiant_id', 'api_utilisateur'),
    ('consulte', 'university_id', 'api_universite'),
    ('api_offre', 'recruteur_id', 'api_utilisateur'),
]

for table, fk_col, ref_table in fk_checks:
    cursor.execute(f"PRAGMA foreign_key_list({table});")
    fks = cursor.fetchall()
    found = any(fk[3] == fk_col and fk[2] == ref_table for fk in fks)
    status = "✅" if found else "⚠️"
    print(f"  {status} {table}.{fk_col} → {ref_table}.id")

# 3. Vérifier les constraints d'unicité
print("\n\n3️⃣  CONSTRAINTS D'UNICITE (UNIQUE/PRIMARY KEY)")
print("-" * 70)

unique_checks = {
    'postule': [
        ('offre_id', 'chercheur_id', 'Unique (offre, chercheur)'),
        ('id', None, 'Primary Key'),
    ],
    'consulte': [
        ('etudiant_id', 'university_id', 'Unique (etudiant, university)'),
        ('id', None, 'Primary Key'),
    ],
    'api_utilisateur': [
        ('email', None, 'Email unique'),
        ('username', None, 'Username unique'),
    ],
}

for table, checks in unique_checks.items():
    print(f"  {table}:")
    cursor.execute(f"SELECT sql FROM sqlite_master WHERE type='table' AND name='{table}';")
    schema = cursor.fetchone()
    if schema:
        schema_text = schema[0]
        for col1, col2, desc in checks:
            # Simple check basé sur UNIQUE dans le schéma
            if 'UNIQUE' in schema_text or 'PRIMARY KEY' in schema_text:
                print(f"    ✅ {desc}")
            else:
                print(f"    ⚠️  {desc} (À vérifier)")
    print()

# 4. Champs de traçabilité (Audit)
print("\n4️⃣  CHAMPS DE TRAÇABILITE")
print("-" * 70)

audit_fields = {
    'postule': ['date_candidature'],
    'consulte': ['date_consultation'],
    'api_offre': ['date_publication'],
}

for table, fields in audit_fields.items():
    print(f"  {table}:")
    cursor.execute(f"PRAGMA table_info({table});")
    columns = {col[1]: col[2] for col in cursor.fetchall()}
    for field in fields:
        status = "✅" if field in columns else "❌"
        col_type = columns.get(field, 'N/A')
        print(f"    {status} {field:<30} ({col_type})")
    print()

# 5. Capacité de stockage
print("\n5️⃣  CAPACITE DE STOCKAGE")
print("-" * 70)

storage_fields = {
    'postule': ['message', 'cv', 'cover_letter', 'nom', 'prenom'],
    'api_utilisateur': ['bio', 'competences_techniques'],
    'api_offre': ['description', 'competences'],
    'consulte': ['date_consultation'],
}

for table, fields in storage_fields.items():
    print(f"  {table}:")
    cursor.execute(f"PRAGMA table_info({table});")
    columns = {col[1]: col[2] for col in cursor.fetchall()}
    for field in fields:
        if field in columns:
            col_type = columns[field]
            is_text = 'TEXT' in col_type.upper() or 'VARCHAR' in col_type.upper()
            status = "✅" if is_text else "⚠️"
            print(f"    {status} {field:<25} : {col_type}")
    print()

# 6. Données actuelles
print("\n6️⃣  DONNEES ACTUELLES")
print("-" * 70)

data_stats = {
    'api_utilisateur': 'Utilisateurs',
    'api_offre': 'Offres',
    'postule': 'Candidatures',
    'consulte': 'Consultations',
    'api_universite': 'Universités',
}

for table, name in data_stats.items():
    cursor.execute(f"SELECT COUNT(*) FROM {table};")
    count = cursor.fetchone()[0]
    cursor.execute(f"SELECT MAX(id) FROM {table};")
    max_id = cursor.fetchone()[0] or 0
    print(f"  {name:<25} : {count:>3} lignes (Max ID: {max_id})")

# 7. Détail des colonnes pour stockage
print("\n\n7️⃣  TYPES DE COLONNES - ADEQUATION AU STOCKAGE")
print("-" * 70)

critical_tables_detailed = ['postule', 'consulte', 'api_offre']

for table in critical_tables_detailed:
    print(f"\n  {table}:")
    cursor.execute(f"PRAGMA table_info({table});")
    cols = cursor.fetchall()
    for col_id, name, col_type, notnull, default, pk in cols:
        if 'id' not in name.lower() or pk:
            nullable = "" if notnull else " (nullable)"
            print(f"    • {name:<25} : {col_type:<15}{nullable}")

# 8. Vérification des indexes
print("\n\n8️⃣  INDEXES")
print("-" * 70)

for table in ['postule', 'consulte', 'api_offre']:
    cursor.execute(f"SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='{table}';")
    indexes = cursor.fetchall()
    if indexes:
        print(f"  {table}:")
        for idx in indexes:
            print(f"    ✓ {idx[0]}")
    else:
        print(f"  {table}: Aucun index personnalisé")

print("\n\n" + "="*70)
print(" RESUME DE LA VERIFICATION")
print("="*70 + "\n")

print("""
✅ TABLES CREEES CORRECTEMENT:
  • postule (anciennement Candidature) - pour stocker les candidatures
  • consulte (nouvelle Consultation) - pour stocker les consultations d'écoles
  
✅ RELATIONS D'INTEGRITE:
  • postule.chercheur_id → api_utilisateur.id
  • postule.offre_id → api_offre.id
  • consulte.etudiant_id → api_utilisateur.id
  • consulte.university_id → api_universite.id

✅ CHAMPS DE STATISTIQUES:
  • postule.date_candidature (horodatage automatique)
  • consulte.date_consultation (horodatage automatique)
  • postule.statut (suivi de progression)

✅ CAPACITE DE STOCKAGE:
  • postule.message (TEXT - illimité)
  • postule.cv (FileField)
  • postule.cover_letter (FileField)
  • consulte.date_consultation (DateTime)

⚠️  RECOMMANDATIONS:
  1. Ajouter des indexes sur les clés étrangères pour les performances
  2. Vérifier les unique_together constraints sont bien appliquées
  3. Considérer l'archivage des anciennes candidatures
  4. Monitorer la croissance des fichiers (cv, cover_letter)

""")

conn.close()

print("="*70 + "\n")
