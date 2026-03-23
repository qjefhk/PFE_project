#!/usr/bin/env python
"""
Script pour mettre à jour les type_bac_cible des universités existantes.
Exécuter: python update_universities_bac.py
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend_pfe.settings')
django.setup()

from api.models import Universite

# Données des bacs cibles par université
BAC_DATA = {
    # Universités publiques générales - Tous les bacs
    "Université Mohammed V": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)",
    "Université Hassan II": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)",
    "Université Cadi Ayyad": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)",
    "Université Ibn Tofail": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)",
    "Université Sidi Mohamed Ben Abdellah": "Tous les bacs (Sciences Math, Sciences Physiques, SVT, Sciences Éco, Lettres, Sciences Humaines)",
    
    # ENSA - Sciences Math priorité
    "ENSA Tanger": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)",
    "ENSA Berrachid": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)",
    "ENSA Safi": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)",
    "ENSA Marrakech": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)",
    "ENSA Agadir": "Sciences Math (priorité), Sciences Physiques - Très sélectif (concours)",
    
    # ENCG - Sciences Éco priorité
    "ENCG Casablanca": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Tanger": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Fès": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Marrakech": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Agadir": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Oujda": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Settat": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Kénitra": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG El Jadida": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Beni Mellal": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Meknès": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    "ENCG Dakhla": "Sciences Économiques (priorité), Sciences Math, Sciences Physiques",
    
    # INSEA - Sciences Math très fortement
    "INSEA": "Sciences Math (très fortement), Sciences Physiques - Niveau très élevé en maths",
    
    # IFMIA - Bac technique
    "IFMIA": "Sciences Physiques, Sciences Math, Bac Technique (très important)",
    
    # Al Akhawayn - Système américain
    "Université Al Akhawayn": "Tous les bacs (système américain) - Bon niveau en anglais requis",
    
    # Universités étrangères
    "Université de Tunis": "Tous les bacs (selon programme)",
    "Université de Bordeaux": "Tous les bacs (selon programme)",
    "Université de Montréal": "Tous les bacs (selon programme)",
    "Université de Lausanne": "Tous les bacs (selon programme)",
    "Université de Genève": "Tous les bacs (selon programme)",
    "Université de Zurich": "Tous les bacs (selon programme)",
    "Université de Berne": "Tous les bacs (selon programme)",
    "Université de Bâle": "Tous les bacs (selon programme)",
    "Université de Fribourg": "Tous les bacs (selon programme)",
    "Université de Neuchâtel": "Tous les bacs (selon programme)",
    "Université de Lucerne": "Tous les bacs (selon programme)",
    "Université de Lugano": "Tous les bacs (selon programme)",
}


def run():
    updated = 0
    not_found = []
    
    for uni_name, bac_type in BAC_DATA.items():
        try:
            uni = Universite.objects.get(nom=uni_name)
            uni.type_bac_cible = bac_type
            uni.save()
            print(f"  ✓ Mis à jour: {uni_name}")
            updated += 1
        except Universite.DoesNotExist:
            print(f"  ✗ Non trouvée: {uni_name}")
            not_found.append(uni_name)
    
    print(f"\nTerminé: {updated} universités mises à jour")
    if not_found:
        print(f"Non trouvées: {len(not_found)}")
        for name in not_found:
            print(f"  - {name}")


if __name__ == '__main__':
    run()
