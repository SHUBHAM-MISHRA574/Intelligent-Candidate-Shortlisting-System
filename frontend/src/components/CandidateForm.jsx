import React, { useState, useEffect } from 'react';
import { addCandidate, updateCandidate } from '../services/api';
import { UserPlus, CheckCircle, AlertCircle, Save, X } from 'lucide-react';

const CandidateForm = ({ onCandidateAdded, initialData, onCancelEdit }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    skills: '',
    experience: ''
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  // Populate form if initialData changes (Edit Mode)
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        email: initialData.email,
        skills: initialData.skills.join(', '),
        experience: initialData.experience
      });
      setStatus({ type: '', message: '' });
    } else {
      setFormData({ name: '', email: '', skills: '', experience: '' });
    }
  }, [initialData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const skillsArray = formData.skills.split(',').map(s => s.trim()).filter(s => s !== '');

      const payload = {
        name: formData.name,
        email: formData.email,
        skills: skillsArray,
        experience: Number(formData.experience)
      };

      if (initialData) {
        await updateCandidate(initialData._id, payload);
        setStatus({ type: 'success', message: 'Candidate updated successfully!' });
      } else {
        await addCandidate(payload);
        setStatus({ type: 'success', message: 'Candidate added successfully!' });
        setFormData({ name: '', email: '', skills: '', experience: '' });
      }

      if (onCandidateAdded) onCandidateAdded();
    } catch (error) {
      setStatus({ type: 'error', message: initialData ? 'Failed to update candidate.' : 'Failed to add candidate. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ position: 'relative' }}>
      {initialData && (
        <button onClick={onCancelEdit} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }} title="Cancel Edit">
          <X size={20} />
        </button>
      )}
      <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {initialData ? <Save size={24} color="var(--warning-color)" /> : <UserPlus size={24} color="var(--accent-color)" />}
        {initialData ? 'Edit Candidate' : 'Add New Candidate'}
      </h2>

      {status.message && (
        <div style={{
          padding: '1rem',
          marginBottom: '1.5rem',
          borderRadius: '8px',
          background: status.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          color: status.type === 'success' ? 'var(--success-color)' : 'var(--danger-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {status.message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. John Doe"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. john@example.com"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="skills">Skills (comma-separated)</label>
          <input
            type="text"
            id="skills"
            name="skills"
            className="form-control"
            value={formData.skills}
            onChange={handleChange}
            placeholder="e.g. React, Node.js, MongoDB"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="experience">Years of Experience</label>
          <input
            type="number"
            id="experience"
            name="experience"
            className="form-control"
            value={formData.experience}
            onChange={handleChange}
            min="0"
            step="0.5"
            placeholder="e.g. 3"
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
          {loading ? 'Adding...' : 'Add Candidate'}
        </button>
      </form>
    </div>
  );
};

export default CandidateForm;
