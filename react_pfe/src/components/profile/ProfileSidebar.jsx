import React from 'react';
import './ProfileBlocks.css';

const ProfileSidebar = ({ title, children }) => (
  <aside className="sidebar-card profile-sidebar">
    {title && <h3 className="sidebar-card__title">{title}</h3>}
    {children}
  </aside>
);

export default ProfileSidebar;
