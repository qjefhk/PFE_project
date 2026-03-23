import React from 'react';
import { Mail, Phone, MapPin, Linkedin } from 'lucide-react';
import './cvTemplates.css';

const StudentTemplateClassic = ({ data }) => {
  const {
    fullName = '',
    email = '',
    phone = '',
    address = '',
    linkedin = '',
    summary = '',
    education = [],
    experience = [],
    skills = []
  } = data;

  return (
    <div className="cv-a4-paper student-classic">
      {/* Header */}
      <header className="cv-header">
        <h1 className="cv-name">{fullName || 'NOM PRÉNOM'}</h1>
        <div className="cv-contact">
          {email && (
            <span className="cv-contact-item">
              <Mail size={12} /> {email}
            </span>
          )}
          {phone && (
            <span className="cv-contact-item">
              <Phone size={12} /> {phone}
            </span>
          )}
          {address && (
            <span className="cv-contact-item">
              <MapPin size={12} /> {address}
            </span>
          )}
          {linkedin && (
            <span className="cv-contact-item">
              <Linkedin size={12} /> {linkedin}
            </span>
          )}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className="cv-section">
          <h2 className="cv-section-title">Profil</h2>
          <p className="cv-summary">{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Expérience Professionnelle</h2>
          {experience.map((exp, index) => (
            <div key={index} className="cv-entry">
              <div className="cv-entry-header">
                <div>
                  <h3 className="cv-entry-title">{exp.title}</h3>
                  <p className="cv-entry-subtitle">{exp.company}</p>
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
        <section className="cv-section">
          <h2 className="cv-section-title">Formation</h2>
          {education.map((edu, index) => (
            <div key={index} className="cv-entry">
              <div className="cv-entry-header">
                <div>
                  <h3 className="cv-entry-title">{edu.degree}</h3>
                  <p className="cv-entry-subtitle">{edu.school}</p>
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

      {/* Skills */}
      {skills && skills.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Compétences</h2>
          <div className="cv-skills-list">
            {skills.map((skill, index) => (
              <span key={index} className="cv-skill-item">
                {typeof skill === 'string' ? skill : skill.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default StudentTemplateClassic;
