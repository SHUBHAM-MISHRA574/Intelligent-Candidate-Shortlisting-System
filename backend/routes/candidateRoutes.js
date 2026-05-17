const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');

// 1. Add Candidate
router.post('/candidates', async (req, res) => {
  try {
    const { name, email, skills, experience } = req.body;
    const newCandidate = new Candidate({ name, email, skills, experience });
    await newCandidate.save();
    res.status(201).json(newCandidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add candidate' });
  }
});

// 2. Get All Candidates
router.get('/candidates', async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
});

// 2a. Update Candidate (PUT)
router.put('/candidates/:id', async (req, res) => {
  try {
    const { name, email, skills, experience } = req.body;
    const updatedCandidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { name, email, skills, experience },
      { new: true } // returns the updated document
    );
    if (!updatedCandidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    res.json(updatedCandidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update candidate' });
  }
});

// 2b. Delete Candidate (DELETE)
router.delete('/candidates/:id', async (req, res) => {
  try {
    const deletedCandidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!deletedCandidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete candidate' });
  }
});

// 3. Shortlist Candidates (Basic Logic)
router.post('/match', async (req, res) => {
  try {
    const { requiredSkills, minExperience } = req.body;
    const candidates = await Candidate.find();

    const matchedCandidates = candidates.map(candidate => {
      // Calculate match score based on skills
      const matchedSkills = candidate.skills.filter(skill =>
        requiredSkills.map(s => s.toLowerCase()).includes(skill.toLowerCase())
      );
      
      let matchScore = 0;
      if (requiredSkills.length > 0) {
         matchScore = (matchedSkills.length / requiredSkills.length) * 100;
      }

      // Check experience criteria
      const meetsExperience = candidate.experience >= minExperience;

      return {
        ...candidate._doc,
        matchedSkills,
        matchScore: Math.round(matchScore),
        meetsExperience
      };
    });

    // Sort by match score (descending) and then by experience if scores are equal
    matchedCandidates.sort((a, b) => {
      if (b.matchScore === a.matchScore) {
        return b.experience - a.experience;
      }
      return b.matchScore - a.matchScore;
    });

    res.json(matchedCandidates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to match candidates' });
  }
});

// 4. AI-Based Candidate Suggestion
router.post('/ai/shortlist', async (req, res) => {
  try {
    const { requiredSkills, minExperience, candidates } = req.body;
    
    // We will use native fetch for the API call (Node 18+ supports fetch)
    // Or we could use axios if fetch is not available, but native fetch is good.
    const prompt = `Job requires: ${requiredSkills.join(', ')} (${minExperience}+ years experience)\n` +
      `Candidates:\n` +
      candidates.map((c, i) => `${i + 1}. ${c.name} - ${c.skills.join(', ')} - ${c.experience} years`).join('\n') +
      `\n\nRank candidates and explain why. Please be concise and use clear text/bullet points (no JSON).`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openrouter/auto", // Automatically routes to the best available model for your tier
        messages: [
          { role: "system", content: "You are an expert technical recruiter." },
          { role: "user", content: prompt }
        ]
      })
    });

    if (!response.ok) {
       const errBody = await response.text();
       console.error("OpenRouter Error:", errBody);
       return res.status(response.status).json({ error: "Failed to fetch from OpenRouter" });
    }

    const data = await response.json();
    const aiMessage = data.choices[0].message.content;

    res.json({ aiRecommendation: aiMessage });
  } catch (error) {
    console.error("AI Shortlist Error:", error);
    res.status(500).json({ error: 'Failed to generate AI shortlist' });
  }
});

module.exports = router;
