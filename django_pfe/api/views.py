from rest_framework import viewsets, permissions, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
import json
from django.http import JsonResponse
from rest_framework.decorators import api_view, action
from django.contrib.auth import authenticate, login
from django.views.decorators.csrf import csrf_exempt
from django.db import transaction
from django.conf import settings
from django_filters.rest_framework import DjangoFilterBackend
from .models import Utilisateur, Universite, Offre, Candidature, Conseil, Admin, Filiere, Favorite, Notification
from .serializers import (
    UtilisateurSerializer, UniversiteSerializer, OffreSerializer, CandidatureSerializer,
    ConseilSerializer, FiliereSerializer, FavoriteSerializer, NotificationSerializer
)
from .serializers import MyTokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView


# ===========================================
# UTILITAIRES POUR LES PERMISSIONS ADMIN
# ===========================================

def is_admin(user):
    """
    Vérifie si l'utilisateur est un administrateur.
    Supporte les utilisateurs Django staff et les utilisateurs avec type='admin'.
    """
    if not user or not user.is_authenticated:
        print(f"DEBUG is_admin: user not authenticated or None: {user}")
        return False

    is_staff = user.is_staff
    user_type = getattr(user, 'type', '').lower()
    result = is_staff or user_type == 'admin'

    print(f"DEBUG is_admin: user={user}, is_staff={is_staff}, type={user_type}, result={result}")
    return result


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Permission personnalisée : lecture pour tous, écriture seulement pour les admins.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return is_admin(request.user)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return is_admin(request.user)


class IsAdmin(permissions.BasePermission):
    """
    Permission personnalisée : seulement pour les administrateurs.
    """
    def has_permission(self, request, view):
        return is_admin(request.user)


# ===========================================
# VUES UTILISATEUR
# ===========================================

