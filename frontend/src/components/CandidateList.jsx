import React from 'react';
import { Users, Briefcase, Star, Edit2, Trash2 } from 'lucide-react';

const CandidateList = ({ candidates, loading, onEdit, onDelete }) => {
  if (loading) {
    return <div className="text-center" style={{ padding: '3rem' }}>Loading candidates...</div>;
  }

  if (candidates.length === 0) {
    return (
      <div className="glass-panel text-center" style={{ padding: '3rem', color: 'var(--text-secondary)' }}>
        <Users size={48} style={{ opacity: 0.5, margin: '0 auto 1rem' }} />
        <h3>No candidates found</h3>
        <p>Add some candidates to get started.</p>
      </div>
    );
  }

  return (
    <div className="grid-2 animate-fade-in">
      {candidates.map((candidate) => (
        <div key={candidate._id} className="glass-panel" style={{ padding: '1.5rem', position: 'relative' }}>

          <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => onEdit(candidate)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }} title="Edit">
              <Edit2 size={16} />
            </button>
            <button onClick={() => { if (window.confirm('Are you sure you want to delete this candidate?')) onDelete(candidate._id) }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--danger-color)' }} title="Delete">
              <Trash2 size={16} />
            </button>
          </div>

          <div className="d-flex align-center mb-4 gap-4">
            <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '0.5rem', borderRadius: '50%' }}>
              <UserAvatar name={candidate.name} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{candidate.name}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{candidate.email}</p>
            </div>
          </div>

          <div className="mb-4 d-flex align-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            <Briefcase size={18} color="var(--accent-color)" />
            {candidate.experience} years of experience
          </div>

          <div>
            <div className="d-flex align-center gap-2 mb-2" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <Star size={16} /> Skills:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {candidate.skills.map((skill, index) => (
                <span key={index} className="tag">{skill}</span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const UserAvatar = ({ name }) => {
  const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  return (
    <div style={{
      width: '40px',
      height: '40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--accent-gradient)',
      color: 'white',
      borderRadius: '50%',
      fontWeight: 'bold',
      fontSize: '0.9rem'
    }}>
      {initials}
    </div>
  );
};

export default CandidateList;
