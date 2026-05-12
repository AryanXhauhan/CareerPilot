const express = require('express');
const { all } = require('../db/database');

const router = express.Router();

// GET /api/skills — all skills
router.get('/', (req, res) => {
  try {
    const { category } = req.query;
    let skills = all('SELECT * FROM skills ORDER BY demand_score DESC');
    if (category) skills = skills.filter(s => s.category === category);
    res.json(skills);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/skills/categories
router.get('/categories', (req, res) => {
  try {
    const cats = all('SELECT DISTINCT category FROM skills ORDER BY category');
    res.json(cats.map(c => c.category));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