@api_view(['GET'])
def get_current_user(request):
    """Return the current authenticated user's data."""
    print(f"DEBUG get_current_user: request.user = {request.user}")
    print(f"DEBUG get_current_user: user.is_authenticated = {request.user.is_authenticated}")
    print(f"DEBUG get_current_user: user.type = {getattr(request.user, 'type', 'NO_TYPE')}")
    print(f"DEBUG get_current_user: user.is_staff = {getattr(request.user, 'is_staff', 'NO_STAFF')}")

    if not request.user.is_authenticated:
        return Response({'detail': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
    serializer = UtilisateurSerializer(request.user)
    return Response(serializer.data)

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request):
        user_type = request.data.get('type', 'etudiant')
        # Le frontend envoie `prenom` et `nom`, on les mappe vers
        # `first_name` et `last_name` utilisés par le modèle Django.
        user_data = {
            'email': request.data.get('email'),
            'password': request.data.get('password'),
            'first_name': request.data.get('prenom', ''),
            'last_name': request.data.get('nom', ''),
            'type': user_type,
            'telephone': request.data.get('telephone', ''),
            'user_city': request.data.get('user_city', ''),  # Map 'ville' to 'localisation'
            'bio': request.data.get('bio', ''),
        }
        
        # Ajouter les champs spécifiques pour les étudiants
        if user_type == 'etudiant':
            user_data.update({
                'type_bac': request.data.get('type_bac', ''),
                'filiere': request.data.get('filiere', ''),
                'niveau': request.data.get('niveau', 'Licence'),
                'specialite': request.data.get('specialite', ''),
                'competences_techniques': request.data.get('competences_techniques', ''),
                'note_regionale': request.data.get('note_regionale'),
                'note_nationale': request.data.get('note_nationale'),
            })
        elif user_type == 'chercheur':
            user_data.update({
                'laboratoire': request.data.get('laboratoire', ''),
            })
        elif user_type == 'recruteur':
            user_data.update({
                'nom_entreprise': request.data.get('nom_entreprise', ''),
                'secteur': request.data.get('secteur', ''),
            })
        
        serializer = UtilisateurSerializer(data=user_data)
        if serializer.is_valid():
            user = serializer.save()
            
            try:
                # Gérer l'upload du fichier CV si présent
                cv_file = request.FILES.get('cv_pdf')
                if cv_file:
                    user.cv_pdf = cv_file
                    user.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception as e:
                user.delete()
                return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UtilisateurViewSet(viewsets.ModelViewSet):
    queryset = Utilisateur.objects.all()
    serializer_class = UtilisateurSerializer

    def get_permissions(self):
        # Lecture : tous peuvent voir les profils non-admin
        # Écriture : admin seulement
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [IsAdmin()]

    def get_queryset(self):
        user = self.request.user
        # Admin can see all users including other admins
        if is_admin(user):
            return Utilisateur.objects.all()
        # Non-admin users can only see non-admin users
        qs = Utilisateur.objects.exclude(type='admin')
        qs = qs.filter(admin_profile__isnull=True)
        return qs

    def perform_create(self, serializer):
        """Créer un utilisateur (réservé aux admins)."""
        serializer.save()

    def perform_update(self, serializer):
        """Modifier un utilisateur (réservé aux admins)."""
        serializer.save()

    def perform_destroy(self, instance):
        """Supprimer un utilisateur (réservé aux admins)."""
        # Prevent self-deletion
        if self.request.user == instance:
            from rest_framework.exceptions import ValidationError
            raise ValidationError('Vous ne pouvez pas supprimer votre propre compte.')
        instance.delete()

class UniversiteViewSet(viewsets.ModelViewSet):
    queryset = Universite.objects.all()
    serializer_class = UniversiteSerializer
    permission_classes = [IsAdminOrReadOnly]  # Lecture pour tous, écriture pour admins
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['pays', 'ville', 'type_etablissement', 'nom']
    search_fields = ['nom', 'ville', 'pays', 'type_etablissement']

    def perform_create(self, serializer):
        """Créer une université (réservé aux admins)."""
        serializer.save()

    def perform_update(self, serializer):
        """Modifier une université (réservé aux admins)."""
        serializer.save()

    def perform_destroy(self, instance):
        """Supprimer une université (réservé aux admins)."""
        instance.delete()

class OffreViewSet(viewsets.ModelViewSet):
    queryset = Offre.objects.all()
    serializer_class = OffreSerializer
    permission_classes = [permissions.AllowAny]

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        qs = Offre.objects.all()
        user = self.request.user
        # Admin can see all offers
        if is_admin(user):
            return qs
        # Recruteur sees only their own offers
        if user.is_authenticated and getattr(user, 'type', None) == 'recruteur':
            return qs.filter(recruteur=user)
        return qs

    def perform_create(self, serializer):
        user = self.request.user
        # Admin can create offers for any user
        if is_admin(user):
            offre = serializer.save(recruteur=user)
        elif not user.is_authenticated or getattr(user, 'type', None) != 'recruteur':
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only recruteur users can create offers.')
        else:
            offre = serializer.save(recruteur=user)

        # Notify all chercheurs about the new offer
        from .models import Notification, Utilisateur
        chercheurs = Utilisateur.objects.filter(type='chercheur')
        for chercheur in chercheurs:
            Notification.objects.create(
                user=chercheur,
                message=f"Nouvelle offre publiée: '{offre.titre}' - {offre.offer_type}."
            )

    def perform_update(self, serializer):
        """Allow admin to update any offer."""
        serializer.save()

    def perform_destroy(self, instance):
        """Allow admin to delete any offer."""
        instance.delete()


class FiliereViewSet(viewsets.ModelViewSet):
    queryset = Filiere.objects.select_related('university').all()
    serializer_class = FiliereSerializer
    permission_classes = [permissions.AllowAny]

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class FavoriteViewSet(viewsets.ModelViewSet):
    queryset = Favorite.objects.select_related('university', 'user').all()
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Favorite.objects.filter(user=user)

    def perform_create(self, serializer):
        user = self.request.user
        favorite = serializer.save(user=user)
        
        # Create notification for the user
        from .models import Notification
        Notification.objects.create(
            user=user,
            message=f"'{favorite.university.nom}' a été ajouté à vos favoris."
        )


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.select_related('user').all().order_by('-date')
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Admin can see all notifications
        if is_admin(user):
            return Notification.objects.all().order_by('-date')
        # Regular users see only their own notifications
        return Notification.objects.filter(user=user).order_by('-date')

    def perform_create(self, serializer):
        user = self.request.user
        # Admin can create notifications for any user
        if is_admin(user):
            serializer.save()
        else:
            serializer.save(user=user)

    def perform_destroy(self, instance):
        """Allow admin to delete any notification."""
        instance.delete()

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        """Mark all notifications as read for the current user."""
        user = request.user
        # Admin can mark all as read
        if is_admin(user):
            count = Notification.objects.filter(is_read=False).update(is_read=True)
        else:
            count = Notification.objects.filter(user=user, is_read=False).update(is_read=True)
        return Response({'message': f'{count} notification(s) marquée(s) comme lue(s).', 'count': count})

    @action(detail=False, methods=['delete'])
    def clear_all(self, request):
        """Delete all notifications for the current user."""
        user = request.user
        # Admin can clear all notifications
        if is_admin(user):
            count, _ = Notification.objects.all().delete()
        else:
            count, _ = Notification.objects.filter(user=user).delete()
        return Response({'message': f'{count} notification(s) supprimée(s).', 'count': count})

class CandidatureViewSet(viewsets.ModelViewSet):
    queryset = Candidature.objects.all()
    serializer_class = CandidatureSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Candidature.objects.all()
        user = self.request.user
        # Admin can see all candidatures
        if is_admin(user):
            return qs
        # Chercheur sees only their own candidatures
        if user.is_authenticated and getattr(user, 'type', None) == 'chercheur':
            return qs.filter(chercheur=user)
        # Recruteur sees candidatures for their offers
        if user.is_authenticated and getattr(user, 'type', None) == 'recruteur':
            return qs.filter(offre__recruteur=user)
        return qs

    def perform_create(self, serializer):
        user = self.request.user
        # Admin can create candidatures for any user
        if is_admin(user):
            candidature = serializer.save()
        elif not user.is_authenticated or getattr(user, 'type', None) != 'chercheur':
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only chercheur users can create candidatures.')
        else:
            candidature = serializer.save(
                chercheur=user,
                nom=user.last_name,
                prenom=user.first_name
            )

        # Create notification for the recruiter
        from .models import Notification
        offre = candidature.offre
        recruteur = offre.recruteur
        Notification.objects.create(
            user=recruteur,
            message=f"Nouvelle candidature reçue pour '{offre.titre}' de {candidature.prenom} {candidature.nom}."
        )

    def perform_update(self, serializer):
        # Get the old status before saving
        instance = self.get_object()
        old_status = instance.statut

        # Save the updated candidature
        candidature = serializer.save()

        # If status changed, notify the candidate
        if old_status != candidature.statut:
            from .models import Notification
            chercheur = candidature.chercheur
            offre = candidature.offre

            status_messages = {
                'Entretien': f"Votre candidature pour '{offre.titre}' a été sélectionnée pour un entretien.",
                'Accepté': f"Félicitations! Votre candidature pour '{offre.titre}' a été acceptée.",
                'Refusé': f"Votre candidature pour '{offre.titre}' n'a pas été retenue.",
                'En attente': f"Votre candidature pour '{offre.titre}' est en attente de traitement."
            }

            message = status_messages.get(candidature.statut, f"Le statut de votre candidature pour '{offre.titre}' a été mis à jour: {candidature.statut}")

            if chercheur:
                Notification.objects.create(
                    user=chercheur,
                    message=message
                )

    def perform_destroy(self, instance):
        """Allow admin to delete any candidature."""
        instance.delete()


class ConseilViewSet(viewsets.ModelViewSet):
    queryset = Conseil.objects.all()
    serializer_class = ConseilSerializer

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        user = self.request.user
        # Admin can create conseils
        if is_admin(user):
            conseil = serializer.save(auteur=user)
        elif getattr(user, 'type', None) not in ('chercheur', 'recruteur'):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Seuls les chercheurs et recruteurs peuvent publier des conseils.')
        else:
            conseil = serializer.save(auteur=user)

        # Notify all chercheurs and etudiants about the new advice
        from .models import Notification, Utilisateur
        destinataires = Utilisateur.objects.filter(type__in=['chercheur', 'etudiant'])
        for destinataire in destinataires:
            Notification.objects.create(
                user=destinataire,
                message=f"Nouveau conseil publié: '{conseil.titre}' par {user.first_name} {user.last_name}."
            )

    def perform_update(self, serializer):
        """Allow admin to update any conseil."""
        serializer.save()

    def perform_destroy(self, instance):
        """Allow admin to delete any conseil."""
        instance.delete()


class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer


@csrf_exempt
def admin_session_login(request):
    """Authentifie un utilisateur par email/password et crée une session Django.
    Utilisé par l'interface admin personnalisée pour obtenir la session avant
    de rediriger vers /admin/.
    """
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    try:
        data = json.loads(request.body.decode('utf-8'))
    except Exception:
        return JsonResponse({'detail': 'Invalid JSON'}, status=400)
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return JsonResponse({'detail': 'Email and password required'}, status=400)

    # For custom user model where USERNAME_FIELD='email', authenticate accepts
    # the credential via the `username` parameter.
    user = authenticate(request, username=email, password=password)
    if user is None:
        return JsonResponse({'detail': 'Invalid credentials'}, status=401)
    if not (user.is_active and user.is_staff):
        return JsonResponse({'detail': 'Not authorized'}, status=403)

    login(request, user)
    return JsonResponse({'detail': 'ok'})


@api_view(['GET'])
def admin_session_status(request):
    """Return basic info if current session/token is an admin/staff user.

    Reimplemented as a DRF view so JWT authentication (Authorization header)
    configured via REST_FRAMEWORK will be applied. This allows the frontend
    to authenticate either with a session cookie or with a Bearer token.
    """
    user = getattr(request, 'user', None)
    print(f"DEBUG admin_session_status: request.user = {user}")
    print(f"DEBUG admin_session_status: user.is_authenticated = {user.is_authenticated if user else 'NO_USER'}")
    print(f"DEBUG admin_session_status: user.type = {getattr(user, 'type', 'NO_TYPE') if user else 'NO_USER'}")
    print(f"DEBUG admin_session_status: user.is_staff = {getattr(user, 'is_staff', 'NO_STAFF') if user else 'NO_USER'}")

    if user is None or not user.is_authenticated:
        return Response({'authenticated': False}, status=200)
    if not (user.is_staff or getattr(user, 'type', None) == 'admin'):
        return Response({'authenticated': False}, status=200)
    return Response({'authenticated': True, 'email': user.email, 'id': user.id, 'type': user.type}, status=200)


class AdminRegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request):
        # Private registration: require secret key
        secret = request.data.get('secret') or request.headers.get('X-Admin-Secret')
        expected = getattr(settings, 'ADMIN_REGISTRATION_SECRET', 'CHANGE_ME_ADMIN_SECRET')
        if not secret or secret != expected:
            return Response({'detail': 'Unauthorized'}, status=status.HTTP_401_UNAUTHORIZED)

        email = request.data.get('email')
        password = request.data.get('password')
        prenom = request.data.get('prenom', '')
        nom = request.data.get('nom', '')
        # scope représente le périmètre de cet admin ; par défaut 'application'
        scope = request.data.get('scope', 'application')
        telephone = request.data.get('telephone', '')

        if not email or not password:
            return Response({'detail': 'Email and password required'}, status=status.HTTP_400_BAD_REQUEST)

        user_data = {
            'email': email,
            'password': password,
            'first_name': prenom,
            'last_name': nom,
            'type': 'admin',
        }
        serializer = UtilisateurSerializer(data=user_data)
        if serializer.is_valid():
            user = serializer.save()
            # mark as staff/superuser so they can access Django admin
            user.is_staff = True
            user.is_superuser = True
            user.save()
            # create admin profile (scope default is 'application')
            Admin.objects.create(user=user, scope=scope, telephone=telephone)
            # login to create session
            login(request, user)
            return Response({'detail': 'ok', 'user': {'email': user.email, 'id': user.id}}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
