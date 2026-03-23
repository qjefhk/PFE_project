import React from 'react';
import { Mail, Phone, Globe, MapPin } from 'lucide-react';
import './cvTemplates.css';

const ResearchTemplateAcademic = ({ data }) => {
  const {
    fullName = '',
    title = '',
    email = '',
    phone = '',
    address = '',
    website = '',
    researchInterests = '',
    education = [],
    publications = [],
    conferences = [],
    teachingExperience = [],
    researchProjects = [],
    grants = [],
    skills = []
  } = data;

  return (
    <div className="cv-a4-paper research-academic">
      {/* Header */}
      <header className="cv-header">
        <h1 className="cv-name">{fullName || 'Dr. NOM PRÉNOM'}</h1>
        {title && <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>{title}</p>}
        <div className="cv-contact">
          {email && (
            <span className="cv-contact-item">
              <Mail size={11} style={{ marginRight: '4px' }} /> {email}
            </span>
          )}
          {phone && (
            <span className="cv-contact-item">
              <Phone size={11} style={{ marginRight: '4px' }} /> {phone}
            </span>
          )}
          {address && (
            <span className="cv-contact-item">
              <MapPin size={11} style={{ marginRight: '4px' }} /> {address}
            </span>
          )}
          {website && (
            <span className="cv-contact-item">
              <Globe size={11} style={{ marginRight: '4px' }} /> {website}
            </span>
          )}
        </div>
      </header>

      {/* Research Interests */}
      {researchInterests && (
        <section className="cv-section">
          <h2 className="cv-section-title">Research Interests</h2>
          <p className="cv-research-interests">{researchInterests}</p>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Education</h2>
          {education.map((edu, index) => (
            <div key={index} className="cv-entry">
              <strong>{edu.degree}</strong>, {edu.institution}, {edu.year}
              {edu.thesis && (
                <div style={{ fontStyle: 'italic', color: '#555', marginTop: '2px' }}>
                  Thesis: {edu.thesis}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Publications */}
      {publications && publications.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Publications</h2>
          {publications.map((pub, index) => (
            <div key={index} className="cv-publication">
              <span className="cv-publication-authors">{pub.authors}. </span>
              <span className="cv-publication-year">({pub.year}). </span>
              <span className="cv-publication-title">{pub.title}. </span>
              <span className="cv-publication-journal">{pub.journal}</span>.
            </div>
          ))}
        </section>
      )}

      {/* Conferences */}
      {conferences && conferences.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Conference Presentations</h2>
          {conferences.map((conf, index) => (
            <div key={index} className="cv-conference">
              <strong>{conf.title}</strong>. {conf.event}, {conf.year}
              {conf.type && <span> ({conf.type})</span>}
            </div>
          ))}
        </section>
      )}

      {/* Teaching Experience */}
      {teachingExperience && teachingExperience.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Teaching Experience</h2>
          {teachingExperience.map((teach, index) => (
            <div key={index} className="cv-teaching-entry">
              <span><strong>{teach.course}</strong>, {teach.institution}</span>
              <span>{teach.period}</span>
            </div>
          ))}
        </section>
      )}

      {/* Research Projects */}
      {researchProjects && researchProjects.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Research Projects</h2>
          {researchProjects.map((project, index) => (
            <div key={index} className="cv-entry">
              <strong>{project.title}</strong> ({project.period})
              {project.funding && (
                <span style={{ color: '#555' }}> - Funded by {project.funding}</span>
              )}
              {project.description && (
                <div style={{ marginTop: '3px', color: '#444' }}>{project.description}</div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Grants & Funding */}
      {grants && grants.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Grants & Funding</h2>
          {grants.map((grant, index) => (
            <div key={index} className="cv-grant-entry">
              <div className="cv-grant-title">{grant.title}</div>
              <div className="cv-grant-details">
                {grant.agency}, {grant.amount}, {grant.period}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <section className="cv-section">
          <h2 className="cv-section-title">Technical Skills</h2>
          <div style={{ fontSize: '10.5px', lineHeight: '1.6' }}>
            {skills.map((skill, index) => (
              <span key={index}>
                {typeof skill === 'string' ? skill : skill.name}
                {index < skills.length - 1 ? ' • ' : ''}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ResearchTemplateAcademic;
