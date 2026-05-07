import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import recruiterService from '../api/recruiterService';
import { Mail, MapPin, Phone, Camera, Globe, Building2, TrendingUp, Edit2, PlusCircle, ClipboardList, Users } from 'lucide-react';
import {
  ProfileHeader,
  RecruiterDashboard,
  SocialLinks,
  ProfileActions,
  AnalyticsCards,
  ProgressCard,
  Timeline,
  LoadingSkeleton,
  RecommendationCard,
  ProfileSidebar,
  EmptyState,
} from '../components/profile';
import '../components/profile/ProfileBlocks.css';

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
          company: u.company || '',
          sector: u.sector || '',
          website: u.website || '',
          bio: u.bio || '',
          stats: {
            activeJobs: u.activeJobs || 0,
            applicationsReceived: u.applicationsReceived || 0,
            interviewsScheduled: u.interviewsScheduled || 0,
            responseRate: u.responseRate || 0,
          },
          jobs: u.jobs || [],
          candidates: u.candidates || [],
          timeline: u.timeline || [],
          recommendations: u.recommendations || [],
        };
      }
    } catch (error) {
      console.error('ProfilePage init error', error);
    }
    return {
      id: null,
      firstName: 'Recruteur',
      lastName: '',
      email: '',
      phone: '',
      city: '',
      company: '',
      sector: '',
      website: '',
      bio: '',
      stats: {
        activeJobs: 0,
        applicationsReceived: 0,
        interviewsScheduled: 0,
        responseRate: 0,
      },
      jobs: [],
      candidates: [],
      timeline: [],
      recommendations: [],
    };
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const overviewMetrics = useMemo(
    () => [
      { label: 'Offres actives', value: profile.stats.activeJobs, subtitle: 'En ligne maintenant' },
      { label: 'Candidatures', value: profile.stats.applicationsReceived, subtitle: 'Re�ues' },
      { label: 'Entretiens', value: profile.stats.interviewsScheduled, subtitle: 'Planifi�s' },
      { label: 'Taux de r�ponse', value: `${profile.stats.responseRate}%`, subtitle: 'Rapide et efficace' },
    ],
    [profile.stats],
  );

  const fetchRecruiterProfile = useCallback(async () => {
    if (!profile.id) return;
    setLoading(true);
    try {
      const response = await recruiterService.getProfile(profile.id);
      const data = response.data;
      setProfile((current) => ({
        ...current,
        firstName: data.first_name || current.firstName,
        lastName: data.last_name || current.lastName,
        email: data.email || current.email,
        phone: data.telephone || current.phone,
        city: data.user_city || current.city,
        company: data.company || current.company,
        sector: data.sector || current.sector,
        website: data.website || current.website,
        bio: data.bio || current.bio,
        stats: {
          activeJobs: data.active_jobs || current.stats.activeJobs,
          applicationsReceived: data.applications_received || current.stats.applicationsReceived,
          interviewsScheduled: data.interviews_scheduled || current.stats.interviewsScheduled,
          responseRate: data.response_rate || current.stats.responseRate,
        },
        jobs: data.jobs || current.jobs,
        candidates: data.candidates || current.candidates,
        timeline: data.timeline || current.timeline,
        recommendations: data.recommendations || current.recommendations,
      }));
    } catch (error) {
      console.error('Erreur de chargement du profil recruteur', error);
    } finally {
      setLoading(false);
    }
  }, [profile.id]);

  useEffect(() => {
    fetchRecruiterProfile();
  }, [fetchRecruiterProfile]);

  const handleSave = useCallback(async () => {
    if (!profile.id) {
      window.alert('Identifiant utilisateur manquant.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        first_name: profile.firstName,
        last_name: profile.lastName,
        telephone: profile.phone,
        user_city: profile.city,
        company: profile.company,
        sector: profile.sector,
        website: profile.website,
        bio: profile.bio,
      };
      await recruiterService.updateProfile(profile.id, payload);
      localStorage.setItem('user', JSON.stringify({ ...JSON.parse(localStorage.getItem('user') || '{}'), ...payload }));
      setIsEditing(false);
    } catch (error) {
      console.error('Erreur mise � jour profil recruteur', error);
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

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || 'Recruteur';
  const socialLinks = [
    { name: 'Site entreprise', url: profile.website.startsWith('http') ? profile.website : `https://${profile.website}`, icon: <Globe size={16} /> },
  ].filter((item) => item.url && item.url.length > 5);

  const actions = [
    { label: 'Publier une offre', icon: <PlusCircle size={16} />, onClick: () => navigate('/recruteur/post-offer') },
    { label: 'Voir candidats', icon: <Users size={16} />, onClick: () => navigate('/recruteur/candidates') },
    { label: 'Mes offres', icon: <ClipboardList size={16} />, onClick: () => navigate('/recruteur/my-offers') },
  ];

  return (
    <main className="content">
      <div className="profile-layout">
        <ProfileSidebar title="Espace Recruteur">
          <ProfileHeader
            avatarLabel={profile.firstName || profile.lastName || 'R'}
            name={fullName}
            role="Recruteur"
            headline={profile.company || 'Entreprise non renseign�e'}
            location={profile.city}
            company={profile.sector}
            stats={overviewMetrics}
            actions={actions}
          >
            <p className="profile-chip">Manager Talent Acquisition</p>
          </ProfileHeader>

          <SocialLinks links={socialLinks} />
          <ProfileActions actions={actions} />
        </ProfileSidebar>

        <section className="profile-main">
          <RecruiterDashboard
            overview={overviewMetrics}
            applications={profile.jobs.map((job) => ({
              id: job.id,
              title: job.title,
              company: profile.company,
              status: job.status,
              stage: `${job.candidates || 0} candidats`,
              date: job.posted_at,
            }))}
            activity={profile.candidates.slice(0, 4).map((candidate) => ({
              id: candidate.id,
              title: `${candidate.first_name} ${candidate.last_name}`,
              description: candidate.skills?.join(', ') || 'Profil cible',
              time: candidate.updated_at || candidate.applied_at,
            }))}
          />

          <AnalyticsCards metrics={overviewMetrics} />

          <ProgressCard title="Pipeline de recrutement" progress={Math.min(100, profile.jobs.length * 10)} label="Charge de travail" />

          <section className="profile-card">
            <h3 className="profile-card__title">Offres publi�es</h3>
            {profile.jobs.length === 0 ? (
              <EmptyState
                icon={<Building2 size={44} />}
                title="Aucune offre active"
                description="Publiez votre premi�re offre pour attirer les meilleurs profils acad�miques."
                action={{ label: 'Publier une offre', onClick: () => navigate('/recruteur/post-offer') }}
              />
            ) : (
              profile.jobs.map((job) => (
                <div key={job.id} className="publication-item">
                  <div className="publication-item__title">{job.title}</div>
                  <div className="publication-item__meta">{job.location || 'Lieu non renseign�'}</div>
                  <div className="publication-item__meta">{job.status || 'Statut inconnu'}</div>
                </div>
              ))
            )}
          </section>

          <RecommendationCard
            title="Matching IA"
            description="Scorez rapidement vos candidats et d�couvrez les profils les plus adapt�s � vos offres."
            action={{ label: 'Voir recommandations', onClick: () => navigate('/recruteur/candidates') }}
          />

          <Timeline
            events={
              profile.timeline.length > 0
                ? profile.timeline
                : [
                    { year: '2024', title: 'Lancement ATS', description: 'Tableau de bord de recrutement pr�t.' },
                    { year: '2025', title: 'Renforcement RH', description: 'Plusieurs campagnes publi�es.' },
                  ]
            }
          />
        </section>
      </div>
    </main>
  );
};

export default ProfilePage;
