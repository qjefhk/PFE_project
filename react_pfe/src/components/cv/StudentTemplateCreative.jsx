import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Globe, User, Briefcase, GraduationCap, Award, Star } from 'lucide-react';
import './cvTemplates.css';

const StudentTemplateCreative = ({ data }) => {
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
    <div className="cv-a4-paper student-creative">
      {/* Header */}
      <header className="cv-header">
        <div className="cv-header-content">
          <div>
            <h1 className="cv-name">{fullName || 'NOM PRÉNOM'}</h1>
            {title && <p className="cv-title">{title}</p>}
          </div>
          <div className="cv-contact-info">
            {email && (
              <div className="cv-contact-item">
                <span>{email}</span>
                <Mail size={12} />
              </div>
            )}
            {phone && (
              <div className="cv-contact-item">
                <span>{phone}</span>
                <Phone size={12} />
              </div>
            )}
            {address && (
              <div className="cv-contact-item">
                <span>{address}</span>
                <MapPin size={12} />
              </div>
            )}
            {linkedin && (
              <div className="cv-contact-item">
                <span>{linkedin}</span>
                <Linkedin size={12} />
              </div>
            )}
            {website && (
              <div className="cv-contact-item">
                <span>{website}</span>
                <Globe size={12} />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="cv-body">
        {/* Summary - Full Width */}
        {summary && (
          <section className="cv-section cv-section-full">
            <h2 className="cv-section-title">
              <span className="cv-section-icon"><User size={14} /></span>
              Profil
            </h2>
            <p className="cv-summary">{summary}</p>
          </section>
        )}

        {/* Experience */}
        {experience && experience.length > 0 && (
          <section className="cv-section">
            <h2 className="cv-section-title">
              <span className="cv-section-icon"><Briefcase size={14} /></span>
              Expérience
            </h2>
            {experience.map((exp, index) => (
              <div key={index} className="cv-entry">
                <h3 className="cv-entry-title">{exp.title}</h3>
                <p className="cv-entry-subtitle">{exp.company}</p>
                <p className="cv-entry-date">{exp.period}</p>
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
            <h2 className="cv-section-title">
              <span className="cv-section-icon"><GraduationCap size={14} /></span>
              Formation
            </h2>
            {education.map((edu, index) => (
              <div key={index} className="cv-entry">
                <h3 className="cv-entry-title">{edu.degree}</h3>
                <p className="cv-entry-subtitle">{edu.school}</p>
                <p className="cv-entry-date">{edu.year}</p>
                {edu.description && (
                  <p className="cv-entry-description">{edu.description}</p>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Skills - Full Width */}
        {skills && skills.length > 0 && (
          <section className="cv-section cv-section-full">
            <h2 className="cv-section-title">
              <span className="cv-section-icon"><Star size={14} /></span>
              Compétences
            </h2>
            <div className="cv-skills-container">
              {skills.map((skill, index) => (
                <span key={index} className="cv-skill-tag">
                  {typeof skill === 'string' ? skill : skill.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Languages - Full Width */}
        {languages && languages.length > 0 && (
          <section className="cv-section cv-section-full">
            <h2 className="cv-section-title">
              <span className="cv-section-icon"><Award size={14} /></span>
              Langues
            </h2>
            <div className="cv-skills-container">
              {languages.map((lang, index) => (
                <span key={index} className="cv-skill-tag">
                  {typeof lang === 'string' ? lang : `${lang.name} - ${lang.level}`}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default StudentTemplateCreative;
