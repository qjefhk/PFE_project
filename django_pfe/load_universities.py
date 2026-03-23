#!/usr/bin/env python
"""
Script pour charger les 37 universités dans la base de données.
Exécuter: python manage.py shell < load_universities.py
Ou: python load_universities.py (depuis django_pfe avec DJANGO_SETTINGS_MODULE)
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_pfe.settings')
django.setup()

from api.models import Universite

MOCK_DATA = [
    # 1. Universités publiques générales - Tous les bacs acceptés
    {"id": 1, "name": "Université Mohammed V", "country": "Maroc", "city": "Rabat", "logo": "🎓", "rating": 4.5, "students": 85000, "programs": 120, "description": "Première université au Maroc, excellence académique et recherche scientifique", "founded": 1957, "website": "www.um5.ac.ma", "type_bac_cible": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)"},
    {"id": 2, "name": "Université Hassan II", "country": "Maroc", "city": "Casablanca", "logo": "🏛️", "rating": 4.3, "students": 95000, "programs": 98, "description": "Grande université publique offrant des formations diversifiées", "founded": 1975, "website": "www.uh2c.ma", "type_bac_cible": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)"},
    {"id": 4, "name": "Université Cadi Ayyad", "country": "Maroc", "city": "Marrakech", "logo": "🎯", "rating": 4.2, "students": 72000, "programs": 87, "description": "Pôle universitaire majeur du sud marocain", "founded": 1978, "website": "www.uca.ma", "type_bac_cible": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)"},
    {"id": 6, "name": "Université Ibn Tofail", "country": "Maroc", "city": "Kénitra", "logo": "📚", "rating": 4.1, "students": 68000, "programs": 75, "description": "Formation de qualité et recherche scientifique avancée", "founded": 1989, "website": "www.uit.ac.ma", "type_bac_cible": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)"},
    {"id": 7, "name": "Université Sidi Mohamed Ben Abdellah", "country": "Maroc", "city": "Fès", "logo": "🎓", "rating": 4.4, "students": 60000, "programs": 80, "description": "Université publique avec un fort accent sur la recherche", "founded": 1975, "website": "www.usmba.ac.ma", "type_bac_cible": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)"},
    
    # 2. ENSA (écoles d'ingénieurs) - Sciences Math (priorité), Sciences Physiques
    {"id": 8, "name": "ENSA Tanger", "country": "Maroc", "city": "Tanger", "logo": "🎓", "rating": 4.0, "students": 1200, "programs": 10, "description": "Formation d'ingénieurs d'état - Tanger", "founded": 1998, "website": "ensa.uae.ac.ma", "type_bac_cible": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)"},
    {"id": 9, "name": "ENSA Berrachid", "country": "Maroc", "city": "Berrachid", "logo": "🎓", "rating": 4.0, "students": 1200, "programs": 10, "description": "Formation d'ingénieurs d'état - Berrachid", "founded": 1998, "website": "ensa.uae.ac.ma", "type_bac_cible": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)"},
    {"id": 10, "name": "ENSA Safi", "country": "Maroc", "city": "Safi", "logo": "🎓", "rating": 4.0, "students": 1200, "programs": 10, "description": "Formation d'ingénieurs d'état - Safi", "founded": 1998, "website": "ensa.uae.ac.ma", "type_bac_cible": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)"},
    {"id": 11, "name": "ENSA Marrakech", "country": "Maroc", "city": "Marrakech", "logo": "🎓", "rating": 4.0, "students": 1200, "programs": 10, "description": "Formation d'ingénieurs d'état - Marrakech", "founded": 1998, "website": "ensa.uae.ac.ma", "type_bac_cible": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)"},
    {"id": 12, "name": "ENSA Agadir", "country": "Maroc", "city": "Agadir", "logo": "🎓", "rating": 4.0, "students": 1200, "programs": 10, "description": "Formation d'ingénieurs d'état - Agadir", "founded": 1998, "website": "ensa.uae.ac.ma", "type_bac_cible": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)"},
    
    # 3. ENCG (écoles de commerce) - Sciences Éco (priorité), Sciences Math, Sciences Physiques
    {"id": 25, "name": "ENCG Casablanca", "country": "Maroc", "city": "Casablanca", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Casablanca", "founded": 1996, "website": "encgcasa.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 26, "name": "ENCG Tanger", "country": "Maroc", "city": "Tanger", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Tanger", "founded": 1996, "website": "encgt.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 27, "name": "ENCG Fès", "country": "Maroc", "city": "Fès", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Fès", "founded": 1996, "website": "www.encg.usmba.ac.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 28, "name": "ENCG Marrakech", "country": "Maroc", "city": "Marrakech", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Marrakech", "founded": 1996, "website": "www.uca.ma/encg", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 29, "name": "ENCG Agadir", "country": "Maroc", "city": "Agadir", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Agadir", "founded": 1996, "website": "encga.uiz.ac.ma/", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 30, "name": "ENCG Oujda", "country": "Maroc", "city": "Oujda", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Oujda", "founded": 1996, "website": "encgo.ump.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 31, "name": "ENCG Settat", "country": "Maroc", "city": "Settat", "logo": "🎓", "rating": 4.7, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Settat", "founded": 1996, "website": "encgs.ac.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 32, "name": "ENCG Kénitra", "country": "Maroc", "city": "Kénitra", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Kénitra", "founded": 1996, "website": "encg.uit.ac.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 33, "name": "ENCG El Jadida", "country": "Maroc", "city": "El Jadida", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - El Jadida", "founded": 1996, "website": "", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 34, "name": "ENCG Beni Mellal", "country": "Maroc", "city": "Beni Mellal", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Beni Mellal", "founded": 1996, "website": "encgbm.usms.ac.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 35, "name": "ENCG Meknès", "country": "Maroc", "city": "Meknès", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Meknès", "founded": 1996, "website": "www.encg.umi.ac.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    {"id": 36, "name": "ENCG Dakhla", "country": "Maroc", "city": "Dakhla", "logo": "🎓", "rating": 4.7, "students": 6000, "programs": 60, "description": "Ecole nationale de commerce et de gestion - Dakhla", "founded": 1996, "website": "encgd.uiz.ac.ma", "type_bac_cible": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques"},
    
    # 4. INSEA - Sciences Math (très fortement), Sciences Physiques
    {"id": 5, "name": "INSEA", "country": "Maroc", "city": "Rabat", "logo": "📊", "rating": 4.7, "students": 800, "programs": 12, "description": "École nationale de statistique et d'analyse économique", "founded": 1961, "website": "www.insea.ac.ma", "type_bac_cible": "Sciences Math (très fortement), Sciences Physiques - Niveau très élevé en maths"},
    
    # 5. IFMIA - Sciences Physiques, Sciences Math, Bac technique
    {"id": 37, "name": "IFMIA", "country": "Maroc", "city": "Casablanca, Kenitra, Tanger", "logo": "🎓", "rating": 4.3, "students": 150, "description": "L'institut de Formation aux Métiers de l'Industrie Automobile", "founded": 2007, "website": "www.ifmia-sa.ma", "type_etablissement": "Public", "type_bac_cible": "Sciences Physiques, Sciences Math, Bac Technique (très important)"},
    
    # 6. Université Al Akhawayn - Tous les bacs (système américain), bon anglais requis
    {"id": 3, "name": "Université Al Akhawayn", "country": "Maroc", "city": "Ifrane", "logo": "🏫", "rating": 4.8, "students": 2500, "programs": 45, "description": "Université privée américaine reconnue internationalement", "founded": 1995, "website": "www.aui.ma", "type_etablissement": "Privé", "type_bac_cible": "Tous les bacs (système américain) - Bon niveau en anglais requis"},
    
    # 7. Universités étrangères - Tous types selon programme
    {"id": 13, "name": "Université de Tunis", "country": "Tunisie", "city": "Tunis", "logo": "🎓", "rating": 4.5, "students": 60000, "programs": 80, "description": "Université publique de Tunis avec un fort accent sur la recherche", "founded": 1975, "website": "www.utunis.ac.ma", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 14, "name": "Université de Bordeaux", "country": "France", "city": "Bordeaux", "logo": "🎓", "rating": 4.6, "students": 55000, "programs": 150, "description": "Université publique de recherche avec une forte tradition académique à Bordeaux", "founded": 1441, "website": "www.u-bordeaux.fr", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 15, "name": "Université de Montréal", "country": "Canada", "city": "Montréal", "logo": "🎓", "rating": 4.7, "students": 65000, "programs": 180, "description": "Université francophone de renommée mondiale avec un large éventail de programmes au Canada", "founded": 1878, "website": "www.umontreal.ca", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 16, "name": "Université de Lausanne", "country": "Suisse", "city": "Lausanne", "logo": "🎓", "rating": 4.6, "students": 15000, "programs": 120, "description": "Université suisse réputée pour ses programmes en sciences sociales et en droit", "founded": 1537, "website": "www.unil.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 17, "name": "Université de Genève", "country": "Suisse", "city": "Genève", "logo": "🎓", "rating": 4.5, "students": 18000, "programs": 140, "description": "Université internationale située au cœur de l'Europe, reconnue pour ses programmes en relations internationales", "founded": 1559, "website": "www.unige.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 18, "name": "Université de Zurich", "country": "Suisse", "city": "Zurich", "logo": "🎓", "rating": 4.6, "students": 25000, "programs": 160, "description": "Université suisse de premier plan, reconnue pour ses programmes en sciences et médecine", "founded": 1833, "website": "www.uzh.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 19, "name": "Université de Berne", "country": "Suisse", "city": "Berne", "logo": "🎓", "rating": 4.5, "students": 16000, "programs": 130, "description": "Université suisse avec une forte tradition en droit et sciences politiques", "founded": 1834, "website": "www.unibe.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 20, "name": "Université de Bâle", "country": "Suisse", "city": "Bâle", "logo": "🎓", "rating": 4.4, "students": 13000, "programs": 110, "description": "Université suisse réputée pour ses programmes en sciences humaines et droit", "founded": 1460, "website": "www.unibas.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 21, "name": "Université de Fribourg", "country": "Suisse", "city": "Fribourg", "logo": "🎓", "rating": 4.4, "students": 12000, "programs": 100, "description": "Université bilingue (français-allemand) avec une forte tradition en sciences humaines", "founded": 1889, "website": "www.unifr.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 22, "name": "Université de Neuchâtel", "country": "Suisse", "city": "Neuchâtel", "logo": "🎓", "rating": 4.3, "students": 8000, "programs": 80, "description": "Université suisse réputée pour ses programmes en sciences humaines et droit", "founded": 1866, "website": "www.unine.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 23, "name": "Université de Lucerne", "country": "Suisse", "city": "Lucerne", "logo": "🎓", "rating": 4.2, "students": 7000, "programs": 70, "description": "Université suisse réputée pour ses programmes en sciences humaines et droit", "founded": 1998, "website": "www.unilu.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
    {"id": 24, "name": "Université de Lugano", "country": "Suisse", "city": "Lugano", "logo": "🎓", "rating": 4.3, "students": 6000, "programs": 60, "description": "Université suisse réputée pour ses programmes en sciences humaines et droit", "founded": 1996, "website": "www.usi.ch", "type_bac_cible": "Tous les bacs (selon programme)"},
]


def format_url(website):
    """Formate l'URL pour le champ site_web."""
    if not website or not website.strip():
        return None
    url = website.strip()
    if not url.startswith(('http://', 'https://')):
        url = 'https://' + url
    return url


def run():
    created = 0
    skipped = 0
    for item in MOCK_DATA:
        if Universite.objects.filter(nom=item['name']).exists():
            print(f"  Deja existant: {item['name']}")
            skipped += 1
            continue
        Universite.objects.create(
            nom=item['name'],
            pays=item['country'],
            ville=item['city'],
            type_etablissement=item.get('type_etablissement', 'Public'),
            description=item.get('description', ''),
            site_web=format_url(item.get('website', '')),
            seuil=round((item.get('rating', 4) / 5) * 20, 1) if item.get('rating') else None,
            statut='Ouvert',
            type_bac_cible=item.get('type_bac_cible', ''),
        )
        print(f"  + Ajoute: {item['name']}")
        created += 1
    print(f"\nTermine: {created} universites ajoutees, {skipped} deja existantes.")


if __name__ == '__main__':
    run()
