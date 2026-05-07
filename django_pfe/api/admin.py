# Django Admin - Configuration complète et améliorée
# Interface d'administration backend - accessible via /admin/

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from .models import Utilisateur, Universite, Offre, Candidature, Consultation, Conseil, Filiere, Favorite, Notification


# ============================================================================
# Utilisateur Admin
# ============================================================================
@admin.register(Utilisateur)
class UtilisateurAdmin(BaseUserAdmin):
    """Administration complète des utilisateurs"""
    model = Utilisateur
    
    list_display = ('email', 'full_name', 'type', 'is_active', 'date_joined_formatted')
    list_filter = ('type', 'is_active', 'is_staff', 'date_joined')
    search_fields = ('email', 'first_name', 'last_name', 'telephone')
    ordering = ('-date_joined',)
    list_per_page = 25
    
    fieldsets = (
        ('Connexion', {'fields': ('email', 'password')}),
        ('Informations personnelles', {'fields': ('first_name', 'last_name', 'telephone', 'user_city', 'bio')}),
        ('Type de compte', {'fields': ('type',)}),
        ('Documents', {'fields': ('cv_pdf',)}),
        ('Permissions', {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
            'classes': ('collapse',)
        }),
        ('Dates importantes', {
            'fields': ('last_login', 'date_joined'),
            'classes': ('collapse',)
        }),
    )
    
    add_fieldsets = (
        ('Nouveau Utilisateur', {
            'classes': ('wide',),
            'fields': ('email', 'password1', 'password2', 'first_name', 'last_name', 'type'),
        }),
    )
    
    def full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}" or obj.email
    full_name.short_description = 'Nom complet'
    
    def date_joined_formatted(self, obj):
        return obj.date_joined.strftime('%d/%m/%Y')
    date_joined_formatted.short_description = 'Inscrit le'
    
    actions = ['make_active', 'make_inactive']
    
    @admin.action(description='Activer les utilisateurs sélectionnés')
    def make_active(self, request, queryset):
        queryset.update(is_active=True)
    
    @admin.action(description='Désactiver les utilisateurs sélectionnés')    
    def make_inactive(self, request, queryset):
        queryset.update(is_active=False)


# ============================================================================
# Universite Admin
# ============================================================================
@admin.register(Universite)
class UniversiteAdmin(admin.ModelAdmin):
    """Administration des universités et écoles"""
    
    list_display = ('nom', 'ville', 'type_etablissement', 'statut_badge', 'seuil', 'date_concours')
    list_filter = ('type_etablissement', 'statut', 'pays')
    search_fields = ('nom', 'ville', 'filieres', 'description')
    ordering = ('nom',)
    list_per_page = 20
    
    fieldsets = (
        ('Informations principales', {
            'fields': ('nom', 'pays', 'ville', 'type_etablissement', 'description')
        }),
        ('Site web', {
            'fields': ('site_web',)
        }),
        ('Admission', {
            'fields': ('seuil', 'type_bac_cible', 'filieres'),
            'description': 'Paramètres d\'admission et filières disponibles'
        }),
        ('Dates importantes', {
            'fields': ('date_debut_inscription', 'date_fin_inscription', 'date_concours', 'statut')
        }),
    )
    
    def statut_badge(self, obj):
        color = '#10b981' if obj.statut == 'Ouvert' else '#ef4444'
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 10px;">{}</span>',
            color, obj.statut
        )
    statut_badge.short_description = 'Statut'
    
    actions = ['ouvrir_inscriptions', 'fermer_inscriptions']
    
    @admin.action(description='Ouvrir les inscriptions')
    def ouvrir_inscriptions(self, request, queryset):
        queryset.update(statut='Ouvert')
    
    @admin.action(description='Fermer les inscriptions')
    def fermer_inscriptions(self, request, queryset):
        queryset.update(statut='Fermé')


