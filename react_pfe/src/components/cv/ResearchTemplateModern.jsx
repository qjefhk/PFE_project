import React from 'react';
import { Mail, Phone, Globe, MapPin, BookOpen, GraduationCap, Users, Award, FlaskConical, DollarSign, Lightbulb, Wrench } from 'lucide-react';
import './cvTemplates.css';

const ResearchTemplateModern = ({ data }) => {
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
    <div className="cv-a4-paper research-modern">
      {/* Sidebar */}
      <aside className="cv-sidebar">
        <div className="cv-sidebar-header">
          <h1 className="cv-name">{fullName || 'Dr. NOM PRÉNOM'}</h1>
          {title && <p className="cv-title">{title}</p>}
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
          {website && (
            <div className="cv-contact-item">
              <Globe className="cv-contact-icon" size={14} />
              <span>{website}</span>
            </div>
          )}
        </div>

        {/* Research Interests */}
        {researchInterests && (
          <div className="cv-sidebar-section">
            <h3 className="cv-sidebar-section-title">Research Interests</h3>
            <div className="cv-research-interests-box">
              {researchInterests}
            </div>
          </div>
        )}

        {/* Skills */}
        {skills && skills.length > 0 && (
          <div className="cv-sidebar-section">
            <h3 className="cv-sidebar-section-title">Technical Skills</h3>
            <div style={{ fontSize: '10px', lineHeight: '1.8', color: '#495057' }}>
              {skills.map((skill, index) => (
                <div key={index} style={{ marginBottom: '4px' }}>
                  • {typeof skill === 'string' ? skill : skill.name}
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="cv-main">
        {/* Education */}
        {education && education.length > 0 && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">
              <GraduationCap size={16} className="cv-section-icon" />
              Education
            </h2>
            {education.map((edu, index) => (
              <div key={index} className="cv-entry">
                <div className="cv-entry-header">
                  <div>
                    <h3 className="cv-entry-title">{edu.degree}</h3>
                    <p className="cv-entry-subtitle">{edu.institution}</p>
                  </div>
                  <span className="cv-entry-date">{edu.year}</span>
                </div>
                {edu.thesis && (
                  <p className="cv-entry-description">Thesis: {edu.thesis}</p>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Publications */}
        {publications && publications.length > 0 && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">
              <BookOpen size={16} className="cv-section-icon" />
              Publications
            </h2>
            {publications.map((pub, index) => (
              <div key={index} className="cv-publication">
                <span className="cv-publication-authors">{pub.authors}. </span>
                <span>({pub.year}). </span>
                <span className="cv-publication-title">{pub.title}. </span>
                <span className="cv-publication-journal">{pub.journal}</span>.
              </div>
            ))}
          </section>
        )}

        {/* Conferences */}
        {conferences && conferences.length > 0 && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">
              <Users size={16} className="cv-section-icon" />
              Conference Presentations
            </h2>
            {conferences.map((conf, index) => (
              <div key={index} className="cv-conference">
                <span className="cv-conference-title">{conf.title}</span>
                <span style={{ color: '#6c757d' }}>. {conf.event}, {conf.year}</span>
                {conf.type && <span style={{ fontStyle: 'italic', color: '#868e96' }}> ({conf.type})</span>}
              </div>
            ))}
          </section>
        )}

        {/* Teaching Experience */}
        {teachingExperience && teachingExperience.length > 0 && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">
              <Award size={16} className="cv-section-icon" />
              Teaching Experience
            </h2>
            {teachingExperience.map((teach, index) => (
              <div key={index} className="cv-entry">
                <div className="cv-entry-header">
                  <div>
                    <h3 className="cv-entry-title">{teach.course}</h3>
                    <p className="cv-entry-subtitle">{teach.institution}</p>
                  </div>
                  <span className="cv-entry-date">{teach.period}</span>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Research Projects */}
        {researchProjects && researchProjects.length > 0 && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">
              <FlaskConical size={16} className="cv-section-icon" />
              Research Projects
            </h2>
            {researchProjects.map((project, index) => (
              <div key={index} className="cv-entry">
                <div className="cv-entry-header">
                  <h3 className="cv-entry-title">{project.title}</h3>
                  <span className="cv-entry-date">{project.period}</span>
                </div>
                {project.funding && (
                  <p className="cv-entry-subtitle">Funded by {project.funding}</p>
                )}
                {project.description && (
                  <p className="cv-entry-description">{project.description}</p>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Grants & Funding */}
        {grants && grants.length > 0 && (
          <section className="cv-main-section">
            <h2 className="cv-main-section-title">
              <DollarSign size={16} className="cv-section-icon" />
              Grants & Funding
            </h2>
            {grants.map((grant, index) => (
              <div key={index} className="cv-grant-entry">
                <div className="cv-grant-header">
                  <span className="cv-grant-title">{grant.title}</span>
                  <span className="cv-grant-amount">{grant.amount}</span>
                </div>
                <div className="cv-grant-details">
                  {grant.agency}, {grant.period}
                </div>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
};

export default ResearchTemplateModern;
