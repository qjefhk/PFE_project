import React, { useRef, useImperativeHandle, forwardRef } from 'react';
import StudentTemplateClassic from './StudentTemplateClassic';
import StudentTemplateModern from './StudentTemplateModern';
import StudentTemplateCreative from './StudentTemplateCreative';
import ResearchTemplateAcademic from './ResearchTemplateAcademic';
import ResearchTemplateModern from './ResearchTemplateModern';
import './cvTemplates.css';

const CVPreview = forwardRef(({ template, data }, ref) => {
  const paperRef = useRef(null);
  
  // Expose the paperRef to parent component
  useImperativeHandle(ref, () => ({
    getPaperElement: () => paperRef.current
  }));

  const renderTemplate = () => {
    switch (template) {
      case 'student-classic':
        return <StudentTemplateClassic data={data} />;
      case 'student-modern':
        return <StudentTemplateModern data={data} />;
      case 'student-creative':
        return <StudentTemplateCreative data={data} />;
      case 'research-academic':
        return <ResearchTemplateAcademic data={data} />;
      case 'research-modern':
        return <ResearchTemplateModern data={data} />;
      default:
        return <StudentTemplateClassic data={data} />;
    }
  };

  return (
    <div className="cv-preview-container">
      <div className="cv-preview-scale">
        <div ref={paperRef}>
          {renderTemplate()}
        </div>
      </div>
    </div>
  );
});

CVPreview.displayName = 'CVPreview';

export default CVPreview;
