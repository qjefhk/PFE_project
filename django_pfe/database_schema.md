# Architecture de la Base de Données - AcademiaConnect

## 1. Utilisateurs et Rôles
Système d'authentification centralisé avec distinction des rôles (un seul
modèle `Utilisateur` avec un champ `type`).

### Table: `Utilisateur` (`api_utilisateur`)
- `id` (PK)
- `email` (Unique)
- `password`
- `type` (Enum: 'etudiant', 'chercheur', 'recruteur', 'admin')
- `nom` (via first_name)
- `prenom` (via last_name)
- `date_inscription`
- `telephone`
- `user_city`
- `localisation` (Ville/Localisation)
- `bio` (Text)
- `cv_pdf` (File, optionnel)
- **Champs Étudiant**:
  - `type_bac`  (String)
  - `filiere` (String)
  - `niveau` (String: 'Licence', 'Master', 'Doctorat')
  - `specialite` (String)
  - `competences_techniques` (Text)
  - `note_regionale` (Decimal)
  - `note_nationale` (Decimal)
- **Champs Chercheur**:
  - `laboratoire` (String)
- **Champs Recruteur**:
  - `nom_entreprise` (String)
  - `secteur` (String)

## 2. Profils utilisateurs (fusionnés)

La conception a été simplifiée : il n'y a plus de tables 1:1 distinctes pour
`Etudiant`, `Chercheur` ou `Recruteur`. Tous les utilisateurs sont stockés
dans la table `Utilisateur` avec un champ `type` qui prend les valeurs :
`etudiant`, `chercheur`, `recruteur`, `admin`.

Les informations spécifiques au profil (téléphone, localisation, bio, CV)
sont directement stockées dans la même table `Utilisateur`.

**Champs spécifiques par type :**
- **Étudiant**: `type_bac`,`filiere`, `niveau`, `specialite`, `competences_techniques`, `note_regionale`, `note_nationale`
- **Chercheur**: `cv_pdf`, `laboratoire`
- **Recruteur**: `nom_entreprise`, `secteur`
- **Admin**: Aucun champ spécifique (géré via modèle `Admin` séparé)

**Notes:**
- Le champ `localisation` est utilisé pour stocker la ville de l'utilisateur
- Tous les utilisateurs ont accès aux champs de base: `telephone`, `localisation`, `bio`, `cv_pdf`
- Les champs spécifiques sont optionnels et ne s'appliquent qu'au type correspondant

## 3. Universités

### Table: `Universite` (`api_universite`)
- `id` (PK)
- `nom`
- `ville`
- `description` (Text)
- `site_web` (URL)
- `seuil` (Float)
- `date_concours` (Date)
- `date_debut_inscription` (Date)
- `date_fin_inscription` (Date)
- `filieres` (Text)
- `type_bac_cible` (String)
- `statut` (String: 'Ouvert', 'Fermé')

## 4. Offres et Candidatures

### Table: `Offre` (`api_offre`)
- `id` (PK)
- `recruteur_id` (FK -> Utilisateur.id)
- `titre`
- `type` (Enum: 'Doctorat', 'Post-Doc', 'CDI', 'CDD')
- `localisation`
- `salaire` (String court)
- `competences` (Text)
- `description` (Text)
- `statut` (String: 'Ouvert', 'Fermé')
- `date_publication`

### Table: `Candidature` (`api_candidature`)
- `id` (PK)
- `offre_id` (FK -> Offre.id)
- `chercheur_id` (FK -> Utilisateur.id)
- `date_candidature`
- `statut` (String: 'En attente', 'Entretien', 'Refusé', 'Accepté')
- `message` (Text)

Avec la contrainte d’unicité :
- (`offre_id`, `chercheur_id`) pour éviter les doublons de candidatures
