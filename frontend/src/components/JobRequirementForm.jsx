import React, { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';

const JobRequirementForm = ({ onMatch, loading }) => {
  const [formData, setFormData] = useState({
    requiredSkills: '',
    minExperience: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const skillsArray = formData.requiredSkills.split(',').map(s => s.trim()).filter(s => s !== '');
    
    onMatch({
      requiredSkills: skillsArray,
      minExperience: Number(formData.minExperience) || 0
    });
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ marginBottom: '2rem' }}>
      <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Search size={24} color="var(--accent-color)" />
        Find Best Candidates
      </h2>

      <form onSubmit={handleSubmit} className="grid-2 align-center">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="requiredSkills">Required Skills (comma-separated)</label>
          <input
            type="text"
            id="requiredSkills"
            name="requiredSkills"
            className="form-control"
            value={formData.requiredSkills}
            onChange={handleChange}
            placeholder="e.g. React, Node.js"
            required
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="minExperience">Minimum Experience (Years)</label>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <input
              type="number"
              id="minExperience"
              name="minExperience"
              className="form-control"
              value={formData.minExperience}
              onChange={handleChange}
              min="0"
              step="0.5"
              placeholder="e.g. 2"
              required
            />
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flexShrink: 0 }}>
              {loading ? 'Matching...' : <><Sparkles size={18} /> Match & Rank</>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default JobRequirementForm;
