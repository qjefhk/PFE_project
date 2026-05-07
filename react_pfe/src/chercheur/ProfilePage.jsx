import React, { useState, useEffect, useMemo, useCallback } from 'react';
import researcherService from '../api/researcherService';
import { Microscope, FileText, Edit2, Linkedin, Globe, Award } from 'lucide-react';
import {
  ProfileHeader,
  AnalyticsCards,
  PublicationsCard,
  SocialLinks,
  ProfileActions,
  Timeline,
  LoadingSkeleton,
  RecommendationCard,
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
          institution: u.institution || u.university || 'Universit� non renseign�e',
          lab: u.laboratoire || 'Laboratoire non renseign�',
          bio: u.bio || '',
          domains: u.domains || ['IA', 'NLP', 'Vision par ordinateur'],
          publications: u.publications || [],
          projects: u.projects || [],
          supervision: u.supervision || [],
          collaborations: u.collaborations || [],
          social: {
            googleScholar: u.googleScholar || '',
            linkedin: u.linkedin || '',
            researchGate: u.researchGate || '',
          },
          citations: u.citations || 0,
          hIndex: u.hIndex || 0,
          publicationsCount: u.publicationsCount || 0,
          collaborationCount: u.collaborationCount || 0,
          timeline: u.timeline || [],
          recommendations: u.recommendations || [],
        };
      }
    } catch (error) {
      console.error('ProfilePage init error', error);
    }
    return {
      id: null,
      firstName: 'Chercheur',
      lastName: '',
      email: '',
      phone: '',
      city: '',
      institution: 'Universit� non renseign�e',
      lab: 'Laboratoire non renseign�',
      bio: '',
      domains: ['IA', 'NLP', 'Cybers�curit�'],
      publications: [],
      projects: [],
      supervision: [],
      collaborations: [],
      social: { googleScholar: '', linkedin: '', researchGate: '' },
      citations: 0,
      hIndex: 0,
      publicationsCount: 0,
      collaborationCount: 0,
      timeline: [],
      recommendations: [],
    };
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const metrics = useMemo(
    () => [
      { label: 'Publications', value: profile.publicationsCount || profile.publications.length, subtitle: 'Travaux publi�s' },
      { label: 'Citations', value: profile.citations, subtitle: 'Impact scientifique' },
      { label: 'h-index', value: profile.hIndex, subtitle: 'Indice de performance' },
      { label: 'Collaborations', value: profile.collaborationCount || profile.collaborations.length, subtitle: 'Partenaires actifs' },
    ],
    [profile],
  );

  const handleFieldChange = useCallback((key, value) => {
    setProfile((current) => ({ ...current, [key]: value }));
  }, []);

  useEffect(() => {
    const fetchResearcherProfile = async () => {
      if (!profile.id) return;
      setLoading(true);
      try {
        const response = await researcherService.getProfile(profile.id);
        const data = response.data;
        setProfile((current) => ({
          ...current,
          firstName: data.first_name || current.firstName,
          lastName: data.last_name || current.lastName,
          email: data.email || current.email,
          phone: data.telephone || current.phone,
          city: data.user_city || current.city,
          institution: data.institution || current.institution,
          lab: data.laboratoire || current.lab,
          bio: data.bio || current.bio,
          domains: data.domains || current.domains,
          publications: data.publications || current.publications,
          projects: data.projects || current.projects,
          supervision: data.supervision || current.supervision,
          collaborations: data.collaborations || current.collaborations,
          social: {
            googleScholar: data.googleScholar || current.social.googleScholar,
            linkedin: data.linkedin || current.social.linkedin,
            researchGate: data.researchGate || current.social.researchGate,
          },
          citations: data.citations || current.citations,
          hIndex: data.hIndex || current.hIndex,
          publicationsCount: data.publicationsCount || current.publicationsCount,
          collaborationCount: data.collaborationCount || current.collaborationCount,
          timeline: data.timeline || current.timeline,
          recommendations: data.recommendations || current.recommendations,
        }));
      } catch (error) {
        console.error('Erreur de r�cup�ration du profil chercheur', error);
      } finally {
        setLoading(false);
      }
    };
    fetchResearcherProfile();
  }, [profile.id]);

  const handleSave = useCallback(async () => {
    if (!profile.id) {
      window.alert('Impossible de mettre � jour : identifiant manquant.');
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
        googleScholar: profile.social.googleScholar,
        linkedin: profile.social.linkedin,
        researchGate: profile.social.researchGate,
      };
      await researcherService.updateProfile(profile.id, payload);
      localStorage.setItem('user', JSON.stringify({ ...JSON.parse(localStorage.getItem('user') || '{}'), ...payload }));
      setIsEditing(false);
    } catch (error) {
      console.error('Erreur mise � jour profil chercheur', error);
      window.alert('Une erreur est survenue lors de la mise � jour du profil.');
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

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Chercheur';
  const socialLinks = [
    { name: 'Google Scholar', url: profile.social.googleScholar, icon: <Award size={16} /> },
    { name: 'LinkedIn', url: profile.social.linkedin, icon: <Linkedin size={16} /> },
    { name: 'ResearchGate', url: profile.social.researchGate, icon: <Globe size={16} /> },
  ].filter((link) => link.url && link.url.length > 3);

  const actions = [
    { label: 'Modifier le profil', icon: <Edit2 size={16} />, onClick: () => setIsEditing((value) => !value) },
    { label: 'Mes publications', icon: <FileText size={16} />, onClick: () => window.location.assign('/chercheur/offers') },
    { label: 'Nouveau projet', icon: <Microscope size={16} />, onClick: () => window.location.assign('/chercheur/cv-templates') },
  ];

  return (
    <main className="content">
      <div className="profile-grid">
        <ProfileSidebar title="Profil scientifique">
          <ProfileHeader
            avatarLabel={profile.firstName || profile.lastName || 'C'}
            name={fullName}
            role="Chercheur"
            headline={profile.lab}
            location={profile.city}
            company={profile.institution}
            stats={metrics}
            actions={actions}
          >
            <p className="profile-chip">Exp�rience de recherche</p>
          </ProfileHeader>
          <SocialLinks links={socialLinks} />
          <ProfileActions actions={actions} />
        </ProfileSidebar>

        <section className="profile-grid" style={{ gap: '1.5rem' }}>
          <AnalyticsCards metrics={metrics} />

          <PublicationsCard publications={profile.publications} />

          <section className="profile-card">
            <h3 className="profile-card__title">Projets actifs</h3>
            {profile.projects.length === 0 ? (
              <EmptyState
                icon={<Microscope size={44} />}
                title="Aucun projet actif"
                description="Planifiez un projet de recherche ou rejoignez une collaboration pour dynamiser votre profil."
                action={{ label: 'Cr�er un projet', onClick: () => window.location.assign('/chercheur/offers') }}
              />
            ) : (
              profile.projects.map((project) => (
                <div key={project.id || project.title} className="publication-item">
                  <div className="publication-item__title">{project.title}</div>
                  <div className="publication-item__meta">{project.status}</div>
                  <div className="publication-item__meta">{project.team}</div>
                </div>
              ))
            )}
          </section>

          <section className="profile-card">
            <h3 className="profile-card__title">Encadrement</h3>
            {profile.supervision.length === 0 ? (
              <EmptyState
                icon={<Award size={44} />}
                title="Aucun encadrement enregistr�"
                description="Ajoutez vos doctorants ou �tudiants supervis�s pour valoriser votre laboratoire."
                action={{ label: 'Ajouter un encadr�', onClick: () => window.location.assign('/chercheur/candidatures') }}
              />
            ) : (
              profile.supervision.map((member) => (
                <div key={member.name || member.id} className="publication-item">
                  <div className="publication-item__title">{member.name}</div>
                  <div className="publication-item__meta">{member.role}</div>
                  <div className="publication-item__meta">{member.program}</div>
                </div>
              ))) }
          </section>

          <RecommendationCard
            title="Recommandations IA"
            description="Suggestions de collaborations, conf�rences et comp�tences � prioriser selon votre profil scientifique."
            action={{ label: 'D�couvrir', onClick: () => window.location.assign('/conseils') }}
          />

          <Timeline
            events={
              profile.timeline.length > 0
                ? profile.timeline
                : [
                    { year: '2024', title: 'Publication internationale', description: 'Mise en ligne d�un article phares en IA.' },
                    { year: '2025', title: 'Projet collaboratif', description: 'Lancement d�un consortium interuniversitaire.' },
                  ]
            }
          />
        </section>
      </div>
    </main>
  );
};

export default ProfilePage;