# ============================================================================
# Offre Admin
# ============================================================================
@admin.register(Offre)
class OffreAdmin(admin.ModelAdmin):
    """Administration des offres d'emploi et de stage"""
    
    list_display = ('titre', 'recruteur', 'offer_type', 'statut_badge', 'date_publication', 'candidatures_count')
    list_filter = ('offer_type', 'statut', 'date_publication')
    search_fields = ('titre', 'description', 'competences', 'recruteur__email')
    ordering = ('-date_publication',)
    list_per_page = 20
    date_hierarchy = 'date_publication'
    
    fieldsets = (
        ('Offre', {
            'fields': ('titre', 'description', 'offer_type')
        }),
        ('Compétences requises', {
            'fields': ('competences',)
        }),
        ('Localisation', {
            'fields': ('localisation',)
        }),
        ('Recruteur et statut', {
            'fields': ('recruteur', 'statut')
        }),
    )
    
    def statut_badge(self, obj):
        colors = {
            'Ouvert': '#10b981',
            'Fermé': '#ef4444',
        }
        color = colors.get(obj.statut, '#64748b')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 10px;">{}</span>',
            color, obj.statut
        )
    statut_badge.short_description = 'Statut'
    
    def candidatures_count(self, obj):
        count = obj.candidatures.count()
        return format_html('<strong>{}</strong> candidature(s)', count)
    candidatures_count.short_description = 'Candidatures'
    
    actions = ['activer_offres', 'fermer_offres']
    
    @admin.action(description='Activer les offres sélectionnées')
    def activer_offres(self, request, queryset):
        queryset.update(statut='Ouvert')
    
    @admin.action(description='Fermer les offres sélectionnées')
    def fermer_offres(self, request, queryset):
        queryset.update(statut='Fermé')


# ============================================================================
# Candidature Admin
# ============================================================================
@admin.register(Candidature)
class CandidatureAdmin(admin.ModelAdmin):
    """Administration des candidatures"""
    
    list_display = ('offre', 'chercheur_name', 'statut_badge', 'date_candidature')
    list_filter = ('statut', 'date_candidature')
    search_fields = ('offre__titre', 'chercheur__email', 'chercheur__first_name', 'chercheur__last_name')
    ordering = ('-date_candidature',)
    list_per_page = 25
    date_hierarchy = 'date_candidature'
    
    fieldsets = (
        ('Candidature', {
            'fields': ('offre', 'chercheur', 'statut')
        }),
        ('Message', {
            'fields': ('message', 'cv', 'cover_letter'),
            'classes': ('collapse',)
        }),
    )
    
    def chercheur_name(self, obj):
        return f"{obj.chercheur.first_name} {obj.chercheur.last_name}" or obj.chercheur.email
    chercheur_name.short_description = 'Candidat'
    
    def statut_badge(self, obj):
        colors = {
            'En attente': '#f59e0b',
            'Entretien': '#3b82f6',
            'Accepté': '#10b981',
            'Refusé': '#ef4444',
        }
        color = colors.get(obj.statut, '#64748b')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 10px;">{}</span>',
            color, obj.statut
        )
    statut_badge.short_description = 'Statut'
    
    actions = ['accepter_candidatures', 'refuser_candidatures', 'programmer_entretien']
    
    @admin.action(description='Accepter les candidatures')
    def accepter_candidatures(self, request, queryset):
        queryset.update(statut='Accepté')
    
    @admin.action(description='Refuser les candidatures')
    def refuser_candidatures(self, request, queryset):
        queryset.update(statut='Refusé')
    
    @admin.action(description='Programmer un entretien')
    def programmer_entretien(self, request, queryset):
        queryset.update(statut='Entretien')


@admin.register(Consultation)
class ConsultationAdmin(admin.ModelAdmin):
    """Administration des consultations d'écoles par étudiants"""
    list_display = ('etudiant', 'university', 'date_consultation')
    list_filter = ('date_consultation',)
    search_fields = ('etudiant__email', 'university__nom')
    ordering = ('-date_consultation',)
    list_per_page = 25


# ============================================================================
# Conseil Admin
# ============================================================================
@admin.register(Conseil)
class ConseilAdmin(admin.ModelAdmin):
    """Administration des conseils et publications"""
    
    list_display = ('titre', 'auteur', 'date_publication')
    list_filter = ('date_publication',)
    search_fields = ('titre', 'contenu', 'auteur__email')
    ordering = ('-date_publication',)
    list_per_page = 20
    date_hierarchy = 'date_publication'
    
    fieldsets = (
        ('Conseil', {
            'fields': ('titre', 'contenu')
        }),
        ('Auteur', {
            'fields': ('auteur',)
        }),
    )


@admin.register(Filiere)
class FiliereAdmin(admin.ModelAdmin):
    list_display = ('name', 'degree', 'university')
    search_fields = ('name', 'description', 'university__nom')
    list_filter = ('degree',)


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ('user', 'university', 'date_added')
    search_fields = ('user__email', 'university__nom')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'message', 'is_read', 'date')
    list_filter = ('is_read', 'date')
    search_fields = ('user__email', 'message')


# ============================================================================
# Configuration du site admin
# ============================================================================
admin.site.site_header = "AcademiaConnect - Administration"
admin.site.site_title = "AcademiaConnect Admin"
admin.site.index_title = "Tableau de bord"
