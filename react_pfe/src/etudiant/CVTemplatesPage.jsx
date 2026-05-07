import React, { useState, useEffect, useRef } from 'react';
import { GraduationCap, FileText, Briefcase, Mail, User, Sparkles, Search, Eye, Download, Edit, Star, Lightbulb, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Link } from 'react-router-dom';

/* ═══════════════════════════════════════════════════════════════
   DONNÉES DES TEMPLATES
   ═══════════════════════════════════════════════════════════════ */
const TEMPLATES_DATA = [
  {
    id: 1, name: 'CV Moderne', filename: 'cv_1.docx', category: 'Moderne',
    description: 'Design professionnel et épuré, idéal pour tous secteurs.',
    style: 'modern', color: '#1d4ed8', type: 'cv', rating: 4.8, downloads: 124,
    features: ['1 page', 'ATS-friendly', 'Header centré']
  },
  {
    id: 2, name: 'CV Exécutif', filename: 'cv_creatif.docx', category: 'Exécutif',
    description: 'Structure bicolonne optimisée, lisible par tous les ATS.',
    style: 'executive', color: '#0f766e', type: 'cv', rating: 4.6, downloads: 89,
    features: ['ATS-optimisé', 'Structuré', 'Professionnel']
  },
  {
    id: 3, name: 'CV Minimaliste', filename: 'cv_modern.docx', category: 'Minimaliste',
    description: 'L\'essentiel sans superflu, pour un impact maximal.',
    style: 'minimalist', color: '#0369a1', type: 'cv', rating: 4.7, downloads: 156,
    features: ['Aéré', 'Typographie soignée', 'Épuré']
  },
  {
    id: 4, name: 'CV Élégant', filename: 'cv_2.docx', category: 'Élégant',
    description: 'Style classique et raffiné pour les profils seniors.',
    style: 'elegant', color: '#9f1239', type: 'cv', rating: 4.5, downloads: 72,
    features: ['Classique', 'Sérieux', 'Sobre']
  },
  {
    id: 5, name: 'Lettre Formelle', filename: 'lettre_formelle.docx', category: 'Lettre de motivation',
    description: 'Structure traditionnelle respectant les conventions.',
    style: 'letter-formal', color: '#065f46', type: 'letter', rating: 4.8, downloads: 210,
    features: ['Formule de politesse', 'Structure classique']
  },
  {
    id: 6, name: 'Lettre Moderne', filename: 'lettre_1.docx', category: 'Lettre de motivation',
    description: 'Design contemporain tout en gardant le professionnalisme.',
    style: 'letter-modern', color: '#b45309', type: 'letter', rating: 4.4, downloads: 98,
    features: ['Moderne', 'Aérée', 'Dynamique']
  },
  {
    id: 7, name: 'Lettre Créative', filename: 'lettre_2.docx', category: 'Lettre de motivation',
    description: 'Pour se démarquer dans les secteurs créatifs.',
    style: 'letter-creative', color: '#7c3aed', type: 'letter', rating: 4.3, downloads: 65,
    features: ['Distinctive', 'Originale', 'Créative']
  },
  {
    id: 8, name: 'Lettre Minimaliste', filename: 'lettre_3.docx', category: 'Lettre de motivation',
    description: 'Simplicité et clarté pour une lecture fluide.',
    style: 'letter-minimalist', color: '#334155', type: 'letter', rating: 4.6, downloads: 112,
    features: ['Épurée', 'Claire', 'Directe']
  }
];

const INITIAL_FORM = {
  fullName: '', email: '', phone: '', location: '', jobTitle: '', linkedin: '',
  profileSummary: '',
  workCompany1: '', workRole1: '', workPeriod1: '', workBullets1: '',
  workCompany2: '', workRole2: '', workPeriod2: '', workBullets2: '',
  educationSchool1: '', educationDegree1: '',
  educationSchool2: '', educationDegree2: '',
  keySkills: '',
  recipientCompany: '', recipientAddress: '', letterSubject: '',
  letterDate: new Date().toLocaleDateString('fr-FR'),
  salutation: 'Madame, Monsieur,',
  coverLetter: '',
  closing: 'Cordialement,'
};

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */
const parseBullets = (txt) => (txt || '').split('\n').map(l => l.trim()).filter(Boolean);
const joinContact = (d) => [d.phone, d.email, d.location, d.linkedin].filter(Boolean).join('  •  ');
const escapeHtml = (s) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ═══════════════════════════════════════════════════════════════
   COMPOSANTS PARTAGÉS DES TEMPLATES
   ATS-optimisés : structure linéaire, sans colonnes CSS complexes
   ═══════════════════════════════════════════════════════════════ */

/* Section title — trait + texte majuscule */
const CVSection = ({ title, color, children, topMargin = '10px' }) => (
  <div style={{ marginTop: topMargin, marginBottom: '6px' }}>
    <div style={{
      display: 'flex', alignItems: 'center', gap: '6px',
      borderBottom: `1.5px solid ${color}`, paddingBottom: '3px', marginBottom: '6px'
    }}>
      <span style={{
        fontSize: '7.5pt', fontWeight: 700, textTransform: 'uppercase',
        letterSpacing: '0.08em', color: color, fontFamily: 'Arial, sans-serif'
      }}>{title}</span>
    </div>
    {children}
  </div>
);

