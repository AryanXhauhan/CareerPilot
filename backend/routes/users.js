const express = require('express');
const { run, get, all } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const { buildSkillGraph } = require('../engines/skillGraph');
const { predictCareerPaths } = require('../engines/planner');

const router = express.Router();

// GET /api/users/me — full profile
router.get('/me', authMiddleware, (req, res) => {
  try {
    const user = get('SELECT id,name,email,role,title,location,bio,experience_years,education,goal,created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const userSkills = all(`
      SELECT us.skill_id, us.proficiency, us.years_experience,
             s.name, s.category, s.demand_score
      FROM user_skills us
      JOIN skills s ON s.id = us.skill_id
      WHERE us.user_id = ?
      ORDER BY us.proficiency DESC
    `, [req.user.id]);

    res.json({ ...user, skills: userSkills });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/users/me — update profile
router.put('/me', authMiddleware, (req, res) => {
  try {
    const { name, title, location, bio, experience_years, education, goal } = req.body;
    run(`UPDATE users SET name=?, title=?, location=?, bio=?, experience_years=?, education=?, goal=? WHERE id=?`,
      [name, title, location, bio, experience_years, education, goal, req.user.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/users/skills — add/update a skill
router.post('/skills', authMiddleware, (req, res) => {
  try {
    const { skill_id, proficiency, years_experience } = req.body;
    if (!skill_id || !proficiency) return res.status(400).json({ error: 'skill_id and proficiency required' });
    run(`INSERT INTO user_skills (user_id, skill_id, proficiency, years_experience) VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, skill_id) DO UPDATE SET proficiency=excluded.proficiency, years_experience=excluded.years_experience`,
      [req.user.id, skill_id, proficiency, years_experience || 0]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/users/skills/:skillId
router.delete('/skills/:skillId', authMiddleware, (req, res) => {
  try {
    run('DELETE FROM user_skills WHERE user_id = ? AND skill_id = ?', [req.user.id, req.params.skillId]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/users/skill-graph — skill graph for visualization
router.get('/skill-graph', authMiddleware, (req, res) => {
  try {
    const userSkills = all('SELECT skill_id, proficiency FROM user_skills WHERE user_id = ?', [req.user.id]);
    const allSkillRelations = all('SELECT * FROM skill_relations');
    const allSkills = all('SELECT * FROM skills');
    const graph = buildSkillGraph(userSkills, allSkillRelations, allSkills);
    res.json(graph);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/users/career-paths — predict career paths
router.get('/career-paths', authMiddleware, (req, res) => {
  try {
    const userSkills = all('SELECT us.skill_id, us.proficiency, s.category FROM user_skills us JOIN skills s ON s.id=us.skill_id WHERE us.user_id = ?', [req.user.id]);
    const allJobs = all('SELECT * FROM jobs');
    const allJobSkills = all('SELECT * FROM job_skills');
    const allSkills = all('SELECT * FROM skills');
    const paths = predictCareerPaths(userSkills, allJobs, allJobSkills, allSkills);
    res.json(paths);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
