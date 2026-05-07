from rest_framework import serializers
from .models import Utilisateur, Universite, Offre, Candidature, Conseil, Filiere, Favorite, Notification
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Add custom claims
        token['type'] = user.type
        token['email'] = user.email
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        # include user info in response body for frontend convenience
        data['user'] = {
            'id': self.user.id,
            'email': self.user.email,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'type': self.user.type,
        }
        return data

class UtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'type', 'password', 'bio', 'telephone', 'user_city', 'cv_pdf', 'type_bac', 'filiere', 'niveau', 'specialite', 'competences_techniques', 'note_regionale', 'note_nationale', 'laboratoire', 'nom_entreprise', 'secteur']
        extra_kwargs = {'password': {'write_only': True}, 'username': {'required': False}}

    def create(self, validated_data):
        if 'username' not in validated_data or not validated_data['username']:
            validated_data['username'] = validated_data['email']
        user = Utilisateur.objects.create_user(**validated_data)
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance

class FiliereSerializer(serializers.ModelSerializer):
    university_name = serializers.CharField(source='university.nom', read_only=True)

    class Meta:
        model = Filiere
        fields = '__all__'

class UniversiteSerializer(serializers.ModelSerializer):
    filieres_obj = FiliereSerializer(many=True, read_only=True)

    class Meta:
        model = Universite
        fields = '__all__'
        # filieres_obj is added automatically as an extra serializer field


class FavoriteSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)
    university_name = serializers.CharField(source='university.nom', read_only=True)

    class Meta:
        model = Favorite
        fields = '__all__'
        read_only_fields = ('user',)


class NotificationSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ('date',)


class OffreSerializer(serializers.ModelSerializer):
    recruteur_first_name = serializers.CharField(source='recruteur.first_name', read_only=True)
    recruteur_last_name = serializers.CharField(source='recruteur.last_name', read_only=True)
    candidatures_count = serializers.SerializerMethodField()

    class Meta:
        model = Offre
        fields = '__all__'
        read_only_fields = ('recruteur',)

    def get_candidatures_count(self, obj):
        return obj.candidatures.count()

class CandidatureSerializer(serializers.ModelSerializer):
    offre_titre = serializers.CharField(source='offre.titre', read_only=True)
    offre_type = serializers.CharField(source='offre.offer_type', read_only=True)
    offre_localisation = serializers.CharField(source='offre.localisation', read_only=True)
    
    # Applicant details
    chercheur_nom = serializers.CharField(source='chercheur.last_name', read_only=True)
    chercheur_prenom = serializers.CharField(source='chercheur.first_name', read_only=True)
    chercheur_email = serializers.CharField(source='chercheur.email', read_only=True)

    class Meta:
        model = Candidature
        fields = '__all__'
        read_only_fields = ('chercheur', 'nom', 'prenom')


class ConseilSerializer(serializers.ModelSerializer):
    auteur_nom = serializers.CharField(source='auteur.last_name', read_only=True)
    auteur_prenom = serializers.CharField(source='auteur.first_name', read_only=True)
    auteur_type = serializers.CharField(source='auteur.type', read_only=True)

    class Meta:
        model = Conseil
        fields = '__all__'
        read_only_fields = ('auteur',)