/* Bloc expérience */
const ExpBlock = ({ company, role, period, bullets, fallbackCompany, fallbackRole, fallbackPeriod, fallbackBullets }) => {
  const c = company || fallbackCompany;
  const r = role || fallbackRole;
  const p = period || fallbackPeriod;
  const b = parseBullets(bullets || fallbackBullets);
  if (!c && !r) return null;
  return (
    <div style={{ marginBottom: '7px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: '8pt', fontWeight: 700, color: '#111827', fontFamily: 'Arial, sans-serif' }}>{c}</span>
        <span style={{ fontSize: '7pt', color: '#6b7280', fontFamily: 'Arial, sans-serif', whiteSpace: 'nowrap', marginLeft: '8px' }}>{p}</span>
      </div>
      <div style={{ fontSize: '7.5pt', fontStyle: 'italic', color: '#374151', fontFamily: 'Arial, sans-serif', marginBottom: '3px' }}>{r}</div>
      <ul style={{ margin: '2px 0 0 14px', padding: 0, fontSize: '7.5pt', color: '#374151', fontFamily: 'Arial, sans-serif', lineHeight: 1.5 }}>
        {b.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
    </div>
  );
};

/* Bloc formation */
const EduBlock = ({ school, degree, period, fallbackSchool, fallbackDegree }) => {
  const s = school || fallbackSchool;
  const d = degree || fallbackDegree;
  if (!s && !d) return null;
  return (
    <div style={{ marginBottom: '5px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: '8pt', fontWeight: 700, color: '#111827', fontFamily: 'Arial, sans-serif' }}>{s}</span>
        {period && <span style={{ fontSize: '7pt', color: '#6b7280', fontFamily: 'Arial, sans-serif' }}>{period}</span>}
      </div>
      <div style={{ fontSize: '7.5pt', color: '#374151', fontFamily: 'Arial, sans-serif' }}>{d}</div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   STYLES COMMUNS DES DOCUMENTS (pour cohérence preview/export)
   ═══════════════════════════════════════════════════════════════ */
const DOC_BASE = {
  background: '#ffffff',
  color: '#111827',
  width: '100%',
  minHeight: '100%',
  boxSizing: 'border-box',
};

/* ═══════════════════════════════════════════════════════════════
   CV MODERNE — structure linéaire ATS, header centré
   ═══════════════════════════════════════════════════════════════ */
const RenderModernCV = ({ data, color }) => {
  const c = joinContact(data) || '06 12 34 56 78  •  email@exemple.com  •  Paris';
  return (
    <div style={{ ...DOC_BASE, fontFamily: 'Arial, sans-serif', padding: '28px 32px', fontSize: '8.5pt', lineHeight: 1.45 }}>
      {/* En-tête */}
      <header style={{ textAlign: 'center', marginBottom: '12px', paddingBottom: '10px', borderBottom: `2px solid ${color}` }}>
        <h1 style={{ margin: 0, fontSize: '17pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#111827', fontFamily: 'Arial, sans-serif' }}>
          {data.fullName || 'MARIE DUPONT'}
        </h1>
        <p style={{ margin: '3px 0 0', fontSize: '9.5pt', color: color, fontWeight: 600, fontFamily: 'Arial, sans-serif' }}>
          {data.jobTitle || 'Chef de projet digital'}
        </p>
        <p style={{ margin: '4px 0 0', fontSize: '7.5pt', color: '#4b5563', fontFamily: 'Arial, sans-serif' }}>{c}</p>
      </header>

      <CVSection title="Profil professionnel" color={color} topMargin="0">
        <p style={{ fontSize: '7.5pt', lineHeight: 1.55, color: '#374151', textAlign: 'justify', margin: 0, fontFamily: 'Arial, sans-serif' }}>
          {data.profileSummary || 'Résumé professionnel mettant en avant votre expertise, vos réalisations clés et votre valeur ajoutée pour l\'entreprise.'}
        </p>
      </CVSection>

      <CVSection title="Expérience professionnelle" color={color}>
        <ExpBlock company={data.workCompany1} role={data.workRole1} period={data.workPeriod1} bullets={data.workBullets1}
          fallbackCompany="Agence Exemple, Paris" fallbackRole="Chef de projet" fallbackPeriod="Jan 20XX – Présent"
          fallbackBullets="Pilotage de projets digitaux de A à Z\nCoordination d'équipes pluridisciplinaires (5 personnes)\nOptimisation des processus, gain de 20% d'efficacité" />
        <ExpBlock company={data.workCompany2} role={data.workRole2} period={data.workPeriod2} bullets={data.workBullets2}
          fallbackCompany="Studio Numérique, Lyon" fallbackRole="Designer senior" fallbackPeriod="Sept 20XX – Déc 20XX"
          fallbackBullets="Conception d'identités visuelles pour 30+ clients\nDirection artistique de campagnes digitales" />
      </CVSection>

      <CVSection title="Formation" color={color}>
        <EduBlock school={data.educationSchool1} degree={data.educationDegree1}
          fallbackSchool="Université Paris-Sorbonne" fallbackDegree="Master Marketing Digital" />
        <EduBlock school={data.educationSchool2} degree={data.educationDegree2}
          fallbackSchool="Université de Lyon" fallbackDegree="Licence Communication" />
      </CVSection>

      <CVSection title="Compétences clés" color={color}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', fontFamily: 'Arial, sans-serif' }}>
          {parseBullets(data.keySkills || 'Gestion de projet\nAdobe Creative Suite\nAnglais courant\nAgile / Scrum\nSQL\nPowerPoint').map((s, i) => (
            <span key={i} style={{ fontSize: '7pt', padding: '2px 7px', border: `1px solid ${color}40`, borderRadius: '3px', color: '#374151', background: `${color}08` }}>{s}</span>
          ))}
        </div>
      </CVSection>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   CV EXÉCUTIF — 2 colonnes en HTML table (compatible ATS)
   ═══════════════════════════════════════════════════════════════ */
const RenderExecutiveCV = ({ data, color }) => (
  <div style={{ ...DOC_BASE, fontFamily: 'Arial, sans-serif', fontSize: '8.5pt', lineHeight: 1.45 }}>
    {/* Bande header */}
    <div style={{ background: color, padding: '18px 24px', color: '#fff' }}>
      <h1 style={{ margin: 0, fontSize: '16pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#fff', fontFamily: 'Arial, sans-serif' }}>
        {data.fullName || 'ALEX MARTIN'}
      </h1>
      <p style={{ margin: '3px 0 0', fontSize: '9pt', opacity: 0.9, fontFamily: 'Arial, sans-serif' }}>
        {data.jobTitle || 'Directeur de projet'}
      </p>
      <p style={{ margin: '5px 0 0', fontSize: '7pt', opacity: 0.85, fontFamily: 'Arial, sans-serif' }}>
        {[data.phone, data.email, data.location, data.linkedin].filter(Boolean).join('  |  ') || '06 XX XX XX XX  |  email@exemple.com  |  Paris'}
      </p>
    </div>

    {/* Corps : table 2 colonnes ATS-compatible */}
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8.5pt' }}>
      <tbody>
        <tr>
          {/* Colonne gauche — sidebar */}
          <td style={{ width: '34%', padding: '14px 14px 14px 16px', verticalAlign: 'top', borderRight: `2px solid ${color}20`, background: '#f9fafb' }}>
            <div style={{ fontSize: '7.5pt', textTransform: 'uppercase', letterSpacing: '0.08em', color: color, fontWeight: 700, borderBottom: `1.5px solid ${color}`, paddingBottom: '3px', marginBottom: '6px', fontFamily: 'Arial, sans-serif' }}>Compétences</div>
            <ul style={{ margin: '0 0 10px 12px', padding: 0, fontSize: '7.5pt', color: '#374151', lineHeight: 1.6, fontFamily: 'Arial, sans-serif' }}>
              {parseBullets(data.keySkills || 'Leadership\nGestion de budget\nNégociation\nAngais C1\nExcel avancé\nPowerPoint').map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>

            <div style={{ fontSize: '7.5pt', textTransform: 'uppercase', letterSpacing: '0.08em', color: color, fontWeight: 700, borderBottom: `1.5px solid ${color}`, paddingBottom: '3px', marginBottom: '6px', fontFamily: 'Arial, sans-serif' }}>Formation</div>
            <EduBlock school={data.educationSchool1} degree={data.educationDegree1}
              fallbackSchool="HEC Paris" fallbackDegree="Master Management" />
            <EduBlock school={data.educationSchool2} degree={data.educationDegree2}
              fallbackSchool="Paris-Dauphine" fallbackDegree="Bachelor Économie" />
          </td>

          {/* Colonne droite — contenu principal */}
          <td style={{ width: '66%', padding: '14px 16px', verticalAlign: 'top' }}>
            <div style={{ fontSize: '7.5pt', textTransform: 'uppercase', letterSpacing: '0.08em', color: color, fontWeight: 700, borderBottom: `1.5px solid ${color}`, paddingBottom: '3px', marginBottom: '6px', fontFamily: 'Arial, sans-serif' }}>Profil</div>
            <p style={{ fontSize: '7.5pt', lineHeight: 1.55, color: '#374151', margin: '0 0 10px', textAlign: 'justify', fontFamily: 'Arial, sans-serif' }}>
              {data.profileSummary || 'Manager expérimenté avec une solide expertise en pilotage de projets complexes, direction d\'équipes et gestion budgétaire dans des environnements internationaux.'}
            </p>

            <div style={{ fontSize: '7.5pt', textTransform: 'uppercase', letterSpacing: '0.08em', color: color, fontWeight: 700, borderBottom: `1.5px solid ${color}`, paddingBottom: '3px', marginBottom: '6px', fontFamily: 'Arial, sans-serif' }}>Expérience professionnelle</div>
            <ExpBlock company={data.workCompany1} role={data.workRole1} period={data.workPeriod1} bullets={data.workBullets1}
              fallbackCompany="Groupe Industriel, Paris" fallbackRole="Directeur de projet senior" fallbackPeriod="20XX – Présent"
              fallbackBullets="Pilotage d'un portefeuille de 8M€\nManagement de 15 collaborateurs\nDelivery dans les délais et budget" />
            <ExpBlock company={data.workCompany2} role={data.workRole2} period={data.workPeriod2} bullets={data.workBullets2}
              fallbackCompany="Consulting & Co, Lyon" fallbackRole="Chef de projet" fallbackPeriod="20XX – 20XX"
              fallbackBullets="Accompagnement PME en transformation\nRéduction des coûts opérationnels de 18%" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   CV MINIMALISTE — typographie fine, hiérarchie claire
   ═══════════════════════════════════════════════════════════════ */
const RenderMinimalistCV = ({ data, color }) => (
  <div style={{ ...DOC_BASE, fontFamily: 'Arial, sans-serif', padding: '28px 34px', fontSize: '8.5pt', lineHeight: 1.5 }}>
    {/* Header bicolonne */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid #d1d5db', paddingBottom: '10px', marginBottom: '12px' }}>
      <div>
        <h1 style={{ margin: 0, fontSize: '18pt', fontWeight: 300, letterSpacing: '-0.02em', color: '#111827', fontFamily: 'Arial, sans-serif' }}>
          {data.fullName || 'Jean Dupont'}
        </h1>
        <p style={{ margin: '3px 0 0', color: color, fontSize: '8.5pt', fontWeight: 500, fontFamily: 'Arial, sans-serif' }}>{data.jobTitle || 'Product Manager'}</p>
      </div>
      <div style={{ textAlign: 'right', fontSize: '7pt', color: '#6b7280', lineHeight: 1.7, fontFamily: 'Arial, sans-serif' }}>
        <div>{data.email || 'jean@email.com'}</div>
        <div>{data.phone || '06 12 34 56 78'}</div>
        <div>{data.location || 'Paris'}</div>
        {data.linkedin && <div>{data.linkedin}</div>}
      </div>
    </div>

    {/* Sections */}
    {[
      {
        title: 'Profil', content: (
          <p style={{ fontSize: '7.5pt', color: '#374151', margin: 0, lineHeight: 1.55, fontFamily: 'Arial, sans-serif' }}>
            {data.profileSummary || 'Product Manager orienté résultats, spécialisé dans le développement produit agile et l\'analyse data pour piloter la croissance.'}
          </p>
        )
      },
      {
        title: 'Expérience', content: (
          <>
            <ExpBlock company={data.workCompany1} role={data.workRole1} period={data.workPeriod1} bullets={data.workBullets1}
              fallbackCompany="TechCorp, Paris" fallbackRole="Product Owner" fallbackPeriod="20XX – Présent"
              fallbackBullets="Roadmap produit & priorisation backlog\nKPIs & analyse de performance\nCoordination dev / design / marketing" />
            <ExpBlock company={data.workCompany2} role={data.workRole2} period={data.workPeriod2} bullets={data.workBullets2}
              fallbackCompany="StartupFlow, Paris" fallbackRole="Chef de produit junior" fallbackPeriod="20XX – 20XX"
              fallbackBullets="Lancement MVP en 3 mois\nCroissance utilisateurs +40%" />
          </>
        )
      },
      {
        title: 'Formation', content: (
          <>
            <EduBlock school={data.educationSchool1} degree={data.educationDegree1} fallbackSchool="HEC Paris" fallbackDegree="Master Stratégie & Digital" />
            <EduBlock school={data.educationSchool2} degree={data.educationDegree2} fallbackSchool="Université Paris" fallbackDegree="Licence Économie" />
          </>
        )
      },
      {
        title: 'Compétences', content: (
          <p style={{ fontSize: '7.5pt', color: '#374151', margin: 0, fontFamily: 'Arial, sans-serif', lineHeight: 1.6 }}>
            {parseBullets(data.keySkills || 'Agile / Scrum\nFigma\nSQL\nAmplitude\nAnglais courant\nJira').join('  •  ')}
          </p>
        )
      }
    ].map(({ title, content }, i) => (
      <div key={i} style={{ marginBottom: '10px' }}>
        <div style={{ fontSize: '7pt', textTransform: 'uppercase', letterSpacing: '0.1em', color: color, fontWeight: 700, marginBottom: '5px', fontFamily: 'Arial, sans-serif' }}>{title}</div>
        {content}
      </div>
    ))}
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   CV ÉLÉGANT — serif, bordures discrètes
   ═══════════════════════════════════════════════════════════════ */
const RenderElegantCV = ({ data, color }) => (
  <div style={{ ...DOC_BASE, fontFamily: 'Georgia, "Times New Roman", serif', padding: '28px 32px', fontSize: '8.5pt', lineHeight: 1.5 }}>
    {/* Header centré */}
    <header style={{ textAlign: 'center', marginBottom: '12px', paddingBottom: '10px', borderBottom: `1px solid ${color}` }}>
      <h1 style={{ margin: 0, fontSize: '16pt', fontWeight: 400, fontVariant: 'small-caps', letterSpacing: '0.09em', color: '#111827', fontFamily: 'Georgia, serif' }}>
        {data.fullName || 'Charles-Henri de Vilmorin'}
      </h1>
      <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '8pt', fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>
        {data.jobTitle || 'Directeur Financier'}
      </p>
      <p style={{ margin: '5px 0 0', fontSize: '7pt', color: '#6b7280', fontFamily: 'Arial, sans-serif' }}>
        {joinContact(data) || '01 23 45 67 89  •  contact@vilmorin.com  •  Paris'}
      </p>
    </header>

    {[
      {
        title: 'Résumé', content: (
          <p style={{ fontSize: '7.5pt', textAlign: 'justify', margin: 0, color: '#374151', fontFamily: 'Georgia, serif', lineHeight: 1.6 }}>
            {data.profileSummary || 'Expert financier avec 15 ans d\'expérience en direction financière, fusion-acquisitions et contrôle de gestion dans des groupes internationaux cotés.'}
          </p>
        )
      },
      {
        title: 'Parcours professionnel', content: (
          <>
            <ExpBlock company={data.workCompany1} role={data.workRole1} period={data.workPeriod1} bullets={data.workBullets1}
              fallbackCompany="Banque Prestige, Paris" fallbackRole="Directeur Financier" fallbackPeriod="20XX – Présent"
              fallbackBullets="Supervision d'un budget de 30M€\nPilotage de 3 fusions-acquisitions\nRéduction des coûts de 12%" />
            <ExpBlock company={data.workCompany2} role={data.workRole2} period={data.workPeriod2} bullets={data.workBullets2}
              fallbackCompany="Audit & Conseil, Lyon" fallbackRole="Auditeur senior" fallbackPeriod="20XX – 20XX"
              fallbackBullets="Audit financier de grands comptes\nDue diligence transactions M&A" />
          </>
        )
      },
      {
        title: 'Formation', content: (
          <>
            <EduBlock school={data.educationSchool1} degree={data.educationDegree1} fallbackSchool="Sciences Po Paris" fallbackDegree="Master Finance & Stratégie" />
            <EduBlock school={data.educationSchool2} degree={data.educationDegree2} fallbackSchool="Université Paris-Dauphine" fallbackDegree="Licence Économie Gestion" />
          </>
        )
      },
      {
        title: 'Compétences clés', content: (
          <ul style={{ margin: '0 0 0 14px', padding: 0, fontSize: '7.5pt', color: '#374151', fontFamily: 'Georgia, serif', lineHeight: 1.6 }}>
            {parseBullets(data.keySkills || 'Analyse financière\nContrôle de gestion\nFusion & Acquisitions\nAnglais courant\nExcel / SAP').map((b, i) => <li key={i}>{b}</li>)}
          </ul>
        )
      }
    ].map(({ title, content }, i) => (
      <div key={i} style={{ marginBottom: '10px', paddingTop: '8px', borderTop: i === 0 ? 'none' : '1px solid #e5e7eb' }}>
        <div style={{ fontSize: '7.5pt', fontVariant: 'small-caps', letterSpacing: '0.07em', color: color, fontWeight: 600, marginBottom: '5px', fontFamily: 'Georgia, serif' }}>{title}</div>
        {content}
      </div>
    ))}
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   LETTRE FORMELLE
   ═══════════════════════════════════════════════════════════════ */
const RenderFormalLetter = ({ data }) => (
  <div style={{ ...DOC_BASE, fontFamily: 'Georgia, "Times New Roman", serif', padding: '28px 34px', fontSize: '9pt', lineHeight: 1.65 }}>
    <div style={{ textAlign: 'right', marginBottom: '16px', fontSize: '8pt', fontFamily: 'Arial, sans-serif', color: '#374151' }}>
      <div style={{ fontWeight: 700, color: '#111827' }}>{data.fullName || 'Nom Prénom'}</div>
      <div>{data.location || 'Adresse, Ville'}</div>
      <div>{data.email || 'email@exemple.com'}</div>
      <div>{data.phone || 'Téléphone'}</div>
    </div>
    <div style={{ marginBottom: '16px', fontSize: '8pt', fontFamily: 'Arial, sans-serif', color: '#374151' }}>
      <div style={{ fontWeight: 700, color: '#111827' }}>{data.recipientCompany || 'Entreprise destinataire'}</div>
      <div>{data.recipientAddress || 'Adresse de l\'entreprise'}</div>
    </div>
    <div style={{ marginBottom: '16px', textAlign: 'right', fontSize: '8pt', fontFamily: 'Arial, sans-serif', color: '#374151' }}>{data.letterDate}</div>
    <div style={{ marginBottom: '12px', fontWeight: 700, fontSize: '8.5pt', fontFamily: 'Arial, sans-serif' }}>Objet : {data.letterSubject || 'Candidature au poste de...'}</div>
    <div style={{ marginBottom: '14px', fontSize: '8.5pt', fontFamily: 'Georgia, serif' }}>{data.salutation}</div>
    <div style={{ textAlign: 'justify', whiteSpace: 'pre-wrap', marginBottom: '14px', fontSize: '8.5pt', fontFamily: 'Georgia, serif', lineHeight: 1.65, color: '#1f2937' }}>
      {data.coverLetter || 'Corps de la lettre de motivation. Décrivez ici vos motivations, vos compétences et la valeur que vous apporteriez à l\'entreprise.'}
    </div>
    <div style={{ fontSize: '8.5pt', fontFamily: 'Georgia, serif' }}>{data.closing}</div>
    <div style={{ marginTop: '24px', fontWeight: 700, fontSize: '9pt', fontFamily: 'Arial, sans-serif' }}>{data.fullName || 'Nom Prénom'}</div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   LETTRE MODERNE
   ═══════════════════════════════════════════════════════════════ */
const RenderModernLetter = ({ data, color }) => (
  <div style={{ ...DOC_BASE, fontFamily: 'Arial, sans-serif', fontSize: '9pt', lineHeight: 1.6 }}>
    <div style={{ background: color, padding: '16px 24px', color: '#fff' }}>
      <div style={{ fontSize: '13pt', fontWeight: 700, color: '#fff' }}>{data.fullName || 'Nom Prénom'}</div>
      <div style={{ fontSize: '7.5pt', opacity: 0.9, marginTop: '3px' }}>
        {[data.email, data.phone, data.location].filter(Boolean).join('  •  ') || 'email@exemple.com  •  06 XX XX XX XX  •  Paris'}
      </div>
    </div>
    <div style={{ padding: '18px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8pt', marginBottom: '14px', color: '#374151' }}>
        <div>
          <div style={{ fontWeight: 700, color: '#111827' }}>{data.recipientCompany || 'Entreprise'}</div>
          <div>{data.recipientAddress || 'Adresse'}</div>
        </div>
        <div style={{ color: '#6b7280' }}>{data.letterDate}</div>
      </div>
      <div style={{ fontWeight: 700, fontSize: '8.5pt', marginBottom: '12px', color: color }}>{data.letterSubject ? `Objet : ${data.letterSubject}` : 'Objet de la candidature'}</div>
      <div style={{ marginBottom: '10px', fontSize: '8.5pt' }}>{data.salutation}</div>
      <div style={{ textAlign: 'justify', whiteSpace: 'pre-wrap', fontSize: '8.5pt', marginBottom: '12px', color: '#1f2937', lineHeight: 1.65 }}>
        {data.coverLetter || 'Votre lettre de motivation...'}
      </div>
      <div style={{ fontSize: '8.5pt' }}>{data.closing}</div>
      <div style={{ marginTop: '18px', fontWeight: 700, fontSize: '9pt' }}>{data.fullName}</div>
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   LETTRE CRÉATIVE
   ═══════════════════════════════════════════════════════════════ */
const RenderCreativeLetter = ({ data, color }) => (
  <div style={{ ...DOC_BASE, fontFamily: 'Arial, sans-serif', fontSize: '9pt', lineHeight: 1.6 }}>
    <div style={{ padding: '18px 24px 14px', borderLeft: `4px solid ${color}` }}>
      <div style={{ fontSize: '14pt', fontWeight: 700, color: color }}>{data.fullName || 'Nom Prénom'}</div>
      <div style={{ fontSize: '7.5pt', color: '#6b7280', marginTop: '3px' }}>
        {[data.email, data.phone, data.location].filter(Boolean).join('  •  ') || 'email@exemple.com  •  06 XX XX XX XX  •  Paris'}
      </div>
    </div>
    <div style={{ padding: '10px 24px 18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8pt', marginBottom: '14px', color: '#374151', borderBottom: `1px solid ${color}25`, paddingBottom: '10px' }}>
        <div>
          <div style={{ fontWeight: 700, color: '#111827' }}>{data.recipientCompany || 'Entreprise'}</div>
          <div>{data.recipientAddress || 'Adresse'}</div>
        </div>
        <div style={{ color: '#6b7280' }}>{data.letterDate}</div>
      </div>
      <div style={{ fontWeight: 700, fontSize: '8.5pt', marginBottom: '12px', borderLeft: `3px solid ${color}`, paddingLeft: '8px', color: '#111827' }}>
        {data.letterSubject ? `Objet : ${data.letterSubject}` : 'Objet de la candidature'}
      </div>
      <div style={{ marginBottom: '10px', fontSize: '8.5pt' }}>{data.salutation}</div>
      <div style={{ textAlign: 'justify', whiteSpace: 'pre-wrap', fontSize: '8.5pt', marginBottom: '12px', color: '#1f2937', lineHeight: 1.65 }}>
        {data.coverLetter || 'Votre lettre de motivation...'}
      </div>
      <div style={{ fontSize: '8.5pt' }}>{data.closing}</div>
      <div style={{ marginTop: '18px', fontWeight: 700, fontSize: '9pt', color: color }}>{data.fullName}</div>
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   LETTRE MINIMALISTE
   ═══════════════════════════════════════════════════════════════ */
const RenderMinimalistLetter = ({ data }) => (
  <div style={{ ...DOC_BASE, fontFamily: 'Arial, sans-serif', padding: '28px 36px', fontSize: '9pt', lineHeight: 1.7, color: '#1f2937' }}>
    <div style={{ marginBottom: '18px' }}>
      <div style={{ fontSize: '12pt', fontWeight: 400, letterSpacing: '0.04em', color: '#111827' }}>{data.fullName || 'Nom Prénom'}</div>
      <div style={{ fontSize: '7.5pt', color: '#9ca3af', marginTop: '3px' }}>
        {[data.email, data.phone, data.location].filter(Boolean).join('  •  ') || 'email@exemple.com  •  06 XX XX XX XX  •  Paris'}
      </div>
    </div>
    <div style={{ height: '1px', background: '#e5e7eb', marginBottom: '16px' }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8pt', marginBottom: '16px', color: '#4b5563' }}>
      <div>
        <div style={{ color: '#111827' }}>{data.recipientCompany || 'Entreprise'}</div>
        <div>{data.recipientAddress || 'Adresse'}</div>
      </div>
      <div>{data.letterDate}</div>
    </div>
    <div style={{ fontWeight: 500, fontSize: '8.5pt', marginBottom: '16px', color: '#374151' }}>
      {data.letterSubject ? `Objet : ${data.letterSubject}` : ''}
    </div>
    <div style={{ fontSize: '8.5pt', marginBottom: '14px', color: '#374151' }}>{data.salutation}</div>
    <div style={{ textAlign: 'justify', whiteSpace: 'pre-wrap', fontSize: '8.5pt', marginBottom: '14px', color: '#374151', lineHeight: 1.7 }}>
      {data.coverLetter || 'Votre lettre de motivation...'}
    </div>
    <div style={{ fontSize: '8.5pt', color: '#374151' }}>{data.closing}</div>
    <div style={{ marginTop: '22px', fontSize: '9pt', fontWeight: 500 }}>{data.fullName}</div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   SÉLECTEUR DE RENDU
   ═══════════════════════════════════════════════════════════════ */
const TemplateRenderer = ({ template, data }) => {
  const props = { data, color: template.color };
  switch (template.style) {
    case 'modern':           return <RenderModernCV {...props} />;
    case 'executive':        return <RenderExecutiveCV {...props} />;
    case 'minimalist':       return <RenderMinimalistCV {...props} />;
    case 'elegant':          return <RenderElegantCV {...props} />;
    case 'letter-formal':    return <RenderFormalLetter {...props} />;
    case 'letter-modern':    return <RenderModernLetter {...props} />;
    case 'letter-creative':  return <RenderCreativeLetter {...props} />;
    case 'letter-minimalist':return <RenderMinimalistLetter {...props} />;
    default:                 return <RenderModernCV {...props} />;
  }
};

/* ═══════════════════════════════════════════════════════════════
   MINIATURES (ThumbRenderer) — représentation abstraite fidèle
   ═══════════════════════════════════════════════════════════════ */
const ThumbModern = ({ color }) => (
  <div style={{ width: '100%', height: '100%', background: '#fff', padding: '10px 10px 8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
    <div style={{ height: '24px', borderBottom: `2px solid ${color}`, marginBottom: '4px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}>
      <div style={{ height: '5px', width: '50%', background: '#1f2937', borderRadius: '2px' }} />
      <div style={{ height: '3px', width: '35%', background: color, borderRadius: '2px', opacity: 0.7 }} />
    </div>
    <div style={{ height: '3px', width: '100%', background: '#f3f4f6', borderRadius: '2px' }} />
    <div style={{ height: '3px', width: '90%', background: '#f3f4f6', borderRadius: '2px' }} />
    <div style={{ height: '2px', width: '60%', background: color, opacity: 0.5, borderRadius: '2px', marginTop: '3px' }} />
    <div style={{ height: '3px', width: '95%', background: '#f3f4f6', borderRadius: '2px' }} />
    <div style={{ height: '3px', width: '80%', background: '#f3f4f6', borderRadius: '2px' }} />
    <div style={{ height: '2px', width: '60%', background: color, opacity: 0.5, borderRadius: '2px', marginTop: '2px' }} />
    <div style={{ height: '3px', width: '85%', background: '#f3f4f6', borderRadius: '2px' }} />
  </div>
);

const ThumbExecutive = ({ color }) => (
  <div style={{ width: '100%', height: '100%', background: '#fff', display: 'flex', flexDirection: 'column' }}>
    <div style={{ height: '18px', background: color, display: 'flex', alignItems: 'center', padding: '0 8px', gap: '4px' }}>
      <div style={{ height: '4px', width: '40%', background: 'rgba(255,255,255,0.6)', borderRadius: '2px' }} />
    </div>
    <div style={{ flex: 1, display: 'flex' }}>
      <div style={{ width: '33%', background: '#f9fafb', padding: '6px 5px', display: 'flex', flexDirection: 'column', gap: '3px', borderRight: `1.5px solid ${color}20` }}>
        <div style={{ height: '3px', width: '70%', background: color, borderRadius: '1px', opacity: 0.7 }} />
        <div style={{ height: '2.5px', background: '#e5e7eb', borderRadius: '1px' }} />
        <div style={{ height: '2.5px', width: '80%', background: '#e5e7eb', borderRadius: '1px' }} />
        <div style={{ height: '2.5px', width: '60%', background: '#e5e7eb', borderRadius: '1px' }} />
      </div>
      <div style={{ flex: 1, padding: '6px 5px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ height: '3px', width: '80%', background: color, borderRadius: '1px', opacity: 0.7 }} />
        <div style={{ height: '2.5px', background: '#f3f4f6', borderRadius: '1px' }} />
        <div style={{ height: '2.5px', width: '90%', background: '#f3f4f6', borderRadius: '1px' }} />
        <div style={{ height: '2.5px', width: '75%', background: '#f3f4f6', borderRadius: '1px' }} />
      </div>
    </div>
  </div>
);

const ThumbMinimalist = ({ color }) => (
  <div style={{ width: '100%', height: '100%', background: '#fff', padding: '12px 12px 10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid #e5e7eb', paddingBottom: '4px' }}>
      <div style={{ height: '6px', width: '45%', background: '#1f2937', borderRadius: '2px', opacity: 0.8 }} />
      <div style={{ height: '3px', width: '25%', background: '#9ca3af', borderRadius: '2px' }} />
    </div>
    <div style={{ height: '2.5px', width: '30%', background: color, borderRadius: '1px', opacity: 0.7 }} />
    <div style={{ height: '2.5px', background: '#f3f4f6', borderRadius: '1px' }} />
    <div style={{ height: '2.5px', width: '85%', background: '#f3f4f6', borderRadius: '1px' }} />
    <div style={{ height: '2.5px', width: '30%', background: color, borderRadius: '1px', opacity: 0.7, marginTop: '2px' }} />
    <div style={{ height: '2.5px', width: '90%', background: '#f3f4f6', borderRadius: '1px' }} />
    <div style={{ height: '2.5px', width: '75%', background: '#f3f4f6', borderRadius: '1px' }} />
  </div>
);

const ThumbElegant = ({ color }) => (
  <div style={{ width: '100%', height: '100%', background: '#fff', padding: '10px 10px 8px', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
    <div style={{ height: '5px', width: '55%', background: '#1f2937', borderRadius: '1px', opacity: 0.8 }} />
    <div style={{ height: '3px', width: '38%', background: '#9ca3af', borderRadius: '1px' }} />
    <div style={{ width: '100%', borderBottom: `1px solid ${color}`, margin: '3px 0' }} />
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '3px' }}>
      <div style={{ height: '2.5px', width: '30%', background: color, borderRadius: '1px', opacity: 0.7 }} />
      <div style={{ height: '2.5px', background: '#f3f4f6', borderRadius: '1px' }} />
      <div style={{ height: '2.5px', width: '85%', background: '#f3f4f6', borderRadius: '1px' }} />
    </div>
    <div style={{ width: '100%', borderTop: '1px solid #e5e7eb', paddingTop: '3px', display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '2px' }}>
      <div style={{ height: '2.5px', width: '30%', background: color, borderRadius: '1px', opacity: 0.7 }} />
      <div style={{ height: '2.5px', background: '#f3f4f6', borderRadius: '1px' }} />
    </div>
  </div>
);

const ThumbLetter = ({ color, variant }) => (
  <div style={{ width: '100%', height: '100%', background: '#fff', display: 'flex', flexDirection: 'column' }}>
    {variant === 'modern' && (
      <div style={{ height: '16px', background: color, margin: 0, borderRadius: '0' }} />
    )}
    <div style={{ flex: 1, padding: variant === 'modern' ? '6px 8px' : '8px 8px' }}>
      {variant === 'creative' && (
        <div style={{ borderLeft: `3px solid ${color}`, paddingLeft: '5px', marginBottom: '5px' }}>
          <div style={{ height: '4px', width: '45%', background: color, borderRadius: '1px', opacity: 0.8 }} />
        </div>
      )}
      {variant === 'formal' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginBottom: '5px', gap: '2px' }}>
          <div style={{ height: '3px', width: '35%', background: '#1f2937', borderRadius: '1px', opacity: 0.6 }} />
          <div style={{ height: '2px', width: '30%', background: '#9ca3af', borderRadius: '1px' }} />
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5px' }}>
        <div style={{ height: '2px', width: '55%', background: '#e5e7eb', borderRadius: '1px' }} />
        <div style={{ height: '2px', width: '90%', background: '#f3f4f6', borderRadius: '1px' }} />
        <div style={{ height: '2px', width: '85%', background: '#f3f4f6', borderRadius: '1px' }} />
        <div style={{ height: '2px', width: '80%', background: '#f3f4f6', borderRadius: '1px' }} />
        <div style={{ height: '2px', width: '88%', background: '#f3f4f6', borderRadius: '1px' }} />
        <div style={{ height: '2px', width: '30%', background: '#f3f4f6', borderRadius: '1px' }} />
      </div>
    </div>
  </div>
);

const ThumbRenderer = ({ template }) => {
  const p = { color: template.color };
  if (template.type === 'letter') {
    const variantMap = { 'letter-modern': 'modern', 'letter-creative': 'creative', 'letter-minimalist': 'minimalist' };
    return <ThumbLetter {...p} variant={variantMap[template.style] || 'formal'} />;
  }
  switch (template.style) {
    case 'modern':     return <ThumbModern {...p} />;
    case 'executive':  return <ThumbExecutive {...p} />;
    case 'minimalist': return <ThumbMinimalist {...p} />;
    case 'elegant':    return <ThumbElegant {...p} />;
    default:           return <ThumbModern {...p} />;
  }
};

/* ═══════════════════════════════════════════════════════════════
   GÉNÉRATION WORD (HTML compatible Microsoft Word)
   ═══════════════════════════════════════════════════════════════ */
const renderWordJob = (comp, role, per, bullets) => {
  if (!comp && !role) return '';
  const b = parseBullets(bullets).map(l => `<li style="font-size:10.5px;color:#374151;margin-bottom:2px;">${escapeHtml(l)}</li>`).join('');
  return `<div style="margin-bottom:10px;">
    <table style="width:100%;border-collapse:collapse;"><tr>
      <td style="font-weight:700;font-size:10.5px;color:#111827;">${escapeHtml(comp || '')}</td>
      <td style="text-align:right;font-size:10px;color:#6b7280;white-space:nowrap;">${escapeHtml(per || '')}</td>
    </tr></table>
    <div style="font-size:10px;font-style:italic;color:#374151;margin-bottom:3px;">${escapeHtml(role || '')}</div>
    <ul style="margin:3px 0 0 16px;padding:0;">${b}</ul>
  </div>`;
};

const renderWordEdu = (sch, deg) => {
  if (!sch && !deg) return '';
  return `<div style="margin-bottom:7px;">
    <div style="font-weight:700;font-size:10.5px;color:#111827;">${escapeHtml(sch || '')}</div>
    <div style="font-size:10px;color:#374151;">${escapeHtml(deg || '')}</div>
  </div>`;
};

const wordSection = (title, color, content) => `
  <div style="margin-top:14px;border-bottom:1.5px solid ${color};padding-bottom:2px;margin-bottom:7px;">
    <span style="font-size:9px;text-transform:uppercase;letter-spacing:1px;font-weight:700;color:${color};font-family:Arial,sans-serif;">${title}</span>
  </div>
  ${content}
`;

const generateWordHTML = (style, data, color) => {
  const name = escapeHtml(data.fullName || 'NOM PRÉNOM');
  const contact = escapeHtml(joinContact(data) || 'Tél • Email • Ville');
  const summary = escapeHtml(data.profileSummary || '');
  const skills = parseBullets(data.keySkills).map(s => `<li style="font-size:10.5px;color:#374151;">${escapeHtml(s)}</li>`).join('');

  let body = '';

  if (style === 'modern') {
    body = `<div style="font-family:Arial,sans-serif;color:#1f2937;max-width:720px;margin:0 auto;padding:32px;">
      <div style="text-align:center;border-bottom:2px solid ${color};padding-bottom:14px;margin-bottom:16px;">
        <h1 style="margin:0;font-size:22px;text-transform:uppercase;letter-spacing:1.5px;color:#111827;">${name}</h1>
        <p style="margin:5px 0 0;color:${color};font-size:12px;font-weight:600;">${escapeHtml(data.jobTitle || '')}</p>
        <p style="margin:5px 0 0;font-size:10px;color:#4b5563;">${contact}</p>
      </div>
      ${wordSection('Profil professionnel', color, `<p style="font-size:10.5px;line-height:1.5;text-align:justify;">${summary}</p>`)}
      ${wordSection('Expérience professionnelle', color, renderWordJob(data.workCompany1, data.workRole1, data.workPeriod1, data.workBullets1) + renderWordJob(data.workCompany2, data.workRole2, data.workPeriod2, data.workBullets2))}
      ${wordSection('Formation', color, renderWordEdu(data.educationSchool1, data.educationDegree1) + renderWordEdu(data.educationSchool2, data.educationDegree2))}
      ${wordSection('Compétences clés', color, `<ul style="margin:0 0 0 16px;padding:0;">${skills}</ul>`)}
    </div>`;

  } else if (style === 'executive') {
    body = `<div style="font-family:Arial,sans-serif;color:#1f2937;max-width:720px;margin:0 auto;">
      <div style="background:${color};padding:20px 24px;color:#fff;">
        <h1 style="margin:0;font-size:20px;text-transform:uppercase;letter-spacing:1px;color:#fff;">${name}</h1>
        <p style="margin:4px 0 0;font-size:11px;opacity:0.9;">${escapeHtml(data.jobTitle || '')}</p>
        <p style="margin:5px 0 0;font-size:10px;opacity:0.85;">${contact}</p>
      </div>
      <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;">
        <tr>
          <td style="width:33%;background:#f9fafb;padding:14px 12px;vertical-align:top;border-right:2px solid ${color}20;">
            ${wordSection('Compétences', color, `<ul style="margin:0 0 10px 14px;padding:0;font-size:10.5px;">${skills}</ul>`)}
            ${wordSection('Formation', color, renderWordEdu(data.educationSchool1, data.educationDegree1) + renderWordEdu(data.educationSchool2, data.educationDegree2))}
          </td>
          <td style="width:67%;padding:14px 16px;vertical-align:top;">
            ${wordSection('Profil', color, `<p style="font-size:10.5px;line-height:1.5;text-align:justify;">${summary}</p>`)}
            ${wordSection('Expérience professionnelle', color, renderWordJob(data.workCompany1, data.workRole1, data.workPeriod1, data.workBullets1) + renderWordJob(data.workCompany2, data.workRole2, data.workPeriod2, data.workBullets2))}
          </td>
        </tr>
      </table>
    </div>`;

  } else if (style === 'minimalist') {
    body = `<div style="font-family:Arial,sans-serif;color:#1f2937;padding:32px 36px;max-width:720px;margin:0 auto;">
      <table style="width:100%;border-collapse:collapse;border-bottom:1px solid #d1d5db;padding-bottom:12px;margin-bottom:14px;"><tr>
        <td style="vertical-align:bottom;">
          <h1 style="margin:0;font-size:24px;font-weight:300;letter-spacing:-0.5px;color:#111827;">${name}</h1>
          <p style="margin:4px 0 0;color:${color};font-size:11px;font-weight:500;">${escapeHtml(data.jobTitle || '')}</p>
        </td>
        <td style="text-align:right;vertical-align:bottom;font-size:10px;color:#6b7280;line-height:1.6;">
          ${escapeHtml(data.email || '')}<br>${escapeHtml(data.phone || '')}<br>${escapeHtml(data.location || '')}
        </td>
      </tr></table>
      <div style="font-size:9px;text-transform:uppercase;letter-spacing:1.5px;color:${color};font-weight:700;margin-bottom:5px;">Profil</div>
      <p style="font-size:10.5px;line-height:1.5;margin-bottom:12px;">${summary}</p>
      <div style="font-size:9px;text-transform:uppercase;letter-spacing:1.5px;color:${color};font-weight:700;margin-bottom:5px;">Expérience</div>
      ${renderWordJob(data.workCompany1, data.workRole1, data.workPeriod1, data.workBullets1)}
      ${renderWordJob(data.workCompany2, data.workRole2, data.workPeriod2, data.workBullets2)}
      <div style="font-size:9px;text-transform:uppercase;letter-spacing:1.5px;color:${color};font-weight:700;margin-top:12px;margin-bottom:5px;">Formation</div>
      ${renderWordEdu(data.educationSchool1, data.educationDegree1)}
      ${renderWordEdu(data.educationSchool2, data.educationDegree2)}
      <div style="font-size:9px;text-transform:uppercase;letter-spacing:1.5px;color:${color};font-weight:700;margin-top:12px;margin-bottom:5px;">Compétences</div>
      <p style="font-size:10.5px;color:#374151;">${parseBullets(data.keySkills).map(s => escapeHtml(s)).join('  •  ')}</p>
    </div>`;

  } else if (style === 'elegant') {
    body = `<div style="font-family:Georgia,serif;color:#1f2937;padding:32px;max-width:720px;margin:0 auto;">
      <div style="text-align:center;border-bottom:1px solid ${color};padding-bottom:14px;margin-bottom:14px;">
        <h1 style="margin:0;font-size:20px;font-variant:small-caps;letter-spacing:2px;font-weight:400;color:#111827;">${name}</h1>
        <p style="margin:5px 0 0;font-size:11px;color:#6b7280;font-style:italic;">${escapeHtml(data.jobTitle || '')}</p>
        <p style="margin:5px 0 0;font-size:10px;color:#6b7280;font-family:Arial,sans-serif;">${contact}</p>
      </div>
      <div style="border-top:1px solid #e5e7eb;padding-top:10px;margin-top:10px;">
        <div style="font-size:10px;font-variant:small-caps;letter-spacing:1px;color:${color};margin-bottom:6px;">Résumé</div>
        <p style="font-size:10.5px;text-align:justify;line-height:1.55;">${summary}</p>
      </div>
      <div style="border-top:1px solid #e5e7eb;padding-top:10px;margin-top:10px;">
        <div style="font-size:10px;font-variant:small-caps;letter-spacing:1px;color:${color};margin-bottom:6px;">Parcours professionnel</div>
        ${renderWordJob(data.workCompany1, data.workRole1, data.workPeriod1, data.workBullets1)}
        ${renderWordJob(data.workCompany2, data.workRole2, data.workPeriod2, data.workBullets2)}
      </div>
      <div style="border-top:1px solid #e5e7eb;padding-top:10px;margin-top:10px;">
        <div style="font-size:10px;font-variant:small-caps;letter-spacing:1px;color:${color};margin-bottom:6px;">Formation</div>
        ${renderWordEdu(data.educationSchool1, data.educationDegree1)}
        ${renderWordEdu(data.educationSchool2, data.educationDegree2)}
      </div>
    </div>`;

  } else if (style.startsWith('letter')) {
    const isFormal = style === 'letter-formal';
    const isModern = style === 'letter-modern';
    const isCreative = style === 'letter-creative';
    const n = escapeHtml(data.fullName || 'Nom Prénom');
    body = `<div style="font-family:${isFormal ? 'Georgia,serif' : 'Arial,sans-serif'};color:#1f2937;padding:${isModern ? '0' : '28px 36px'};max-width:720px;margin:0 auto;font-size:11px;line-height:1.6;">
      ${isModern ? `<div style="background:${color};padding:18px 24px;color:#fff;margin-bottom:18px;"><div style="font-size:16px;font-weight:700;">${n}</div><div style="font-size:10px;opacity:0.9;margin-top:3px;">${escapeHtml(data.email || '')} • ${escapeHtml(data.phone || '')}</div></div><div style="padding:0 24px;">` : ''}
      ${isCreative ? `<div style="border-left:4px solid ${color};padding-left:10px;margin-bottom:16px;"><div style="font-size:15px;font-weight:700;color:${color};">${n}</div><div style="font-size:10px;color:#6b7280;margin-top:2px;">${escapeHtml(data.email || '')} • ${escapeHtml(data.phone || '')}</div></div>` : ''}
      ${!isModern && !isCreative ? `<div style="text-align:${isFormal ? 'right' : 'left'};margin-bottom:16px;">
        <div style="font-weight:bold;">${n}</div>
        <div>${escapeHtml(data.location || '')}</div>
        <div>${escapeHtml(data.email || '')}</div>
        <div>${escapeHtml(data.phone || '')}</div>
      </div>` : ''}
      <div style="margin-bottom:14px;">
        <div style="font-weight:bold;">${escapeHtml(data.recipientCompany || 'Entreprise')}</div>
        <div>${escapeHtml(data.recipientAddress || 'Adresse')}</div>
      </div>
      <div style="text-align:right;margin-bottom:14px;">${escapeHtml(data.letterDate || '')}</div>
      <div style="font-weight:bold;margin-bottom:12px;${isCreative ? `border-left:3px solid ${color};padding-left:8px;` : ''}${isModern ? `color:${color};` : ''}">Objet : ${escapeHtml(data.letterSubject || '')}</div>
      <div style="margin-bottom:10px;">${escapeHtml(data.salutation || '')}</div>
      <div style="text-align:justify;margin-bottom:12px;line-height:1.65;">${escapeHtml(data.coverLetter || '').replace(/\n/g, '<br>')}</div>
      <div style="margin-bottom:12px;">${escapeHtml(data.closing || '')}</div>
      <div style="margin-top:18px;font-weight:bold;">${n}</div>
      ${isModern ? '</div>' : ''}
    </div>`;
  }

  return `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head><meta charset='utf-8'><title>Document</title>
<style>@page { size: A4; margin: 0; } body { margin: 0; }</style>
</head><body>${body}</body></html>`;
};

/* ═══════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL
   ═══════════════════════════════════════════════════════════════ */
const CVTemplatesPage = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const previewRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const resp = await fetch('/templates_manifest.json');
        if (resp.ok) {
          const manifest = await resp.json();
          const merged = (manifest || []).map((m, idx) => {
            const base = TEMPLATES_DATA.find(t => t.filename === m.filename) || TEMPLATES_DATA[idx];
            return { ...(base || TEMPLATES_DATA[0]), ...m, id: idx + 1 };
          });
          setTemplates(merged.length ? merged : TEMPLATES_DATA);
        } else {
          setTemplates(TEMPLATES_DATA);
        }
      } catch {
        setTemplates(TEMPLATES_DATA);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = templates.filter(t => {
    const q = searchTerm.toLowerCase();
    return (t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
      && (selectedType === 'all' || t.type === selectedType);
  });

  const cvCount = templates.filter(t => t.type === 'cv').length;
  const letterCount = templates.filter(t => t.type === 'letter').length;

  /* Export PDF — capture pixel-perfect du preview */
  const exportPDF = async (template) => {
    if (!previewRef.current) return;
    const el = previewRef.current;
    const canvas = await html2canvas(el, {
      scale: 3,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: el.scrollWidth,
      height: el.scrollHeight,
    });
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pdfW = 210, pdfH = 297;
    const margin = 0; // pas de marge — le template a ses propres marges internes
    const imgW = pdfW - margin * 2;
    const imgH = (canvas.height * imgW) / canvas.width;
    const pages = Math.ceil(imgH / pdfH);
    for (let page = 0; page < pages; page++) {
      if (page > 0) pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/png', 1.0), 'PNG', margin, -page * pdfH + margin, imgW, imgH);
    }
    pdf.save(`${(formData.fullName || template.name).replace(/\s+/g, '_')}.pdf`);
  };

  /* Export Word */
  const exportWord = (template) => {
    const html = generateWordHTML(template.style, formData, template.color);
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(formData.fullName || template.name).replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const updateField = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const isLetterTemplate = selectedTemplate?.type === 'letter';

  return (
    <div className="dashboard-container">
      <main className="content">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1>Modèles CV & Lettres de motivation</h1>
            <p>Templates ATS-optimisés — personnalisez et téléchargez en PDF ou Word.</p>
          </div>
          <div className="header-stats">
            <div className="stat-badge"><FileText size={16} /><span>{templates.length} modèles</span></div>
          </div>
        </div>

        {/* Filtres */}
        <div className="quick-type-filters">
          {[
            { key: 'all', label: `Tous (${templates.length})`, icon: <FileText size={15} /> },
            { key: 'cv', label: `CV (${cvCount})`, icon: <Briefcase size={15} /> },
            { key: 'letter', label: `Lettres (${letterCount})`, icon: <Mail size={15} /> },
          ].map(({ key, label, icon }) => (
            <button key={key} className={`quick-filter-btn ${selectedType === key ? 'active' : ''}`} onClick={() => setSelectedType(key)}>
              {icon} {label}
            </button>
          ))}
        </div>

        {/* Recherche */}
        <div className="filters-section">
          <div className="search-box">
            <Search size={17} />
            <input type="text" placeholder="Rechercher un modèle..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>

        {/* Grille */}
        {loading ? (
          <div className="loading"><div className="spinner" /><p>Chargement des modèles…</p></div>
        ) : filtered.length === 0 ? (
          <div className="no-results"><FileText size={38} /><h3>Aucun modèle trouvé</h3><p>Essayez d'autres critères.</p></div>
        ) : (
          <div className="templates-grid">
            {filtered.map(t => (
              <div key={t.id} className="template-card">
                {t.isPremium && (
                  <div className="premium-badge"><Star size={11} fill="#fbbf24" color="#fbbf24" /> Premium</div>
                )}
                <div className="template-preview" style={{ background: `linear-gradient(135deg, ${t.color}12, ${t.color}28)` }}>
                  <div className="template-thumb-wrap">
                    <ThumbRenderer template={t} />
                  </div>
                </div>
                <div className="template-content">
                  <div className="template-header">
                    <h3>{t.name}</h3>
                    <span className="category-badge" style={{ background: `${t.color}18`, color: t.color }}>{t.category}</span>
                  </div>
                  <p className="template-description">{t.description}</p>
                  <div className="template-stats">
                    <div className="stat"><Star size={13} fill="#fbbf24" color="#fbbf24" /><span>{t.rating}</span></div>
                    <div className="stat"><Download size={13} /><span>{t.downloads} téléchargements</span></div>
                  </div>
                  <div className="features-list">
                    {(t.features || []).map((f, i) => <span key={i} className="feature-tag">{f}</span>)}
                  </div>
                  <div className="template-actions">
                    <button className="btn-preview" onClick={() => { setSelectedTemplate(t); setIsEditing(false); }}>
                      <Eye size={15} /> Aperçu
                    </button>
                    <button className="btn-use" style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}bb)` }} onClick={() => { setSelectedTemplate(t); setIsEditing(true); }}>
                      <Edit size={15} /> Personnaliser
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* MODAL */}
      {selectedTemplate && (
        <div className="modal-overlay" onClick={() => { setSelectedTemplate(null); setIsEditing(false); }}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setSelectedTemplate(null); setIsEditing(false); }}><X size={18} /></button>

            <div className="modal-header">
              <div>
                <h2>{selectedTemplate.name}</h2>
                <p>{selectedTemplate.description}</p>
              </div>
              {selectedTemplate.isPremium && (
                <div className="premium-tag"><Star size={13} fill="#fbbf24" color="#fbbf24" /> Premium</div>
              )}
            </div>

            <div className="modal-body">
              {/* Formulaire */}
              <div className="modal-form">
                {!isEditing ? (
                  <div className="modal-preview-static">
                    <div className="preview-placeholder" style={{ background: `linear-gradient(135deg, ${selectedTemplate.color}12, ${selectedTemplate.color}30)` }}>
                      <div style={{ fontSize: '2.2rem', marginBottom: '6px' }}>📄</div>
                      <p style={{ color: '#94a3b8', textAlign: 'center', padding: '0 1rem', fontSize: '0.88rem', lineHeight: 1.5 }}>
                        Cliquez sur <strong style={{ color: '#e2e8f0' }}>« Personnaliser »</strong> pour remplir le template et voir votre aperçu en temps réel.
                      </p>
                      <button className="btn-use" style={{ background: `linear-gradient(135deg, ${selectedTemplate.color}, ${selectedTemplate.color}bb)`, marginTop: '14px', padding: '0.6rem 1.2rem', border: 'none', borderRadius: '0.6rem', color: '#fff', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }} onClick={() => setIsEditing(true)}>
                        <Edit size={15} /> Personnaliser ce template
                      </button>
                    </div>
                    <div className="modal-features">
                      <h4>Caractéristiques</h4>
                      <div className="features-grid">
                        {(selectedTemplate.features || []).map((f, i) => (
                          <div key={i} className="feature-item"><div className="feature-icon">✓</div><span>{f}</span></div>
                        ))}
                      </div>
                    </div>
                  </div>

                ) : isLetterTemplate ? (
                  /* Formulaire lettre */
                  <div className="form-scroll">
                    <h3 className="form-section-title"><User size={13} /> Vos coordonnées</h3>
                    <label>Nom complet</label>
                    <input value={formData.fullName} onChange={e => updateField('fullName', e.target.value)} placeholder="Marie Dupont" />
                    <label>Email</label>
                    <input type="email" value={formData.email} onChange={e => updateField('email', e.target.value)} placeholder="marie@email.com" />
                    <label>Téléphone</label>
                    <input value={formData.phone} onChange={e => updateField('phone', e.target.value)} placeholder="06 12 34 56 78" />
                    <label>Ville / Adresse</label>
                    <input value={formData.location} onChange={e => updateField('location', e.target.value)} placeholder="Paris, France" />

                    <h3 className="form-section-title" style={{ marginTop: 16 }}><Briefcase size={13} /> Destinataire</h3>
                    <label>Entreprise</label>
                    <input value={formData.recipientCompany} onChange={e => updateField('recipientCompany', e.target.value)} placeholder="Nom de l'entreprise" />
                    <label>Adresse</label>
                    <input value={formData.recipientAddress} onChange={e => updateField('recipientAddress', e.target.value)} placeholder="Adresse de l'entreprise" />

                    <h3 className="form-section-title" style={{ marginTop: 16 }}><Mail size={13} /> Contenu</h3>
                    <label>Date</label>
                    <input value={formData.letterDate} onChange={e => updateField('letterDate', e.target.value)} />
                    <label>Objet</label>
                    <input value={formData.letterSubject} onChange={e => updateField('letterSubject', e.target.value)} placeholder="Candidature au poste de..." />
                    <label>Formule d'appel</label>
                    <input value={formData.salutation} onChange={e => updateField('salutation', e.target.value)} />
                    <label>Corps de la lettre</label>
                    <textarea rows={9} value={formData.coverLetter} onChange={e => updateField('coverLetter', e.target.value)} placeholder="Rédigez votre lettre ici..." />
                    <label>Formule de politesse</label>
                    <input value={formData.closing} onChange={e => updateField('closing', e.target.value)} />

                    <div className="form-actions-preview">
                      <button className="btn-export-pdf" onClick={() => exportPDF(selectedTemplate)}><Download size={15} /> Télécharger PDF</button>
                      <button className="btn-export-word" onClick={() => exportWord(selectedTemplate)}><Download size={15} /> Télécharger Word</button>
                    </div>
                    <div className="info-box"><p>Le PDF reproduit fidèlement l'aperçu. Le fichier Word est éditable sous Microsoft Word.</p></div>
                  </div>

                ) : (
                  /* Formulaire CV */
                  <div className="form-scroll">
                    <h3 className="form-section-title"><User size={13} /> En-tête</h3>
                    <label>Nom complet</label>
                    <input value={formData.fullName} onChange={e => updateField('fullName', e.target.value)} placeholder="Marie DUPONT" />
                    <label>Poste visé</label>
                    <input value={formData.jobTitle} onChange={e => updateField('jobTitle', e.target.value)} placeholder="Product Manager" />
                    <label>Email</label>
                    <input type="email" value={formData.email} onChange={e => updateField('email', e.target.value)} placeholder="marie@email.com" />
                    <label>Téléphone</label>
                    <input value={formData.phone} onChange={e => updateField('phone', e.target.value)} placeholder="06 12 34 56 78" />
                    <label>Ville</label>
                    <input value={formData.location} onChange={e => updateField('location', e.target.value)} placeholder="Paris" />
                    <label>LinkedIn</label>
                    <input value={formData.linkedin} onChange={e => updateField('linkedin', e.target.value)} placeholder="linkedin.com/in/marie-dupont" />

                    <h3 className="form-section-title" style={{ marginTop: 16 }}><Lightbulb size={13} /> Profil professionnel</h3>
                    <textarea rows={4} value={formData.profileSummary} onChange={e => updateField('profileSummary', e.target.value)} placeholder="Décrivez votre profil en 3–4 lignes..." />

                    <h3 className="form-section-title" style={{ marginTop: 16 }}><Briefcase size={13} /> Expérience 1</h3>
                    <label>Entreprise & Ville</label>
                    <input value={formData.workCompany1} onChange={e => updateField('workCompany1', e.target.value)} placeholder="Entreprise, Paris" />
                    <label>Poste</label>
                    <input value={formData.workRole1} onChange={e => updateField('workRole1', e.target.value)} placeholder="Chef de projet" />
                    <label>Période</label>
                    <input value={formData.workPeriod1} onChange={e => updateField('workPeriod1', e.target.value)} placeholder="Jan 2022 – Présent" />
                    <label>Missions clés (une ligne = un point)</label>
                    <textarea rows={4} value={formData.workBullets1} onChange={e => updateField('workBullets1', e.target.value)} placeholder="Gestion d'équipe de 5 personnes&#10;Budget de 500k€&#10;Réduction des délais de 20%" />

                    <h3 className="form-section-title" style={{ marginTop: 16 }}><Briefcase size={13} /> Expérience 2</h3>
                    <label>Entreprise & Ville</label>
                    <input value={formData.workCompany2} onChange={e => updateField('workCompany2', e.target.value)} placeholder="Entreprise, Lyon" />
                    <label>Poste</label>
                    <input value={formData.workRole2} onChange={e => updateField('workRole2', e.target.value)} placeholder="Consultant" />
                    <label>Période</label>
                    <input value={formData.workPeriod2} onChange={e => updateField('workPeriod2', e.target.value)} placeholder="Mai 2019 – Déc 2021" />
                    <label>Missions clés</label>
                    <textarea rows={3} value={formData.workBullets2} onChange={e => updateField('workBullets2', e.target.value)} placeholder="Conseil stratégique..." />

                    <h3 className="form-section-title" style={{ marginTop: 16 }}><GraduationCap size={13} /> Formation</h3>
                    <label>Établissement 1</label>
                    <input value={formData.educationSchool1} onChange={e => updateField('educationSchool1', e.target.value)} placeholder="HEC Paris" />
                    <label>Diplôme 1</label>
                    <input value={formData.educationDegree1} onChange={e => updateField('educationDegree1', e.target.value)} placeholder="Master Management" />
                    <label>Établissement 2</label>
                    <input value={formData.educationSchool2} onChange={e => updateField('educationSchool2', e.target.value)} placeholder="Université Paris" />
                    <label>Diplôme 2</label>
                    <input value={formData.educationDegree2} onChange={e => updateField('educationDegree2', e.target.value)} placeholder="Licence Économie" />

                    <h3 className="form-section-title" style={{ marginTop: 16 }}><Sparkles size={13} /> Compétences</h3>
                    <label>Compétences clés (une ligne = un élément)</label>
                    <textarea rows={4} value={formData.keySkills} onChange={e => updateField('keySkills', e.target.value)} placeholder="Gestion de projet&#10;Anglais courant&#10;Excel avancé&#10;Agile / Scrum" />

                    <div className="form-actions-preview">
                      <button className="btn-export-pdf" onClick={() => exportPDF(selectedTemplate)}><Download size={15} /> Télécharger PDF</button>
                      <button className="btn-export-word" onClick={() => exportWord(selectedTemplate)}><Download size={15} /> Télécharger Word</button>
                    </div>
                    <div className="info-box"><p>Le PDF reproduit fidèlement l'aperçu ci-contre. Le fichier Word est éditable sous Microsoft Office.</p></div>
                  </div>
                )}
              </div>

              {/* Aperçu live */}
              <div className="preview-column">
                <h4>Aperçu temps réel</h4>
                <div className="cv-preview-paper">
                  <div ref={previewRef} style={{ width: '100%', minHeight: '100%' }}>
                    <TemplateRenderer template={selectedTemplate} data={formData} />
                  </div>
                </div>
              </div>
            </div>

            {selectedTemplate.filename && (
              <div className="modal-actions">
                <a className="btn-download" href={`/templates_docx/${selectedTemplate.filename}`} download>
                  <Download size={13} /> Télécharger modèle Word vide
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer>
        <div className="footer-logo">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span>AcademiaConnect</span>
        </div>
        <p>© 2026 AcademiaConnect. Donnons du pouvoir à la prochaine génération de leaders.</p>
      </footer>

      <style>{`
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

        /* Layout principal */
        .dashboard-container { min-height: 100vh; background: #0f172a; color: #f8fafc; font-family: 'Inter', system-ui, -apple-system, sans-serif; }
        .content { max-width: 1280px; margin: 0 auto; padding: 2rem 2rem 3rem; }

        /* Page header */
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.75rem; flex-wrap: wrap; gap: 1rem; }
        .page-header h1 { font-size: 1.7rem; font-weight: 700; letter-spacing: -0.025em; color: #f1f5f9; }
        .page-header p { color: #94a3b8; font-size: 0.9rem; margin-top: 0.3rem; }
        .header-stats { display: flex; gap: 0.65rem; }
        .stat-badge { display: flex; align-items: center; gap: 0.4rem; padding: 0.5rem 0.9rem; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.22); border-radius: 0.65rem; color: #60a5fa; font-weight: 600; font-size: 0.85rem; }

        /* Filtres */
        .quick-type-filters { display: flex; gap: 0.55rem; margin-bottom: 1.15rem; flex-wrap: wrap; }
        .quick-filter-btn { display: flex; align-items: center; gap: 0.4rem; padding: 0.55rem 1rem; background: rgba(30,41,59,0.6); border: 1px solid rgba(51,65,85,0.5); border-radius: 0.65rem; color: #94a3b8; font-size: 0.875rem; font-weight: 500; cursor: pointer; transition: all 0.2s; }
        .quick-filter-btn:hover { background: rgba(59,130,246,0.1); border-color: rgba(59,130,246,0.32); color: #60a5fa; }
        .quick-filter-btn.active { background: rgba(6,182,212,0.13); border-color: rgba(6,182,212,0.38); color: #22d3ee; }

        /* Recherche */
        .filters-section { margin-bottom: 1.5rem; }
        .search-box { position: relative; display: flex; align-items: center; max-width: 480px; }
        .search-box svg { position: absolute; left: 0.9rem; color: #64748b; pointer-events: none; }
        .search-box input { width: 100%; padding: 0.75rem 1rem 0.75rem 2.6rem; background: rgba(30,41,59,0.55); border: 1px solid rgba(51,65,85,0.5); border-radius: 0.65rem; color: #f1f5f9; font-size: 0.9rem; outline: none; transition: all 0.2s; }
        .search-box input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); background: rgba(30,41,59,0.8); }

        /* Grille de cards */
        .templates-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 1.15rem; }
        .template-card { background: rgba(30,41,59,0.5); backdrop-filter: blur(12px); border: 1px solid rgba(51,65,85,0.42); border-radius: 0.9rem; overflow: hidden; transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease; position: relative; display: flex; flex-direction: column; }
        .template-card:hover { transform: translateY(-4px); box-shadow: 0 18px 36px rgba(0,0,0,0.32); border-color: rgba(71,85,105,0.55); }
        .premium-badge { position: absolute; top: 0.65rem; right: 0.65rem; display: flex; align-items: center; gap: 0.25rem; padding: 0.25rem 0.55rem; background: rgba(251,191,36,0.9); border-radius: 0.4rem; color: #0f172a; font-size: 0.7rem; font-weight: 700; z-index: 5; }

        .template-preview { height: 170px; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
        .template-thumb-wrap { width: 52%; height: 72%; background: #fff; border-radius: 3px; box-shadow: 0 4px 14px rgba(0,0,0,0.18); overflow: hidden; transition: transform 0.28s; }
        .template-card:hover .template-thumb-wrap { transform: scale(1.06); }

        .template-content { padding: 1.15rem; display: flex; flex-direction: column; flex: 1; }
        .template-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.45rem; }
        .template-header h3 { font-size: 1rem; font-weight: 600; color: #f1f5f9; line-height: 1.3; }
        .category-badge { padding: 0.22rem 0.55rem; border-radius: 0.4rem; font-size: 0.68rem; font-weight: 600; white-space: nowrap; flex-shrink: 0; }
        .template-description { color: #94a3b8; font-size: 0.82rem; line-height: 1.5; margin-bottom: 0.7rem; flex: 1; }
        .template-stats { display: flex; gap: 1rem; margin-bottom: 0.65rem; padding-bottom: 0.65rem; border-bottom: 1px solid rgba(51,65,85,0.38); }
        .stat { display: flex; align-items: center; gap: 0.3rem; color: #94a3b8; font-size: 0.78rem; }
        .features-list { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 0.9rem; }
        .feature-tag { padding: 0.22rem 0.55rem; background: rgba(59,130,246,0.08); border: 1px solid rgba(59,130,246,0.22); border-radius: 0.4rem; font-size: 0.68rem; color: #60a5fa; }

        .template-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
        .btn-preview { display: flex; align-items: center; justify-content: center; gap: 0.35rem; padding: 0.6rem; background: rgba(59,130,246,0.08); border: 1px solid rgba(59,130,246,0.28); border-radius: 0.55rem; color: #60a5fa; font-weight: 600; cursor: pointer; transition: all 0.18s; font-size: 0.82rem; }
        .btn-preview:hover { background: rgba(59,130,246,0.17); }
        .btn-use { display: flex; align-items: center; justify-content: center; gap: 0.35rem; padding: 0.6rem; border: none; border-radius: 0.55rem; color: #fff; font-weight: 600; cursor: pointer; transition: all 0.18s; font-size: 0.82rem; }
        .btn-use:hover { filter: brightness(1.1); transform: scale(1.02); }

        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(2,6,23,0.88); backdrop-filter: blur(14px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1.25rem; animation: fadeIn 0.2s ease; }
        .modal-content { background: rgba(15,23,42,0.99); border: 1px solid rgba(51,65,85,0.48); border-radius: 1.1rem; max-width: 1080px; width: 100%; max-height: 92vh; overflow-y: auto; position: relative; display: flex; flex-direction: column; animation: slideUp 0.22s ease; }
        .modal-close { position: absolute; top: 0.9rem; right: 0.9rem; width: 34px; height: 34px; border-radius: 0.55rem; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.28); color: #f87171; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; z-index: 10; }
        .modal-close:hover { background: rgba(239,68,68,0.2); }

        .modal-header { padding: 1.35rem 1.35rem 0.9rem; border-bottom: 1px solid rgba(51,65,85,0.42); display: flex; justify-content: space-between; align-items: flex-start; gap: 1.25rem; }
        .modal-header h2 { font-size: 1.3rem; font-weight: 700; color: #f1f5f9; }
        .modal-header p { color: #94a3b8; font-size: 0.87rem; margin-top: 0.22rem; }
        .premium-tag { display: flex; align-items: center; gap: 0.35rem; padding: 0.35rem 0.8rem; background: rgba(251,191,36,0.12); border: 1px solid rgba(251,191,36,0.28); border-radius: 0.55rem; color: #fbbf24; font-weight: 600; white-space: nowrap; font-size: 0.82rem; }

        .modal-body { display: grid; grid-template-columns: 1fr 1fr; gap: 1.35rem; padding: 1.35rem; }
        .modal-form { min-width: 0; }

        /* Formulaire */
        .form-scroll { overflow-y: auto; max-height: 68vh; padding-right: 6px; }
        .form-scroll::-webkit-scrollbar { width: 5px; }
        .form-scroll::-webkit-scrollbar-thumb { background: rgba(100,116,139,0.38); border-radius: 3px; }
        .form-section-title { display: flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.07em; color: #94a3b8; margin: 0 0 0.55rem; font-weight: 600; }
        .modal-form label { display: block; margin-bottom: 0.28rem; color: #cbd5e1; font-size: 0.82rem; }
        .modal-form input, .modal-form textarea { width: 100%; padding: 0.58rem 0.7rem; background: rgba(30,41,59,0.65); border: 1px solid rgba(51,65,85,0.48); border-radius: 0.45rem; color: #f1f5f9; font-size: 0.875rem; margin-bottom: 0.65rem; outline: none; transition: all 0.18s; font-family: inherit; resize: vertical; }
        .modal-form input:focus, .modal-form textarea:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); background: rgba(30,41,59,0.88); }

        .form-actions-preview { display: flex; gap: 0.55rem; margin-top: 0.9rem; flex-wrap: wrap; }
        .btn-export-pdf { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.65rem 1rem; background: linear-gradient(135deg, #3b82f6, #2563eb); border: none; border-radius: 0.5rem; color: #fff; font-weight: 600; font-size: 0.875rem; cursor: pointer; transition: all 0.18s; }
        .btn-export-pdf:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(37,99,235,0.32); }
        .btn-export-word { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.65rem 1rem; background: rgba(30,41,59,0.7); border: 1px solid rgba(51,65,85,0.55); border-radius: 0.5rem; color: #cbd5e1; font-weight: 600; font-size: 0.875rem; cursor: pointer; transition: all 0.18s; }
        .btn-export-word:hover { background: rgba(51,65,85,0.58); color: #fff; }

        .info-box { margin-top: 0.9rem; padding: 0.65rem 0.9rem; background: rgba(59,130,246,0.07); border-radius: 0.45rem; border: 1px solid rgba(59,130,246,0.18); font-size: 0.78rem; color: #93c5fd; line-height: 1.5; }
        .info-box p { margin: 0; }

        /* Aperçu */
        .preview-column { min-width: 0; }
        .preview-column h4 { margin-bottom: 0.55rem; color: #94a3b8; font-size: 0.82rem; font-weight: 500; }
        .cv-preview-paper { border: 1px solid #d1d5db; border-radius: 3px; background: #ffffff; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.22); min-height: 560px; }

        /* Modal preview static */
        .modal-preview-static { display: flex; flex-direction: column; gap: 0.9rem; }
        .preview-placeholder { min-height: 280px; border-radius: 0.65rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.4rem; border: 2px dashed rgba(255,255,255,0.12); padding: 1.5rem; text-align: center; }
        .modal-features h4 { font-size: 0.95rem; margin-bottom: 0.65rem; color: #e2e8f0; }
        .features-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.5rem; }
        .feature-item { display: flex; align-items: center; gap: 0.5rem; padding: 0.55rem; background: rgba(30,41,59,0.5); border-radius: 0.5rem; font-size: 0.82rem; color: #cbd5e1; }
        .feature-icon { width: 18px; height: 18px; background: rgba(16,185,129,0.18); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #34d399; font-size: 0.65rem; font-weight: bold; flex-shrink: 0; }

        /* Actions bas de modal */
        .modal-actions { padding: 0 1.35rem 1.35rem; display: flex; gap: 0.65rem; }
        .btn-download { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.58rem 0.9rem; background: rgba(51,65,85,0.48); border: 1px solid rgba(51,65,85,0.65); border-radius: 0.55rem; color: #94a3b8; font-weight: 600; font-size: 0.82rem; text-decoration: none; transition: all 0.18s; }
        .btn-download:hover { background: rgba(51,65,85,0.78); color: #e2e8f0; }

        /* Footer */
        footer { padding: 2rem; border-top: 1px solid rgba(51,65,85,0.42); display: flex; flex-direction: column; align-items: center; gap: 0.65rem; }
        .footer-logo { display: flex; align-items: center; gap: 0.45rem; font-weight: 700; color: #3b82f6; font-size: 0.88rem; }
        footer p { color: #64748b; font-size: 0.78rem; text-align: center; }

        /* États */
        .loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem; gap: 0.65rem; color: #94a3b8; }
        .spinner { width: 34px; height: 34px; border: 3px solid rgba(59,130,246,0.14); border-top-color: #3b82f6; border-radius: 50%; animation: spin 0.9s linear infinite; }
        .no-results { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem; gap: 0.65rem; color: #64748b; text-align: center; }

        /* Animations */
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        /* Responsive */
        @media (max-width: 960px) {
          .modal-body { grid-template-columns: 1fr; }
          .preview-column { order: -1; }
          .cv-preview-paper { min-height: 380px; }
          .form-scroll { max-height: 55vh; }
        }
        @media (max-width: 640px) {
          .content { padding: 1rem; }
          .page-header { flex-direction: column; align-items: flex-start; }
          .templates-grid { grid-template-columns: 1fr; }
          .modal-overlay { padding: 0.4rem; }
          .modal-content { max-height: 96vh; border-radius: 0.9rem; }
          .template-actions { grid-template-columns: 1fr; }
          .form-actions-preview { flex-direction: column; }
        }
      `}</style>
    </div>
  );
};

export default CVTemplatesPage;