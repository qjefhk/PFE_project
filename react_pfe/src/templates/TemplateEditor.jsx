import React, { useRef, useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const TemplateEditor = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const template = (location.state && location.state.template) || { id, name: 'Modèle', thumbnail: '📄', color: '#3b82f6' };
  const type = (location.state && location.state.type) || 'cv';

  const [data, setData] = useState({ fullName: '', email: '', summary: '', education: '', experience: '', skills: '', coverLetter: '' });
  const previewRef = useRef(null);

  useEffect(() => {
    // optionally load user profile data here
  }, []);

  const handleChange = (e) => setData({ ...data, [e.target.name]: e.target.value });

  const exportPdf = async () => {
    if (!previewRef.current) return;
    const element = previewRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'pt', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${data.fullName || 'document'}.pdf`);
  };

  return (
    <div style={{ padding: 20 }}>
      <button onClick={() => navigate(-1)}>Retour</button>
      <h2>Éditeur — {template.name} ({type === 'cv' ? 'CV' : 'Lettre'})</h2>

      <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
        <div style={{ flex: 1 }}>
          <label>Nom complet</label>
          <input name="fullName" value={data.fullName} onChange={handleChange} />

          <label>Email</label>
          <input name="email" value={data.email} onChange={handleChange} />

          {type === 'cv' ? (
            <>
              <label>Résumé</label>
              <textarea name="summary" value={data.summary} onChange={handleChange} rows={3} />

              <label>Formation</label>
              <textarea name="education" value={data.education} onChange={handleChange} rows={3} />

              <label>Expérience</label>
              <textarea name="experience" value={data.experience} onChange={handleChange} rows={3} />

              <label>Compétences</label>
              <input name="skills" value={data.skills} onChange={handleChange} />
            </>
          ) : (
            <>
              <label>Corps de la lettre</label>
              <textarea name="coverLetter" value={data.coverLetter} onChange={handleChange} rows={10} />
            </>
          )}

          <div style={{ marginTop: 12 }}>
            <button onClick={exportPdf}>Télécharger en PDF</button>
          </div>
        </div>

        <div style={{ width: 420 }}>
          <h4>Aperçu</h4>
          <div ref={previewRef} style={{ border: '1px solid #e5e7eb', padding: 16, borderRadius: 6, background: '#fff' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ fontSize: 40 }}>{template.thumbnail}</div>
              <div>
                <h3 style={{ margin: 0 }}>{data.fullName || 'Nom Prénom'}</h3>
                <div style={{ color: '#6b7280' }}>{data.email || 'email@example.com'}</div>
              </div>
            </div>

            {type === 'cv' ? (
              <div style={{ marginTop: 12 }}>
                <h4>Résumé</h4>
                <p>{data.summary || 'Résumé professionnel...'}</p>

                <h4>Formation</h4>
                <p>{data.education || 'Détails de la formation...'}</p>

                <h4>Expérience</h4>
                <p>{data.experience || 'Expériences professionnelles...'}</p>

                <h4>Compétences</h4>
                <p>{data.skills || 'Compétences clés...'}</p>
              </div>
            ) : (
              <div style={{ marginTop: 12 }}>
                <p>{data.coverLetter || 'Corps de la lettre de motivation...'}</p>
                <div style={{ marginTop: 24 }}>Cordialement,<br />{data.fullName || 'Nom Prénom'}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateEditor;
