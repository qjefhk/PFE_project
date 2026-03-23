import React from 'react';
import { Eye, Edit, Star, Check } from 'lucide-react';

const TemplateCard = ({ 
  template, 
  isSelected, 
  onSelect, 
  onPreview 
}) => {
  const { id, name, description, thumbnail, tags = [], isRecommended } = template;

  const getTagColor = (tag) => {
    const colors = {
      'ATS-friendly': '#10b981',
      'Moderne': '#3b82f6',
      'Créatif': '#8b5cf6',
      'Academic': '#f59e0b',
      'LaTeX-style': '#ef4444',
      'Two-column': '#06b6d4',
      'Classic': '#6b7280'
    };
    return colors[tag] || '#6b7280';
  };

  return (
    <div 
      className={`template-card-professional ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(id)}
    >
      {isRecommended && (
        <div className="template-recommended-badge">
          <Star size={12} fill="#fbbf24" color="#fbbf24" />
          Recommandé
        </div>
      )}
      
      {isSelected && (
        <div className="template-selected-indicator">
          <Check size={16} />
        </div>
      )}

      <div className="template-preview-area">
        <div className="template-thumbnail">
          {thumbnail}
        </div>
      </div>

      <div className="template-info">
        <h3 className="template-name">{name}</h3>
        <p className="template-description">{description}</p>
        
        <div className="template-tags">
          {tags.map((tag, index) => (
            <span 
              key={index} 
              className="template-tag"
              style={{ 
                backgroundColor: `${getTagColor(tag)}20`,
                color: getTagColor(tag)
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="template-actions-card">
          <button 
            className="btn-preview-card"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(id);
            }}
          >
            <Eye size={14} />
            Aperçu
          </button>
          <button 
            className={`btn-select-card ${isSelected ? 'selected' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(id);
            }}
          >
            <Edit size={14} />
            {isSelected ? 'Sélectionné' : 'Utiliser'}
          </button>
        </div>
      </div>

      <style>{`
        .template-card-professional {
          background: rgba(30, 41, 59, 0.6);
          border: 2px solid rgba(51, 65, 85, 0.5);
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.3s ease;
          cursor: pointer;
          position: relative;
        }

        .template-card-professional:hover {
          transform: translateY(-4px);
          border-color: rgba(59, 130, 246, 0.5);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .template-card-professional.selected {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }

        .template-recommended-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          background: rgba(251, 191, 36, 0.9);
          border-radius: 20px;
          font-size: 10px;
          font-weight: 600;
          color: #0f172a;
          z-index: 10;
        }

        .template-selected-indicator {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 28px;
          height: 28px;
          background: #3b82f6;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          z-index: 10;
        }

        .template-preview-area {
          height: 160px;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1));
          display: flex;
          align-items: center;
          justify-content: center;
          border-bottom: 1px solid rgba(51, 65, 85, 0.5);
        }

        .template-thumbnail {
          font-size: 4rem;
          opacity: 0.8;
        }

        .template-info {
          padding: 16px;
        }

        .template-name {
          font-size: 15px;
          font-weight: 600;
          color: white;
          margin: 0 0 6px 0;
        }

        .template-description {
          font-size: 12px;
          color: #94a3b8;
          margin: 0 0 12px 0;
          line-height: 1.4;
        }

        .template-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 14px;
        }

        .template-tag {
          padding: 3px 8px;
          border-radius: 10px;
          font-size: 10px;
          font-weight: 500;
        }

        .template-actions-card {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .btn-preview-card,
        .btn-select-card {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }

        .btn-preview-card {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
          border: 1px solid rgba(59, 130, 246, 0.3);
        }

        .btn-preview-card:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .btn-select-card {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
        }

        .btn-select-card:hover {
          transform: scale(1.02);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        }

        .btn-select-card.selected {
          background: linear-gradient(135deg, #10b981, #059669);
        }
      `}</style>
    </div>
  );
};

export default TemplateCard;
