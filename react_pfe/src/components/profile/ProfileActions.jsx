import React from 'react';
import './ProfileBlocks.css';

const ProfileActions = ({ actions = [] }) => (
  <div className="profile-actions">
    {actions.map((action) => (
      <button key={action.label} type="button" className="button-pill" onClick={action.onClick}>
        {action.icon}
        {action.label}
      </button>
    ))}
  </div>
);

export default ProfileActions;
