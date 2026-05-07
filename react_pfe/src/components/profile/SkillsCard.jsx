import React from 'react';
import { motion } from 'framer-motion';
import './ProfileBlocks.css';

const SkillsCard = ({ title = 'Compétences', skills = [] }) => (
  <motion.div
    className="profile-card"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    <div className="profile-card__title">{title}</div>
    <div className="skill-row">
      {skills.map((skill) => (
        <div key={skill.label} className="skill-pill">
          <span>{skill.label}</span>
          {skill.level && <small>{skill.level}</small>}
        </div>
      ))}
    </div>
    {skills.some((skill) => skill.progress !== undefined) && (
      <div className="skill-row">
        {skills.map((skill) => (
          <div key={`${skill.label}-bar`} className="skill-progress">
            <div className="profile-chip">{skill.label}</div>
            <div className="skill-bar">
              <div className="skill-fill" style={{ width: `${skill.progress || 0}%` }} />
            </div>
          </div>
        ))}
      </div>
    )}
  </motion.div>
);

export default SkillsCard;
