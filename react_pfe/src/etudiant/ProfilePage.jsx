import React, { useState, useEffect, useMemo, useCallback } from 'react';
import studentService from '../api/studentService';
import {
  GraduationCap,
  FileText,
  Briefcase,
  Mail,
  MapPin,
  Phone,
  Edit2,
  Camera,
  Github,
  Linkedin,
  Globe,
  Sparkles,
} from 'lucide-react';
import {
  ProfileHeader,
  SkillsCard,
  ApplicationsCard,
  SocialLinks,
  ProfileActions,
  AnalyticsCards,
  ProgressCard,
  Timeline,
  RecommendationCard,
  LoadingSkeleton,
  ProfileSidebar,
  EmptyState,
} from '../components/profile';

const ProfilePage = () => {
  const [profile, setProfile] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const u = JSON.parse(stored);
        return {
          id: u.id || null,
          firstName: u.first_name || '',
          lastName: u.last_name || '',
          email: u.email || '',
          phone: u.telephone || '',
          city: u.user_city || '',
          university: u.university || 'Université non renseignée',
          major: u.major || u.type || 'Études',
          level: u.level || 'Licence',
          year: u.year || '3ème année',
          gpa: u.gpa || 'N/A',
          bio: u.bio || '',
          skills: u.skills || ['Communication', 'Gestion de projet', 'React'],
          social: {
            github: u.github || '',
            linkedin: u.linkedin || '',
            website: u.website || '',
          },
          applications: u.applications || [],
          certifications: u.certifications || [],
          recommendations: u.recommendations || [],
          timeline: u.timeline || [],
        };
      }
    } catch (error) {
      console.error('ProfilePage init error', error);
    }
    return {
      id: null,
      firstName: 'Utilisateur',
      lastName: '',
      email: '',
      phone: '',
      city: '',
      university: 'Université non renseignée',
      major: 'Études',
      level: 'Licence',
      year: '3ème année',
      gpa: 'N/A',
      bio: '',
      skills: ['Organisation', 'Esprit d’équipe'],
      social: { github: '', linkedin: '', website: '' },
      applications: [],
      certifications: [],
      recommendations: [],
      timeline: [],
    };
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const metrics = useMemo(
    () => [
      { label: 'Candidatures', value: profile.applications.length, subtitle: 'Suivi actif' },
      { label: 'Entretiens', value: 4, subtitle: 'Prévu cette semaine' },
      { label: 'Offres', value: 2, subtitle: 'Suggestions' },
      { label: 'GPA', value: profile.gpa, subtitle: 'Performance académique' },
    ],
    [profile.applications.length, profile.gpa],
  );

  const handleFieldChange = useCallback((key, value) => {
    setProfile((current) => ({ ...current, [key]: value }));
  }, []);

  useEffect(() => {
    const fetchStudentProfile = async () => {
      if (!profile.id) return;
      setLoading(true);
      try {
        const response = await studentService.getProfile(profile.id);
        const data = response.data;
        setProfile((current) => ({
          ...current,
          firstName: data.first_name || current.firstName,
          lastName: data.last_name || current.lastName,
          email: data.email || current.email,
          phone: data.telephone || current.phone,
          city: data.user_city || current.city,
          bio: data.bio || current.bio,
          university: data.university || current.university,
          major: data.major || current.major,
          level: data.level || current.level,
          year: data.year || current.year,
          gpa: data.gpa || current.gpa,
          social: {
            github: data.github || current.social.github,
            linkedin: data.linkedin || current.social.linkedin,
            website: data.website || current.social.website,
          },
          skills: data.skills || current.skills,
          applications: data.applications || current.applications,
          certifications: data.certifications || current.certifications,
          recommendations: data.recommendations || current.recommendations,
          timeline: data.timeline || current.timeline,
        }));
      } catch (error) {
        console.error('Erreur de récupération du profil étudiant', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentProfile();
  }, [profile.id]);

  const handleSave = useCallback(async () => {
    if (!profile.id) {
      window.alert('Impossible de mettre à jour : identifiant manquant.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        first_name: profile.firstName,
        last_name: profile.lastName,
        telephone: profile.phone,
        user_city: profile.city,
        bio: profile.bio,
        github: profile.social.github,
        linkedin: profile.social.linkedin,
        website: profile.social.website,
      };
      await studentService.updateProfile(profile.id, payload);
      localStorage.setItem('user', JSON.stringify({ ...JSON.parse(localStorage.getItem('user') || '{}'), ...payload }));
      setIsEditing(false);
    } catch (error) {
      console.error('Erreur mise à jour profil étudiant', error);
      window.alert('Une erreur est survenue lors de la mise à jour du profil.');
    } finally {
      setLoading(false);
    }
  }, [profile]);

  if (loading) {
    return (
      <main className="content">
        <div className="profile-grid">
          <LoadingSkeleton rows={6} />
          <LoadingSkeleton rows={10} />
        </div>
      </main>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  const socialLinks = [
    { name: 'GitHub', url: `https://github.com/${profile.social.github}`, icon: <Github size={16} /> },
    { name: 'LinkedIn', url: `https://linkedin.com/in/${profile.social.linkedin}`, icon: <Linkedin size={16} /> },
    { name: 'Portfolio', url: profile.social.website.startsWith('http') ? profile.social.website : `https://${profile.social.website}`, icon: <Globe size={16} /> },
  ].filter((link) => link.url && link.url.length > 10);

  const actions = [
    { label: 'Modifier le profil', icon: <Edit2 size={16} />, onClick: () => setIsEditing((value) => !value) },
    { label: 'Uploader CV', icon: <FileText size={16} />, onClick: () => window.location.assign('/etudiant/cv-templates') },
    { label: 'Mes candidatures', icon: <Briefcase size={16} />, onClick: () => window.location.assign('/etudiant/universities') },
  ];

  return (
    <main className="content">
      <div className="profile-grid">
        <ProfileSidebar title="Résumé étudiant">
          <ProfileHeader
            avatarLabel={profile.firstName || profile.lastName || 'É'}
            name={fullName || 'Étudiant'}
            role="Étudiant"
            headline={`${profile.level} • ${profile.year}`}
            location={profile.city}
            company={profile.university}
            stats={metrics}
            actions={actions}
          >
            <p className="profile-chip">GPA {profile.gpa}</p>
          </ProfileHeader>

          <SocialLinks links={socialLinks} />
          <ProfileActions actions={actions} />
        </ProfileSidebar>

        <section className="profile-grid" style={{ gap: '1.5rem' }}>
          <AnalyticsCards metrics={metrics} />
          <SkillsCard
            title="Compétences clés"
            skills={profile.skills.map((skill, index) => ({ label: skill, level: 'Avancé', progress: 80 - index * 8 }))}
          />
          <ProgressCard title="Progression de carrière" progress={72} label="72% objectif atteint" />
          <ApplicationsCard applications={profile.applications.length ? profile.applications : []} />
          <section className="profile-card">
            <h3 className="profile-card__title">Certifications</h3>
            {profile.certifications.length === 0 ? (
              <EmptyState
                icon={<Sparkles size={44} />}
                title="Aucune certification"
                description="Ajoutez vos badges ou certificats pour renforcer votre profil professionnel."
                action={{ label: 'Ajouter un certificat', onClick: () => window.location.assign('/etudiant/cv-templates') }}
              />
            ) : (
              profile.certifications.map((cert) => (
                <div key={cert.name || cert.id} className="publication-item">
                  <div className="publication-item__title">{cert.name}</div>
                  <div className="publication-item__meta">{cert.issuer}</div>
                  <div className="publication-item__meta">{cert.date}</div>
                </div>
              ))
            )}
          </section>
          <RecommendationCard
            title="Recommandations IA"
            description="Explorez les compétences à renforcer et les offres adaptées à votre profil étudiant."
            action={{ label: 'Voir les recommandations', onClick: () => window.location.assign('/conseils') }}
          />
          <Timeline events={profile.timeline.length ? profile.timeline : [{ year: '2024', title: 'Début du tableau de bord', description: 'Optimisez votre profil et suivez vos candidatures.' }]} />
        </section>
      </div>
    </main>
  );
};

export default ProfilePage;
