import React from 'react';
import { Bot, CheckCircle, XCircle } from 'lucide-react';

const ShortlistedDisplay = ({ matchedCandidates, aiRecommendation, aiLoading }) => {
  if (!matchedCandidates) {
    return null;
  }

  if (matchedCandidates.length === 0) {
    return (
      <div className="glass-panel text-center animate-fade-in" style={{ marginTop: '2rem', padding: '3rem', color: 'var(--text-secondary)' }}>
        <h3>No Candidates Available</h3>
        <p>There are no candidates in the database to match against. Please go to the 'Manage Candidates' tab and add some candidates first.</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* AI Recommendation Section */}
      <div className="glass-panel" style={{ marginBottom: '2rem', border: '1px solid var(--accent-color)' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#c4b5fd' }}>
          <Bot size={24} /> AI Recommendation (OpenRouter)
        </h3>
        {aiLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <span className="spinner" style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(139, 92, 246, 0.3)', borderTopColor: 'var(--accent-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></span>
            Analyzing profiles with AI...
          </div>
        ) : aiRecommendation ? (
          <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-primary)', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', lineHeight: '1.8' }}>
            {aiRecommendation}
          </div>
        ) : (
          <div style={{ color: 'var(--text-secondary)' }}>No AI analysis available.</div>
        )}
      </div>

      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>

      {/* Basic Match Results */}
      <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <CheckCircle size={24} color="var(--success-color)" /> Ranked Candidates
      </h3>
      
      <div className="grid-2">
        {matchedCandidates.map((candidate, index) => (
          <div key={candidate._id} className="glass-panel" style={{ position: 'relative', overflow: 'hidden' }}>
            {/* Rank Badge */}
            <div style={{
              position: 'absolute', top: 0, right: 0, 
              background: index === 0 ? 'var(--warning-color)' : index === 1 ? 'silver' : index === 2 ? '#cd7f32' : 'rgba(255,255,255,0.1)',
              color: index < 3 ? '#000' : '#fff',
              padding: '0.25rem 1rem',
              fontWeight: 'bold',
              borderBottomLeftRadius: '8px',
              fontSize: '0.9rem'
            }}>
              Rank #{index + 1}
            </div>

            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', marginTop: '0.5rem' }}>{candidate.name}</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <div className="d-flex justify-between" style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                <span>Match Score</span>
                <span style={{ fontWeight: 'bold', color: candidate.matchScore >= 80 ? 'var(--success-color)' : candidate.matchScore >= 50 ? 'var(--warning-color)' : 'var(--danger-color)' }}>
                  {candidate.matchScore}%
                </span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: `${candidate.matchScore}%`, background: candidate.matchScore >= 80 ? 'var(--success-color)' : candidate.matchScore >= 50 ? 'var(--warning-color)' : 'var(--danger-color)' }}></div>
              </div>
            </div>

            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              <strong>Experience:</strong> {candidate.experience} years 
              {candidate.meetsExperience ? <CheckCircle size={14} color="var(--success-color)" style={{marginLeft: '4px', verticalAlign: 'middle'}}/> : <XCircle size={14} color="var(--danger-color)" style={{marginLeft: '4px', verticalAlign: 'middle'}}/>}
            </div>

            <div>
              <strong style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Matched Skills:</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                {candidate.matchedSkills.map((skill, i) => (
                  <span key={i} className="tag" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.3)' }}>{skill}</span>
                ))}
                {candidate.skills.filter(s => !candidate.matchedSkills.includes(s)).map((skill, i) => (
                  <span key={`u-${i}`} className="tag" style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-secondary)', borderColor: 'rgba(255, 255, 255, 0.1)' }}>{skill}</span>
                ))}
              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default ShortlistedDisplay;
