const express = require('express');
const router = express.Router();
const problemService = require('../problemSolverService');

// 1. GET /problems/categories - Get all categories with counts
router.get('/problems/categories', (req, res) => {
    try {
        const categories = problemService.getCategories();
        res.json({ ok: true, categories });
    } catch (err) {
        console.error('[ROUTE ERROR] GET /problems/categories:', err);
        res.status(500).json({ ok: false, error: 'Failed to retrieve categories' });
    }
});

// 2. GET /problems/category/:id - Get problems by category ID
router.get('/problems/category/:id', (req, res) => {
    try {
        const categoryId = req.params.id;
        const problems = problemService.getProblemsByCategory(categoryId);
        res.json({ ok: true, problems });
    } catch (err) {
        console.error(`[ROUTE ERROR] GET /problems/category/${req.params.id}:`, err);
        res.status(500).json({ ok: false, error: 'Failed to retrieve problems for this category' });
    }
});

// 3. GET /problems/sector/:sector - Get problems applicable to a sector
router.get('/problems/sector/:sector', (req, res) => {
    try {
        const sector = req.params.sector;
        const problems = problemService.getProblemsForSector(sector);
        res.json({ ok: true, problems });
    } catch (err) {
        console.error(`[ROUTE ERROR] GET /problems/sector/${req.params.sector}:`, err);
        res.status(500).json({ ok: false, error: 'Failed to retrieve problems for this sector' });
    }
});

// 4. POST /problems/solve - Match user query and return solved problems
router.post('/problems/solve', (req, res) => {
    try {
        const { query, sector } = req.body;
        console.log('[DEBUG] solveProblem called with query:', query, 'sector:', sector);
        if (!query) {
            return res.status(400).json({ ok: false, error: 'Query string is required' });
        }
        const matches = problemService.solveProblem(query, sector);
        res.json({ ok: true, matches });
    } catch (err) {
        console.error('[ROUTE ERROR] POST /problems/solve:', err);
        res.status(500).json({ ok: false, error: 'Failed to solve query' });
    }
});

// 5. GET /problems/:id - Get specific problem by ID
router.get('/problems/:id', (req, res) => {
    try {
        const problemId = req.params.id;
        const problem = problemService.getProblemById(problemId);
        if (!problem) {
            return res.status(404).json({ ok: false, error: 'Problem not found' });
        }
        res.json({ ok: true, problem });
    } catch (err) {
        console.error(`[ROUTE ERROR] GET /problems/${req.params.id}:`, err);
        res.status(500).json({ ok: false, error: 'Failed to retrieve problem details' });
    }
});

module.exports = router;
