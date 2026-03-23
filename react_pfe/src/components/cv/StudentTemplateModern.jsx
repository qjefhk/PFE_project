import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe, Briefcase, GraduationCap, Award } from 'lucide-react';
import './cvTemplates.css';

const StudentTemplateModern = ({ data }) => {
  const {
    fullName = '',
    title = '',
    email = '',
    phone = '',
    address = '',
    linkedin = '',
    website = '',
    summary = '',
    education = [],
    experience = [],
    skills = [],
    languages = []
  } = data;

  return (
    <div className="cv-a4-paper student-modern">
      {/* Sidebar */}
      <aside className="cv-sidebar">
        <div className="cv-sidebar-header">
          <h1 className="cv-sidebar-name">{fullName || 'NOM PRÉNOM'}</h1>
          {title && <p className="cv-sidebar-title">{title}</p>}
        </div>

        {/* Contact Info */}
        <div className="cv-sidebar-section">
          <h3 className="cv-sidebar-section-title">Contact</h3>
          {email && (
            <div className="cv-contact-item">
              <Mail className="cv-contact-icon" size={14} />
              <span>{email}</span>
            </div>
          )}
          {phone && (
            <div className="cv-contact-item">
              <Phone className="cv-contact-icon" size={14} />
              <span>{phone}</span>
            </div>
          )}
          {address && (
            <div className="cv-contact-item">
              <MapPin className="cv-contact-icon" size={14} />
              <span>{address}</span>
            </div>
          )}
          {linkedin && (
            <div className="cv-contact-item">
              <Linkedin className="cv-contact-icon" size={14} />
              <span>{linkedin}</span>
            </div>
          )}
          {website && (
            <div className="cv-contact-item">
              <Globe className="cv-contact-icon" size={14} />
              <span>{website}</span>
            </div>
          )}
        </div>

        {/* Skills */}
        {skills && skills.length > 0 && (
          <div className="cv-sidebar-section">
            <h3 className="cv-sidebar-section-title">Compétences</h3>
            {skills.map((skill, index) => (
              <div key={index} className="cv-skill-bar">
                <div className="cv-skill-name">
                  {typeof skill === 'string' ? skill : skill.name}
                </div>
                {skill.level && (
                  <div className="cv-skill-progress">
                    <div 
                      className="cv-skill-progress-fill" 
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Languages */}
        {languages && languages.length > 0 && (
          <div className="cv-sidebar-section">
            <h3 className="cv-sidebar-section-title">Langues</h3>
            {languages.map((lang, index) => (
              <div key={index} className="cv-language-item">
                <span>{typeof lang === 'string' ? lang : lang.name}</span>
                <span>{lang.level || ''}</span>
              </div>
            ))}
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="cv-main">
        {/* Summary */}
        {summary && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">Profil</h2>
            <p className="cv-summary-text">{summary}</p>
          </section>
        )}

        {/* Experience */}
        {experience && experience.length > 0 && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">
              <Briefcase size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Expérience Professionnelle
            </h2>
            {experience.map((exp, index) => (
              <div key={index} className="cv-entry">
                <div className="cv-entry-header">
                  <div>
                    <h3 className="cv-entry-title">{exp.title}</h3>
                    <p className="cv-entry-company">{exp.company}</p>
                  </div>
                  <span className="cv-entry-date">{exp.period}</span>
                </div>
                {exp.description && (
                  <p className="cv-entry-description">{exp.description}</p>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Education */}
        {education && education.length > 0 && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">
              <GraduationCap size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Formation
            </h2>
            {education.map((edu, index) => (
              <div key={index} className="cv-entry">
                <div className="cv-entry-header">
                  <div>
                    <h3 className="cv-entry-title">{edu.degree}</h3>
                    <p className="cv-entry-company">{edu.school}</p>
                  </div>
                  <span className="cv-entry-date">{edu.year}</span>
                </div>
                {edu.description && (
                  <p className="cv-entry-description">{edu.description}</p>
                )}
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
};

export default StudentTemplateModern;
