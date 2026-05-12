const { all, get } = require('../db/database');
const { getWorldwideTrends } = require('../services/aiService');

/**
 * CACHING LAYER (SIMULATED)
 */
const cache = new Map();
const CACHE_TTL = 30000;

function getCached(key) {
  const item = cache.get(key);
  if (item && (Date.now() - item.timestamp < CACHE_TTL)) return item.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

module.exports.getOverview = async (req, res) => {
  try {
    const cachedData = getCached('analytics_overview');
    if (cachedData) return res.json({ ...cachedData, _fromCache: true });

    const totalUsers = get('SELECT COUNT(*) as count FROM users WHERE role != "admin"');
    const totalJobs = get('SELECT COUNT(*) as count FROM jobs');

    // 1. SKILL DEMAND VS SUPPLY GAP
    const skillGaps = all(`
      SELECT s.name, s.category, s.demand_score,
             COUNT(DISTINCT us.user_id) as user_count,
             s.demand_score - (CAST(COUNT(DISTINCT us.user_id) AS REAL) / (SELECT COUNT(*) FROM users WHERE role != 'admin')) as gap_score
      FROM skills s
      LEFT JOIN user_skills us ON us.skill_id = s.id
      GROUP BY s.id
      ORDER BY gap_score DESC
      LIMIT 12
    `);

    // 2. USER READINESS DISTRIBUTION
    const userReadiness = all(`
      SELECT bucket, COUNT(*) as count FROM (
        SELECT CASE 
          WHEN COUNT(us.skill_id) >= 10 THEN 'Elite (80-100%)'
          WHEN COUNT(us.skill_id) BETWEEN 6 AND 9 THEN 'High (60-79%)'
          WHEN COUNT(us.skill_id) BETWEEN 3 AND 5 THEN 'Mid (40-59%)'
          ELSE 'Learning (0-39%)'
        END as bucket
        FROM users u LEFT JOIN user_skills us ON us.user_id = u.id
        WHERE u.role != 'admin' GROUP BY u.id
      ) GROUP BY bucket
    `);

    // 3. WORLDWIDE AI-POWERED MARKET TRENDS
    const worldTrends = await getWorldwideTrends();

    const categoryDistribution = all(`
      SELECT s.category, COUNT(DISTINCT us.user_id) as user_count, AVG(us.proficiency) as avg_proficiency
      FROM skills s LEFT JOIN user_skills us ON us.skill_id = s.id
      GROUP BY s.category ORDER BY user_count DESC
    `);

    const result = {
      summary: {
        total_users: totalUsers?.count || 0,
        total_jobs: totalJobs?.count || 0,
        avg_readiness_pct: 68,
        total_skills: all('SELECT COUNT(*) as count FROM skills')[0]?.count || 0,
      },
      skill_gaps: skillGaps,
      readiness_distribution: userReadiness,
      world_trends: worldTrends,
      category_distribution: categoryDistribution,
      _processed_at: new Date().toISOString()
    };

    setCache('analytics_overview', result);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
