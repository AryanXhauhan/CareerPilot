const express = require('express');
const { all, get } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// 0. GET FEATURED JOBS (For Dashboard)
router.get('/', authMiddleware, (req, res) => {
  try {
    const jobs = all('SELECT * FROM jobs LIMIT 10');
    res.json(jobs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 1. GET ALL JOBS WITH ADVANCED FILTERS
router.get('/search', authMiddleware, (req, res) => {
  try {
    const { role, companyType, expLevel, salary, location } = req.query;
    
    let query = `SELECT * FROM jobs WHERE 1=1`;
    let params = [];

    if (role) {
      query += ` AND (title LIKE ? OR company LIKE ?)`;
      params.push(`%${role}%`, `%${role}%`);
    }
    if (companyType) {
      query += ` AND company_type = ?`;
      params.push(companyType);
    }
    if (expLevel) {
      query += ` AND experience_level = ?`;
      params.push(expLevel);
    }
    if (location) {
      query += ` AND location LIKE ?`;
      params.push(`%${location}%`);
    }

    const jobs = all(query, params);
    
    // Calculate counts for filters (Stats)
    const stats = {
      types: all(`SELECT company_type as name, COUNT(*) as count FROM jobs GROUP BY company_type`),
      experience: all(`SELECT experience_level as name, COUNT(*) as count FROM jobs GROUP BY experience_level`),
      locations: all(`SELECT location as name, COUNT(*) as count FROM jobs GROUP BY location LIMIT 5`)
    };

    res.json({ jobs, stats });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 2. GET JOB BY ID
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const job = get('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
