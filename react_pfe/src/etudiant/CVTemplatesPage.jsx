import React, { useState, useEffect, useRef } from 'react';
import { GraduationCap, FileText, Briefcase, Send, User, Sparkles, LogOut, Menu, X, Search, Eye, Download, Edit, Star, Mail, Lightbulb } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Link } from 'react-router-dom';


const colorsByCategory = {
  'Moderne': '#3b82f6',
  'Créatif': '#8b5cf6',
  'Minimaliste': '#06b6d4',
  'Lettre de motivation': '#10b981',
  'Élégant': '#f43f5e'
};

const defaultFeatures = (type) => {
  if (type === 'letter') return ['Structure formelle', 'Prêt à l\'emploi'];
  return ['Design professionnel', 'Mise en page épurée'];
};

const CVTemplatesPage = () => {
  console.log('Rendering CVTemplatesPage');
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all'); // 'all' | 'cv' | 'letter'
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    coverLetter: '',
    jobTitle: '',
    phone: '',
    location: '',
    linkedin: '',
    profileSummary: '',
    workCompany1: '',
    workRole1: '',
    workPeriod1: '',
    workBullets1: '',
    workCompany2: '',
    workRole2: '',
    workPeriod2: '',
    workBullets2: '',
    educationSchool1: '',
    educationDegree1: '',
    educationSchool2: '',
    educationDegree2: '',
    keySkills: '',
  });
  const previewRef = useRef(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        let list = [];
        try {
          const resp = await fetch('/templates_manifest.json');
          if (resp.ok) {
            const manifest = await resp.json();
            list = (manifest || []).map((t, index) => ({
              id: index + 1,
              name: t.name || t.filename,
              filename: t.filename,
              category: t.category || (t.type === 'letter' ? 'Lettre de motivation' : 'CV'),
              description: t.description || (t.type === 'letter' ? 'Lettre de motivation à personnaliser.' : 'Modèle de CV à télécharger.'),
              thumbnail: t.thumbnail || (t.type === 'letter' ? '✉️' : '📄'),
              color: colorsByCategory[t.category] || '#3b82f6',
              rating: 4.5,
              downloads: 0,
              isPremium: false,
              features: defaultFeatures(t.type, t.category),
              type: t.type || 'cv'
            }));
          }
        } catch (e) {
          console.warn('Could not load templates_manifest.json', e);
        }

        if (list.length === 0) {
          list = [
            { id: 1, name: 'CV Moderne', filename: 'cv_1.docx', category: 'Moderne', description: 'Design minimaliste', thumbnail: '📄', color: '#3b82f6', rating: 4.8, downloads: 0, isPremium: false, features: ['1 page', 'Structure claire'], type: 'cv' },
            { id: 2, name: 'Lettre de motivation', filename: 'lettre_1.docx', category: 'Lettre de motivation', description: 'Lettre à personnaliser', thumbnail: '✉️', color: '#06b6d4', rating: 4.5, downloads: 0, isPremium: false, features: ['1 page', 'Structure claire'], type: 'letter' }
          ];
        }

        setTemplates(list);
      } catch (error) {
        console.error('Error fetching templates:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesType = selectedType === 'all' ||
      (selectedType === 'letter' && (template.type === 'letter' || template.category === 'Lettre de motivation')) ||
      (selectedType === 'cv' && template.type !== 'letter' && template.category !== 'Lettre de motivation');
    return matchesSearch && matchesCategory && matchesType;
  });

  const categories = ['all', ...new Set(templates.map(t => t.category))];
  const letterTemplates = templates.filter(t => t.type === 'letter' || t.category === 'Lettre de motivation');
  const cvTemplates = templates.filter(t => t.type !== 'letter' && t.category !== 'Lettre de motivation');

  const exportPreviewToA4Pdf = async (fileBaseName) => {
    if (!previewRef.current) return;

    const element = previewRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    });

    // Strict A4 export in millimeters.
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 10;
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;

    const pxPerMm = canvas.width / usableWidth;
    const pageSliceHeightPx = Math.floor(usableHeight * pxPerMm);
    const totalHeightPx = canvas.height;

    let offsetY = 0;
    let pageIndex = 0;

    while (offsetY < totalHeightPx) {
      const sliceHeight = Math.min(pageSliceHeightPx, totalHeightPx - offsetY);
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;

      const ctx = pageCanvas.getContext('2d');
      if (!ctx) break;
      ctx.drawImage(
        canvas,
        0,
        offsetY,
        canvas.width,
        sliceHeight,
        0,
        0,
        canvas.width,
        sliceHeight
      );

      const pageImg = pageCanvas.toDataURL('image/png');
      const renderedHeightMm = sliceHeight / pxPerMm;

      if (pageIndex > 0) {
        pdf.addPage();
      }

      pdf.addImage(pageImg, 'PNG', margin, margin, usableWidth, renderedHeightMm);

      offsetY += sliceHeight;
      pageIndex += 1;
    }

    pdf.save(`${fileBaseName.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <>
      <div className="dashboard-container">
        <main className="content">
          <div className="page-header">
            <div>
              <h1>Modèles CV & Lettres de motivation</h1>
              <p>Choisissez parmi nos modèles de CV et lettres de motivation, puis téléchargez le fichier Word</p>
            </div>
            <div className="header-stats">
              <div className="stat-badge">
                <FileText size={20} />
                <span>{templates.length} modèles</span>
              </div>
            </div>
          </div>

          <div className="quick-type-filters">
            <button
              type="button"
              className={`quick-filter-btn ${selectedType === 'all' ? 'active' : ''}`}
              onClick={() => { setSelectedType('all'); setSelectedCategory('all'); }}
            >
              <FileText size={18} />
              Tous ({templates.length})
            </button>
            <button
              type="button"
              className={`quick-filter-btn ${selectedType === 'cv' ? 'active' : ''}`}
              onClick={() => { setSelectedType('cv'); setSelectedCategory('all'); }}
            >
              <FileText size={18} />
              CV ({cvTemplates.length})
            </button>
            <button
              type="button"
              className={`quick-filter-btn ${selectedType === 'letter' ? 'active' : ''}`}
              onClick={() => { setSelectedType('letter'); setSelectedCategory('Lettre de motivation'); }}
            >
              <Mail size={18} />
              Lettres de motivation ({letterTemplates.length})
            </button>
          </div>

          <div className="filters-section">
            <div className="search-box">
              <Search size={20} />
              <input
                type="text"
                placeholder="Rechercher un modèle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'Toutes les catégories' : category}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Chargement des modèles...</p>
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="no-results">
              <FileText size={48} />
              <h3>Aucun modèle trouvé</h3>
              <p>Essayez de modifier vos filtres de recherche</p>
            </div>
          ) : (
            <div className="templates-grid">
              {filteredTemplates.map(template => (
                <div key={template.id} className="template-card">
                  {template.isPremium && (
                    <div className="premium-badge">
                      <Star size={14} fill="#fbbf24" color="#fbbf24" />
                      Premium
                    </div>
                  )}

                  <div
                    className="template-preview"
                    style={{ background: `linear-gradient(135deg, ${template.color}15, ${template.color}30)` }}
                  >
                    <div className="template-icon" style={{ color: template.color }}>
                      {template.thumbnail}
                    </div>
                  </div>

                  <div className="template-content">
                    <div className="template-header">
                      <h3>{template.name}</h3>
                      <span className="category-badge" style={{ background: `${template.color}20`, color: template.color }}>
                        {template.category}
                      </span>
                    </div>

                    <p className="template-description">{template.description}</p>

                    <div className="template-stats">
                      <div className="stat">
                        <Star size={16} fill="#fbbf24" color="#fbbf24" />
                        <span>{template.rating}</span>
                      </div>
                      <div className="stat">
                        <Download size={16} />
                        <span>{template.downloads}</span>
                      </div>
                    </div>

                    <div className="features-list">
                      {(template.features || []).map((feature, idx) => (
                        <span key={idx} className="feature-tag">{feature}</span>
                      ))}
                    </div>

                    <div className="template-actions">
                      <button
                        className="btn-preview"
                        onClick={() => {
                          setSelectedTemplate(template);
                          setIsEditing(false);
                        }}
                      >
                        <Eye size={18} />
                        Aperçu
                      </button>
                      <button
                        className="btn-use"
                        style={{ background: `linear-gradient(135deg, ${template.color}, ${template.color}dd)` }}
                        onClick={() => {
                          setSelectedTemplate(template);
                          setIsEditing(true);
                        }}
                      >
                        <Edit size={18} />
                        Utiliser / Personnaliser
                      </button>
                      {template.filename && (
                        <a className="btn-download" href={`/templates_docx/${template.filename}`} style={{ marginLeft: 8 }}>
                          <Download size={16} /> Télécharger .docx
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {selectedTemplate && (
          <div className="modal-overlay" onClick={() => { setSelectedTemplate(null); setIsEditing(false); }}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => { setSelectedTemplate(null); setIsEditing(false); }}>
                <X size={24} />
              </button>

              <div className="modal-header">
                <div>
                  <h2>{selectedTemplate.name}</h2>
                  <p>{selectedTemplate.description}</p>
                </div>
                {selectedTemplate.isPremium && (
                  <div className="premium-tag">
                    <Star size={16} fill="#fbbf24" color="#fbbf24" />
                    Premium
                  </div>
                )}
              </div>

              <div className="modal-body" style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  {!isEditing ? (
                    <>
                      <div className="modal-preview">
                        <div
                          className="preview-placeholder"
                          style={{ background: `linear-gradient(135deg, ${selectedTemplate.color}20, ${selectedTemplate.color}40)` }}
                        >
                          <div style={{ fontSize: '2rem' }}>{selectedTemplate.thumbnail}</div>
                          <p>Aperçu du modèle {selectedTemplate.name}</p>
                        </div>
                      </div>

                      <div className="modal-features">
                        <h4>Caractéristiques</h4>
                        <div className="features-grid">
                          {(selectedTemplate.features || []).map((feature, idx) => (
                            <div key={idx} className="feature-item">
                              <div className="feature-icon">✓</div>
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (selectedTemplate.type === 'letter' || selectedTemplate.category === 'Lettre de motivation') ? (
                    <>
                      <label>Nom complet</label>
                      <input value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} placeholder="Votre nom et prénom" />

                      <label>Email</label>
                      <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="votre@email.com" />

                      <label>Corps de la lettre</label>
                      <textarea rows={12} value={formData.coverLetter} onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })} placeholder="Rédigez votre lettre de motivation : introduction, présentation de votre profil, motivations, conclusion..." />

                      <div className="form-actions-preview">
                        <button className="btn-export-pdf" onClick={async () => {
                          await exportPreviewToA4Pdf(`lettre_${formData.fullName || 'motivation'}`);
                        }}>
                          <Download size={18} /> Télécharger en PDF
                        </button>
                      </div>
                      <div className="info-box">
                        <p><strong>Conseil :</strong> Vous pouvez aussi télécharger le <strong>modèle Word</strong> ci-dessous pour une mise en page plus élaborée.</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <label>Nom complet</label>
                      <input value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} placeholder="OLIVIA DAVIES" />

                      <label>Intitulé du poste</label>
                      <input value={formData.jobTitle} onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })} placeholder="DevOps Project Manager" />

                      <label>Téléphone</label>
                      <input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="07123 456 789" />

                      <label>Ville / Code postal</label>
                      <input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Liverpool, L9 9ZZ" />

                      <label>Email</label>
                      <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="oliviadavies@gmail.com" />

                      <label>LinkedIn</label>
                      <input value={formData.linkedin} onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })} placeholder="linkedin.com/in/olivia-davies" />

                      <label>Professional Experience (résumé)</label>
                      <textarea rows={4} value={formData.profileSummary} onChange={(e) => setFormData({ ...formData, profileSummary: e.target.value })} placeholder="Dedicated DevOps Project Manager with over 6 years..." />

                      <label>Work Experience 1 - Entreprise & Ville</label>
                      <input value={formData.workCompany1} onChange={(e) => setFormData({ ...formData, workCompany1: e.target.value })} placeholder="Stockflow, Liverpool" />

                      <label>Work Experience 1 - Poste</label>
                      <input value={formData.workRole1} onChange={(e) => setFormData({ ...formData, workRole1: e.target.value })} placeholder="DevOps Project Manager" />

                      <label>Work Experience 1 - Période</label>
                      <input value={formData.workPeriod1} onChange={(e) => setFormData({ ...formData, workPeriod1: e.target.value })} placeholder="June 20XX – Present" />

                      <label>Work Experience 1 - Missions (une ligne = un point)</label>
                      <textarea rows={4} value={formData.workBullets1} onChange={(e) => setFormData({ ...formData, workBullets1: e.target.value })} placeholder="Manage 5 teams of 10 developers..." />

                      <label>Work Experience 2 - Entreprise & Ville</label>
                      <input value={formData.workCompany2} onChange={(e) => setFormData({ ...formData, workCompany2: e.target.value })} placeholder="Hollins Software, Birmingham" />

                      <label>Work Experience 2 - Poste</label>
                      <input value={formData.workRole2} onChange={(e) => setFormData({ ...formData, workRole2: e.target.value })} placeholder="DevOps Engineer" />

                      <label>Work Experience 2 - Période</label>
                      <input value={formData.workPeriod2} onChange={(e) => setFormData({ ...formData, workPeriod2: e.target.value })} placeholder="May 20XX – November 20XX" />

                      <label>Work Experience 2 - Missions (une ligne = un point)</label>
                      <textarea rows={4} value={formData.workBullets2} onChange={(e) => setFormData({ ...formData, workBullets2: e.target.value })} placeholder="Oversaw application releases..." />

                      <label>Education 1 - Université</label>
                      <input value={formData.educationSchool1} onChange={(e) => setFormData({ ...formData, educationSchool1: e.target.value })} placeholder="UNIVERSITY OF GREENWICH (20XX–20XX)" />

                      <label>Education 1 - Diplôme</label>
                      <input value={formData.educationDegree1} onChange={(e) => setFormData({ ...formData, educationDegree1: e.target.value })} placeholder="MSc (Hons) Business Information Technology, Pass" />

                      <label>Education 2 - Université</label>
                      <input value={formData.educationSchool2} onChange={(e) => setFormData({ ...formData, educationSchool2: e.target.value })} placeholder="BOURNEMOUTH UNIVERSITY (20XX–20XX)" />

                      <label>Education 2 - Diplôme</label>
                      <input value={formData.educationDegree2} onChange={(e) => setFormData({ ...formData, educationDegree2: e.target.value })} placeholder="BSc (Hons) IT Management (2:1)" />

                      <label>Key Skills (une ligne = un point)</label>
                      <textarea rows={4} value={formData.keySkills} onChange={(e) => setFormData({ ...formData, keySkills: e.target.value })} placeholder="Expert communication and collaboration skills" />

                      <div className="form-actions-preview">
                        <button className="btn-export-pdf" onClick={async () => {
                          await exportPreviewToA4Pdf(`CV_${formData.fullName || 'cv'}`);
                        }}>
                          <Download size={18} /> Télécharger en PDF
                        </button>
                      </div>

                      <div className="info-box">
                        <p><strong>Conseil :</strong> Pour un design plus travaillé, téléchargez aussi le <strong>modèle Word</strong> ci-dessous.</p>
                      </div>
                    </>
                  )}
                </div>

                <div className="preview-column">
                  <h4>Aperçu</h4>
                  <div ref={previewRef} className="cv-preview-paper">
                    {selectedTemplate.type === 'letter' || selectedTemplate.category === 'Lettre de motivation' ? (
                      <div className="cv-preview-letter">
                        <div className="cv-letter-header">
                          <div className="cv-letter-name">{formData.fullName || 'Nom Prénom'}</div>
                          <div className="cv-letter-contact">{formData.email || 'email@example.com'}</div>
                        </div>
                        <div className="cv-letter-body">
                          <p className="cv-letter-text">{formData.coverLetter || 'Rédigez ici le corps de votre lettre de motivation. Présentez votre profil, vos motivations et ce que vous apportez au poste.'}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="cv-preview-cv">
                        <header className="ats-header">
                          <h1 className="ats-name">{formData.fullName || 'OLIVIA DAVIES'}</h1>
                          <p className="ats-role">{formData.jobTitle || 'DevOps Project Manager'}</p>
                          <p className="ats-contact-line">
                            {formData.phone || '07123 456 789'} <span>•</span> {formData.location || 'Liverpool, L9 9ZZ'} <span>•</span> {formData.email || 'oliviadavies@gmail.com'} <span>•</span> {formData.linkedin || 'linkedin.com/in/olivia-davies'}
                          </p>
                        </header>

                        <section className="ats-section">
                          <div className="ats-divider" />
                          <h2>PROFESSIONAL EXPERIENCE</h2>
                          <p className="ats-summary">
                            {formData.profileSummary || 'Dedicated DevOps Project Manager with over 6 years of expertise in optimising and automating cloud resources. Demonstrated success in designing, managing, and continually enhancing infrastructures to deliver top-tier products. Possesses an in-depth knowledge of cloud computing, Agile methodologies, and SQL. Eager to leverage my project management skills to lead and enhance development operations teams.'}
                          </p>
                        </section>

                        <section className="ats-section">
                          <div className="ats-divider" />
                          <h2>WORK EXPERIENCE</h2>

                          <article className="ats-job">
                            <h3>{formData.workCompany1 || 'Stockflow, Liverpool'}</h3>
                            <p className="ats-job-meta">{formData.workRole1 || 'DevOps Project Manager'}, {formData.workPeriod1 || 'June 20XX – Present'}</p>
                            <ul>
                              {(formData.workBullets1 || 'Manage 5 teams of 10 developers using Trello to execute project transitions.\nTrained and supervised 5 junior DevOps engineers in configuration management tools.\nCollaborated with support teams and operations to resolve customer complaints.\nCoordinated with product managers and development teams to optimize release cycles.')
                                .split('\n')
                                .map((line) => line.trim())
                                .filter(Boolean)
                                .map((line, idx) => <li key={`w1-${idx}`}>{line}</li>)}
                            </ul>
                          </article>

                          <article className="ats-job">
                            <h3>{formData.workCompany2 || 'Hollins Software, Birmingham'}</h3>
                            <p className="ats-job-meta">{formData.workRole2 || 'DevOps Engineer'}, {formData.workPeriod2 || 'May 20XX – November 20XX'}</p>
                            <ul>
                              {(formData.workBullets2 || 'Oversaw application releases and reduced deployment time from 30 to 12 days through automation.\nImplemented CI/CD processes for software maintenance and updates.\nImproved network efficiency and reduced security risks.\nManaged the development of a robust AWS-based cloud platform.')
                                .split('\n')
                                .map((line) => line.trim())
                                .filter(Boolean)
                                .map((line, idx) => <li key={`w2-${idx}`}>{line}</li>)}
                            </ul>
                          </article>
                        </section>

                        <section className="ats-section">
                          <div className="ats-divider" />
                          <h2>EDUCATION</h2>
                          <article className="ats-education">
                            <h3>{formData.educationSchool1 || 'UNIVERSITY OF GREENWICH (20XX–20XX)'}</h3>
                            <ul>
                              <li>{formData.educationDegree1 || 'MSc (Hons) Business Information Technology, Pass'}</li>
                            </ul>
                          </article>
                          <article className="ats-education">
                            <h3>{formData.educationSchool2 || 'BOURNEMOUTH UNIVERSITY (20XX–20XX)'}</h3>
                            <ul>
                              <li>{formData.educationDegree2 || 'BSc (Hons) IT Management (2:1)'}</li>
                            </ul>
                          </article>
                        </section>

                        <section className="ats-section">
                          <div className="ats-divider" />
                          <h2>KEY SKILLS</h2>
                          <ul className="ats-skill-list">
                            {(formData.keySkills || 'Expert communication and collaboration skills\nCloud computing\nUnderstanding of Agile and Scrum methodologies')
                              .split('\n')
                              .map((line) => line.trim())
                              .filter(Boolean)
                              .map((line, idx) => <li key={`sk-${idx}`}>{line}</li>)}
                          </ul>
                        </section>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-actions">
                {selectedTemplate.filename && (
                  <a className="btn-download" href={`/templates_docx/${selectedTemplate.filename}`} download>
                    <Download size={16} /> Télécharger modèle Word (Vide)
                  </a>
                )}

                <button
                  className="btn-use-modal"
                  style={{ background: `linear-gradient(135deg, ${selectedTemplate.color || '#3b82f6'}, ${selectedTemplate.color || '#3b82f6'}dd)` }}
                  onClick={() => setIsEditing(true)}
                >
                  <Edit size={16} /> Utiliser ce modèle
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <footer>
        <div className="footer-logo">
          <svg className="footer-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span>AcademiaConnect</span>
        </div>
        <p>© 2026 AcademiaConnect. Donnons du pouvoir à la prochaine génération de leaders.</p>
      </footer>

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .dashboard-container {
          min-height: 100vh;
          background: #0f172a;
          color: white;
        }

        .navbar {
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(51, 65, 85, 0.5);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .nav-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 1rem 2rem;
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: bold;
          color: #3b82f6;
          font-size: 0.9rem;
        }

        footer {
          padding: 2rem;
          border-top: 1px solid rgba(51, 65, 85, 0.5);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          margin-top: 4rem;
        }

        .footer-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: bold;
          color: #3b82f6;
          font-size: 0.9rem;
        }

        .footer-logo-icon {
          width: 12px;
          height: 12px;
        }

        footer p {
          color: #64748b;
          font-size: 0.85rem;
          text-align: center;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex: 1;
        }

        .nav-link {
          display: flex;
          align-items: center;
          margin-right: 15px;
          gap: 0.5rem;
          padding: 0.65rem 1rem;
          color: #94a3b8;
          text-decoration: none;
          border-radius: 0.75rem;
          transition: all 0.2s;
          font-size: 0.95rem;
        }

        .nav-link:hover:not(.disabled) {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }

        .nav-link.active {
          background: rgba(59, 130, 246, 0.15);
          color: #3b82f6;
        }

        .nav-link.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .badge {
          font-size: 0.7rem;
          padding: 0.2rem 0.5rem;
          background: rgba(251, 191, 36, 0.2);
          color: #fbbf24;
          border-radius: 0.5rem;
          margin-left: 0.25rem;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .nav-action {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.65rem 1rem;
          color: #94a3b8;
          text-decoration: none;
          border-radius: 0.75rem;
          transition: all 0.2s;
          font-size: 0.95rem;
        }

        .nav-action:hover {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }

        .nav-action.special {
          color: #a78bfa;
          background: rgba(167, 139, 250, 0.1);
          border: 1px solid rgba(167, 139, 250, 0.3);
        }

        .nav-action.special:hover {
          background: rgba(167, 139, 250, 0.2);
        }

        .logout-btn {
          padding: 0.65rem;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 0.75rem;
          color: #ef4444;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        .mobile-toggle {
          display: none;
          background: none;
          border: none;
          color: white;
          cursor: pointer;
        }

        .mobile-menu {
          display: none;
        }

        .content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .page-header h1 {
          font-size: 2rem;
          margin-bottom: 0.5rem;
        }

        .page-header p {
          color: #94a3b8;
          font-size: 1rem;
        }

        .header-stats {
          display: flex;
          gap: 1rem;
        }

        .stat-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 0.75rem;
          color: #3b82f6;
          font-weight: 600;
        }

        .quick-type-filters {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
          flex-wrap: wrap;
        }

        .quick-filter-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.75rem;
          color: #94a3b8;
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .quick-filter-btn:hover {
          background: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
          color: #3b82f6;
        }

        .quick-filter-btn.active {
          background: rgba(6, 182, 212, 0.15);
          border-color: rgba(6, 182, 212, 0.4);
          color: #22d3ee;
        }

        .quick-filter-btn.active[data-type="letter"] {
          background: rgba(6, 182, 212, 0.15);
          border-color: rgba(6, 182, 212, 0.4);
          color: #22d3ee;
        }

        .filters-section {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .search-box {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-box svg {
          position: absolute;
          left: 1.25rem;
          color: #64748b;
        }

        .search-box input {
          width: 100%;
          padding: 0.9rem 1rem 0.9rem 3.25rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.75rem;
          color: white;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.2s;
        }

        .search-box input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .filter-select {
          padding: 0.9rem 1.25rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.75rem;
          color: white;
          font-size: 0.95rem;
          outline: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .filter-select:focus {
          border-color: #3b82f6;
        }

        .templates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 1.5rem;
        }

        .template-card {
          background: rgba(30, 41, 59, 0.5);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 1rem;
          overflow: hidden;
          transition: all 0.3s;
          position: relative;
        }

        .template-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .premium-badge {
          position: absolute;
          top: 1rem;
          right: 1rem;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.4rem 0.75rem;
          background: rgba(251, 191, 36, 0.9);
          backdrop-filter: blur(10px);
          border-radius: 0.5rem;
          color: #0f172a;
          font-size: 0.8rem;
          font-weight: 700;
          z-index: 10;
        }

        .template-preview {
          height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .template-icon {
          font-size: 2rem;
        }

        .template-content {
          padding: 1.5rem;
        }

        .template-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 0.75rem;
          gap: 0.75rem;
        }

        .template-header h3 {
          font-size: 1.15rem;
          color: white;
        }

        .category-badge {
          padding: 0.35rem 0.75rem;
          border-radius: 0.5rem;
          font-size: 0.75rem;
          font-weight: 600;
          white-space: nowrap;
        }

        .template-description {
          color: #94a3b8;
          font-size: 0.9rem;
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .template-stats {
          display: flex;
          gap: 1.5rem;
          margin-bottom: 1rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid rgba(51, 65, 85, 0.5);
        }

        .stat {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          color: #94a3b8;
          font-size: 0.85rem;
        }

        .features-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 1.25rem;
        }

        .feature-tag {
          padding: 0.35rem 0.75rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 0.5rem;
          font-size: 0.75rem;
          color: #3b82f6;
        }

        .template-actions {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 0.75rem;
        }

        .btn-preview {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 0.75rem;
          color: #3b82f6;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0.9rem;
        }

        .btn-preview:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .btn-use {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem;
          border: none;
          border-radius: 0.75rem;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0.9rem;
        }

        .btn-use:hover {
          transform: scale(1.03);
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 2rem;
        }

        .modal-content {
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 1.5rem;
          max-width: 900px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
        }

        .modal-close {
          position: absolute;
          top: 1.5rem;
          right: 1.5rem;
          width: 40px;
          height: 40px;
          border-radius: 0.75rem;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .modal-close:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        .modal-header {
          padding: 2rem 2rem 1.5rem;
          border-bottom: 1px solid rgba(51, 65, 85, 0.5);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 2rem;
        }

        .modal-header h2 {
          font-size: 1.75rem;
          margin-bottom: 0.5rem;
        }

        .modal-header p {
          color: #94a3b8;
        }

        .premium-tag {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(251, 191, 36, 0.2);
          border: 1px solid rgba(251, 191, 36, 0.3);
          border-radius: 0.75rem;
          color: #fbbf24;
          font-weight: 600;
          white-space: nowrap;
        }

        .modal-preview {
          padding: 2rem;
        }

        .preview-placeholder {
          height: 400px;
          border-radius: 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          border: 2px dashed rgba(255, 255, 255, 0.2);
        }

        .preview-placeholder p {
          color: #94a3b8;
          font-size: 1.1rem;
        }

        .modal-features {
          padding: 0 2rem 2rem;
        }

        .modal-features h4 {
          font-size: 1.1rem;
          margin-bottom: 1rem;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1rem;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: rgba(30, 41, 59, 0.5);
          border-radius: 0.75rem;
        }

        .feature-icon {
          width: 24px;
          height: 24px;
          background: rgba(16, 185, 129, 0.2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #10b981;
          font-size: 0.8rem;
          font-weight: bold;
        }

        .modal-actions {
          padding: 0 2rem 2rem;
          display: flex;
          gap: 1rem;
        }

        .btn-download {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem;
          background: rgba(30, 41, 59, 0.8);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.75rem;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          text-decoration: none;
          text-align: center;
        }

        .btn-download:hover {
          background: rgba(51, 65, 85, 0.8);
        }

        .btn-use-modal {
          flex: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 1rem;
          border: none;
          border-radius: 0.75rem;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }


        /* Preview column & professional CV/letter preview */
        .preview-column {
          width: 100%;
          max-width: 480px;
          min-width: 320px;
        }

        .preview-column h4 {
          margin-bottom: 0.75rem;
          color: #94a3b8;
          font-size: 0.9rem;
        }

        .cv-preview-paper {
          position: relative;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          background: #ffffff;
          color: #111827;
          padding: 1.85rem 1.9rem 2rem;
          min-height: 520px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.08);
          font-family: 'Georgia', 'Times New Roman', serif;
          font-size: 10.6pt;
          line-height: 1.45;
        }

        .cv-preview-paper::before,
        .cv-preview-paper::after {
          content: '';
          position: absolute;
          pointer-events: none;
          width: 220px;
          height: 220px;
          opacity: 0.14;
          background:
            repeating-linear-gradient(30deg, transparent 0 22px, #9ca3af 22px 23px),
            repeating-linear-gradient(-30deg, transparent 0 22px, #9ca3af 22px 23px);
        }

        .cv-preview-paper::before {
          top: -78px;
          right: -56px;
        }

        .cv-preview-paper::after {
          bottom: -78px;
          left: -56px;
        }

        .cv-preview-cv .ats-header {
          position: relative;
          z-index: 1;
          text-align: center;
          margin-bottom: 0.95rem;
          padding-bottom: 0.72rem;
          border-bottom: 1px solid #d6d6d6;
        }

        .cv-preview-cv .ats-name {
          margin: 0;
          font-size: 2.05rem;
          font-weight: 700;
          line-height: 1.1;
          color: #111827;
          text-transform: uppercase;
          letter-spacing: 0.022em;
        }

        .cv-preview-cv .ats-role {
          margin: 0.16rem 0 0.38rem;
          font-size: 1rem;
          font-style: italic;
          color: #2f3640;
        }

        .cv-preview-cv .ats-contact-line {
          margin: 0;
          font-family: 'Arial', sans-serif;
          font-size: 0.8rem;
          color: #374151;
        }

        .cv-preview-cv .ats-contact-line span {
          margin: 0 0.35rem;
          color: #6b7280;
        }

        .cv-preview-cv .ats-section {
          position: relative;
          z-index: 1;
          margin-top: 0.92rem;
          padding-top: 0.05rem;
          border-top: 1px solid #e3e4e6;
        }

        .cv-preview-cv .ats-divider {
          width: 42px;
          height: 4px;
          background: #111827;
          margin: 0 0 0.36rem;
        }

        .cv-preview-cv .ats-section h2 {
          margin: 0 0 0.44rem;
          font-size: 1.08rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.015em;
          color: #111827;
        }

        .cv-preview-cv .ats-summary {
          margin: 0;
          font-family: 'Arial', sans-serif;
          font-size: 0.86rem;
          font-weight: 600;
          color: #1f2937;
          text-align: center;
        }

        .cv-preview-cv .ats-job,
        .cv-preview-cv .ats-education {
          margin-bottom: 1rem;
        }

        .cv-preview-cv .ats-job h3,
        .cv-preview-cv .ats-education h3 {
          margin: 0;
          font-size: 0.98rem;
          color: #111827;
        }

        .cv-preview-cv .ats-job-meta {
          margin: 0.08rem 0 0.33rem;
          font-size: 0.88rem;
          font-style: italic;
          color: #374151;
        }

        .cv-preview-cv .ats-job ul,
        .cv-preview-cv .ats-education ul,
        .cv-preview-cv .ats-skill-list {
          margin: 0.2rem 0 0 1.1rem;
          padding: 0;
        }

        .cv-preview-cv .ats-job li,
        .cv-preview-cv .ats-education li,
        .cv-preview-cv .ats-skill-list li {
          margin-bottom: 0.16rem;
          font-family: 'Arial', sans-serif;
          font-size: 0.86rem;
          color: #1f2937;
          white-space: pre-wrap;
        }

        .cv-preview-cv .ats-job li::marker,
        .cv-preview-cv .ats-education li::marker,
        .cv-preview-cv .ats-skill-list li::marker {
          color: #111827;
        }

        .cv-preview-letter .cv-letter-header {
          margin-bottom: 1.5rem;
        }

        .cv-preview-letter .cv-letter-name {
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
        }

        .cv-preview-letter .cv-letter-contact {
          font-size: 0.9rem;
          color: #475569;
          margin-top: 0.25rem;
        }

        .cv-preview-letter .cv-letter-body {
          margin-top: 1rem;
        }

        .cv-preview-letter .cv-letter-text {
          margin: 0;
          text-align: justify;
          white-space: pre-wrap;
          color: #334155;
        }

        .form-actions-preview {
          margin-top: 1rem;
        }

        .btn-export-pdf {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          border: none;
          border-radius: 0.5rem;
          color: white;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-export-pdf:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        }

        .info-box {
          margin-top: 1rem;
          padding: 0.75rem 1rem;
          background: rgba(59, 130, 246, 0.08);
          border-radius: 0.5rem;
          border: 1px solid rgba(59, 130, 246, 0.2);
          font-size: 0.85rem;
          color: #93c5fd;
        }

        .info-box p { margin: 0; }

        /* Modal Form Styles */
        .modal-body label {
          display: block;
          margin-bottom: 0.5rem;
          color: #94a3b8;
          font-size: 0.9rem;
        }

        .modal-body input,
        .modal-body textarea {
          width: 100%;
          padding: 0.75rem;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(51, 65, 85, 0.5);
          border-radius: 0.5rem;
          color: white;
          font-size: 0.95rem;
          margin-bottom: 1rem;
          outline: none;
          transition: all 0.2s;
          font-family: inherit;
        }

        .modal-body input:focus,
        .modal-body textarea:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
          background: rgba(30, 41, 59, 0.8);
        }

        .loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          gap: 1rem;
          color: #94a3b8;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(59, 130, 246, 0.1);
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .no-results {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          gap: 1rem;
          color: #64748b;
          text-align: center;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Responsive Design */
        @media (max-width: 1024px) {
          .nav-links, .nav-actions {
            display: none;
          }

          .mobile-toggle {
            display: block;
            margin-left: auto;
          }

          .mobile-menu {
            display: flex;
            flex-direction: column;
            padding: 1rem 2rem 2rem;
            background: #0f172a;
            border-bottom: 1px solid rgba(51, 65, 85, 0.5);
            gap: 0.5rem;
          }

          .mobile-link {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            color: #94a3b8;
            text-decoration: none;
            border-radius: 0.75rem;
          }

          .mobile-link.active {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
          }

          .mobile-divider {
            height: 1px;
            background: rgba(51, 65, 85, 0.5);
            margin: 0.5rem 0;
          }

          .mobile-logout {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: rgba(239, 68, 68, 0.1);
            border: 1px solid rgba(239, 68, 68, 0.2);
            border-radius: 0.75rem;
            color: #ef4444;
            width: 100%;
            cursor: pointer;
          }
        }

        @media (max-width: 640px) {
          .content {
            padding: 1rem;
          }
          
          .page-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1.5rem;
          }

          .filters-section {
            flex-direction: column;
          }

          .templates-grid {
            grid-template-columns: 1fr;
          }

          .modal-overlay {
            padding: 0;
          }

          .modal-content {
            height: 100vh;
            max-height: 100vh;
            border-radius: 0;
          }

          .modal-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </>
  );
};

export default CVTemplatesPage;
