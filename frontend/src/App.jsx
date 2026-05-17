import React, { useState, useEffect } from 'react';
import { getCandidates, matchCandidates, aiShortlist, deleteCandidate } from './services/api';
import CandidateForm from './components/CandidateForm';
import JobRequirementForm from './components/JobRequirementForm';
import CandidateList from './components/CandidateList';
import ShortlistedDisplay from './components/ShortlistedDisplay';
import { Sparkles, Users } from 'lucide-react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('candidates'); // 'candidates', 'shortlist'
  const [candidates, setCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  const [editingCandidate, setEditingCandidate] = useState(null);
  
  // Shortlist State
  const [matchedCandidates, setMatchedCandidates] = useState(null);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const fetchCandidates = async () => {
    setLoadingCandidates(true);
    try {
      const data = await getCandidates();
      setCandidates(data);
    } catch (error) {
      console.error('Failed to fetch candidates:', error);
    } finally {
      setLoadingCandidates(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleDeleteCandidate = async (id) => {
    try {
      await deleteCandidate(id);
      fetchCandidates();
      if (editingCandidate && editingCandidate._id === id) {
        setEditingCandidate(null);
      }
    } catch (error) {
      console.error('Failed to delete candidate:', error);
      alert('Failed to delete candidate');
    }
  };

  const handleEditCandidate = (candidate) => {
    setEditingCandidate(candidate);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCandidateAddedOrUpdated = () => {
    fetchCandidates();
    setEditingCandidate(null);
  };

  const handleMatch = async (jobRequirements) => {
    setMatchingLoading(true);
    setMatchedCandidates(null);
    setAiRecommendation('');
    setActiveTab('shortlist');

    try {
      // 1. Basic Matching
      const matched = await matchCandidates(jobRequirements);
      setMatchedCandidates(matched);

      // 2. AI Shortlisting (Background/Parallelish)
      setAiLoading(true);
      const aiResponse = await aiShortlist({
        ...jobRequirements,
        candidates: matched.map(c => ({ name: c.name, skills: c.skills, experience: c.experience }))
      });
      
      if (aiResponse.error) {
         setAiRecommendation(`AI Analysis Failed: ${aiResponse.error}`);
      } else {
         setAiRecommendation(aiResponse.aiRecommendation);
      }
    } catch (error) {
      console.error('Matching process failed:', error);
      if (error.response && error.response.data && error.response.data.error) {
         setAiRecommendation(`AI Error: ${error.response.data.error}. Please check your OpenRouter API key.`);
      } else {
         setAiRecommendation('AI Error: Failed to connect to the server or OpenRouter.');
      }
    } finally {
      setMatchingLoading(false);
      setAiLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="animate-fade-in">
        <h1>
          <span className="gradient-text">Hire</span>Smart AI
        </h1>
        <p>Intelligent Candidate Shortlisting System</p>
      </header>

      <div className="tabs animate-fade-in">
        <button 
          className={`tab ${activeTab === 'candidates' ? 'active' : ''}`}
          onClick={() => setActiveTab('candidates')}
        >
          <div className="d-flex align-center gap-2">
            <Users size={18} /> Manage Candidates
          </div>
        </button>
        <button 
          className={`tab ${activeTab === 'shortlist' ? 'active' : ''}`}
          onClick={() => setActiveTab('shortlist')}
        >
          <div className="d-flex align-center gap-2">
            <Sparkles size={18} /> AI Shortlisting
          </div>
        </button>
      </div>

      <main>
        {activeTab === 'candidates' && (
          <div className="grid-2">
            <div>
              <CandidateForm 
                onCandidateAdded={handleCandidateAddedOrUpdated} 
                initialData={editingCandidate} 
                onCancelEdit={() => setEditingCandidate(null)}
              />
            </div>
            <div>
              <h2 style={{ marginBottom: '1.5rem', fontFamily: 'Outfit' }}>Candidate Database</h2>
              <CandidateList 
                candidates={candidates} 
                loading={loadingCandidates} 
                onEdit={handleEditCandidate}
                onDelete={handleDeleteCandidate}
              />
            </div>
          </div>
        )}

        {activeTab === 'shortlist' && (
          <div>
            <JobRequirementForm onMatch={handleMatch} loading={matchingLoading} />
            
            {matchedCandidates && (
              <ShortlistedDisplay 
                matchedCandidates={matchedCandidates} 
                aiRecommendation={aiRecommendation}
                aiLoading={aiLoading}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
