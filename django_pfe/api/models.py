from django.db import models
from django.contrib.auth.models import AbstractUser

class Utilisateur(AbstractUser):
    TYPE_CHOICES = (
        ('etudiant', 'Étudiant'),
        ('chercheur', 'Chercheur'),
        ('recruteur', 'Recruteur'),
        ('admin', 'Administrateur'),
    )
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='etudiant')
    email = models.EmailField(unique=True)
    telephone = models.CharField(max_length=20, blank=True)
    bio = models.TextField(blank=True)
    cv_pdf = models.FileField(upload_to='cvs/', null=True, blank=True)
    
    # Champs spécifiques pour les étudiants
    type_bac = models.CharField(max_length=100, blank=True)
    user_city = models.CharField(max_length=100, blank=True)
    filiere = models.CharField(max_length=200, blank=True)
    niveau = models.CharField(max_length=50, blank=True, default='Licence')
    specialite = models.CharField(max_length=200, blank=True)
    competences_techniques = models.TextField(blank=True)
    note_regionale = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    note_nationale = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    
    # Champs spécifiques pour les chercheurs
    laboratoire = models.CharField(max_length=200, blank=True)
    
    # Champs spécifiques pour les recruteurs
    nom_entreprise = models.CharField(max_length=200, blank=True)
    secteur = models.CharField(max_length=200, blank=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.type})"


class Universite(models.Model):
    STATUT_CHOICES = (
        ('Ouvert', 'Ouvert'),
        ('Fermé', 'Fermé'),
    )
    TYPE_ETABLISSEMENT_CHOICES = (
        ('Public', 'Public'),
        ('Privé', 'Privé'),
    )
    nom = models.CharField(max_length=200)
    type_etablissement = models.CharField(max_length=20, choices=TYPE_ETABLISSEMENT_CHOICES, default='Public', blank=True)
    pays = models.CharField(max_length=100, default='Maroc', blank=True)
    ville = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    site_web = models.URLField(blank=True, null=True)
    # Champs optionnels pour la gestion admin (écoles/concours)
    seuil = models.FloatField(null=True, blank=True)
    date_concours = models.DateField(null=True, blank=True)
    date_debut_inscription = models.DateField(null=True, blank=True)
    date_fin_inscription = models.DateField(null=True, blank=True)
    filieres = models.TextField(blank=True)
    type_bac_cible = models.CharField(max_length=200, blank=True)
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='Ouvert', blank=True)

    def __str__(self):
        return self.nom


class Filiere(models.Model):
    DEGREE_CHOICES = (
        ('Bachelor', 'Bachelor'),
        ('Master', 'Master'),
        ('Doctorate', 'Doctorate'),
        ('Short', 'Short Program'),
    )
    name = models.CharField(max_length=200)
    degree = models.CharField(max_length=50, choices=DEGREE_CHOICES)
    description = models.TextField(blank=True)
    university = models.ForeignKey(Universite, on_delete=models.CASCADE, related_name='filieres_obj')

    def __str__(self):
        return f"{self.name} ({self.degree})"


class Offre(models.Model):
    TYPE_CHOICES = (
        ('Internship', 'Internship'),
        ('CDI', 'Permanent'),
        ('CDD', 'Fixed-term'),
        ('PhD', 'PhD'),
        ('PostDoc', 'PostDoc'),
    )
    STATUT_CHOICES = (
        ('Ouvert', 'Ouvert'),
        ('Fermé', 'Fermé'),
    )
    recruteur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='offres')
    titre = models.CharField(max_length=200)
    offer_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='Internship')
    localisation = models.CharField(max_length=100)
    salaire = models.CharField(max_length=50, blank=True)
    description = models.TextField()
    competences = models.TextField(blank=True)
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='Ouvert')
    date_publication = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.titre


class Candidature(models.Model):
    STATUT_CHOICES = (
        ('En attente', 'En attente'),
        ('Entretien', 'Entretien'),
        ('Accepté', 'Accepté'),
        ('Refusé', 'Refusé'),
    )
    offre = models.ForeignKey(Offre, on_delete=models.CASCADE, related_name='candidatures')
    chercheur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='candidatures')
    
    # Denormalized fields (Snapshots)
    nom = models.CharField(max_length=100, blank=True)
    prenom = models.CharField(max_length=100, blank=True)
    cv = models.FileField(upload_to='cvs/', null=True, blank=True)
    cover_letter = models.FileField(upload_to='cover_letters/', null=True, blank=True)

    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='En attente')
    message = models.TextField(blank=True)
    date_candidature = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('offre', 'chercheur')
        db_table = 'postule'

    def __str__(self):
        return f"{self.chercheur} -> {self.offre}"


class Consultation(models.Model):
    etudiant = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='consultations')
    university = models.ForeignKey(Universite, on_delete=models.CASCADE, related_name='consultations')
    date_consultation = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('etudiant', 'university', 'date_consultation')
        db_table = 'consulte'

    def __str__(self):
        return f"{self.etudiant.email} consulte {self.university.nom} le {self.date_consultation}"


class Favorite(models.Model):
    user = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='favorites')
    university = models.ForeignKey(Universite, on_delete=models.CASCADE, related_name='favorites')
    date_added = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'university')

    def __str__(self):
        return f"{self.user.email} favorites {self.university.nom}"


class Notification(models.Model):
    user = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='notifications')
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for {self.user.email}: {self.message[:40]}"


class Conseil(models.Model):
    """Conseils publiés par chercheurs ou recruteurs, visibles par tous."""
    auteur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='conseils')
    titre = models.CharField(max_length=200)
    contenu = models.TextField()
    date_publication = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date_publication']

    def __str__(self):
        return self.titre


class Admin(models.Model):
    """Profil d'administrateur stocké séparément du modèle `Utilisateur`.
    Une instance `Admin` référence un `Utilisateur` système (compte Django)
    qui a les drapeaux `is_staff`/`is_superuser`.
    """
    user = models.OneToOneField(Utilisateur, on_delete=models.CASCADE, related_name='admin_profile')
    # 'scope' indique le périmètre de l'administrateur. Par défaut il s'agit
    # d'un administrateur de l'application (valeur 'application').
    scope = models.CharField(max_length=200, blank=True, default='application')
    telephone = models.CharField(max_length=30, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Admin: {self.user.email}"
