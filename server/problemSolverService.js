const fs = require('fs');
const path = require('path');

const PROBLEMS_PATH = path.join(__dirname, 'data', 'pilgrimProblems.json');

const loadProblems = () => {
    try {
        const data = fs.readFileSync(PROBLEMS_PATH, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        console.error('[PROBLEM SERVICE] Failed to load problems database:', e);
        return { version: "1.0", categories: [] };
    }
};

const getCategories = () => {
    const db = loadProblems();
    return db.categories.map(c => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        problemCount: c.problems ? c.problems.length : 0
    }));
};

const getProblemsByCategory = (categoryId) => {
    const db = loadProblems();
    const category = db.categories.find(c => c.id === categoryId);
    return category ? category.problems : [];
};

const getProblemById = (problemId) => {
    const db = loadProblems();
    for (const cat of db.categories) {
        const prob = cat.problems.find(p => p.id === problemId);
        if (prob) return prob;
    }
    return null;
};

const getProblemsForSector = (sector) => {
    const db = loadProblems();
    const results = [];
    const secLower = (sector || '').toLowerCase();
    
    for (const cat of db.categories) {
        for (const prob of cat.problems) {
            const isApplicable = prob.applicableSectors.includes('all') || 
                                prob.applicableSectors.some(s => s.toLowerCase() === secLower);
            if (isApplicable) {
                // Return problem copy with localized tip if available
                const localizedProb = { ...prob };
                if (prob.sectorSpecific && prob.sectorSpecific[secLower]) {
                    localizedProb.localTip = prob.sectorSpecific[secLower].tip;
                }
                results.push(localizedProb);
            }
        }
    }
    return results;
};

const solveProblem = (query, sector) => {
    const db = loadProblems();
    const secLower = (sector || 'tirupati').toLowerCase();
    const queryLower = (query || '').toLowerCase().trim();
    
    if (!queryLower) {
        return [];
    }

    // List of stop words to filter out
    const stopWords = new Set([
        'the', 'a', 'an', 'is', 'are', 'was', 'were', 'am', 'be', 'been', 'being',
        'to', 'for', 'of', 'in', 'on', 'at', 'by', 'with', 'about', 'against',
        'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your',
        'he', 'him', 'his', 'she', 'her', 'it', 'its', 'they', 'them',
        'how', 'why', 'what', 'where', 'when', 'who', 'which', 'whom',
        'do', 'does', 'did', 'doing', 'have', 'has', 'had', 'having',
        'and', 'but', 'or', 'so', 'if', 'because', 'as', 'until', 'while'
    ]);

    const words = queryLower.split(/[^a-zA-Z0-9]+/).filter(w => w.length > 1 && !stopWords.has(w));
    
    if (words.length === 0) {
        // Fallback to splitting by space directly if regex filter removes everything
        words.push(...queryLower.split(/\s+/).filter(w => w.length > 0));
    }

    const scoredProblems = [];

    for (const cat of db.categories) {
        for (const prob of cat.problems) {
            let score = 0;
            const titleLower = prob.title.toLowerCase();
            const descLower = prob.description.toLowerCase();
            const catNameLower = cat.name.toLowerCase();

            // Word matching scoring
            for (const word of words) {
                // Category match: +3 points
                if (catNameLower.includes(word)) {
                    score += 3;
                }
                // Title match: +10 points
                if (titleLower.includes(word)) {
                    score += 10;
                }
                // Description match: +5 points
                if (descLower.includes(word)) {
                    score += 5;
                }
            }

            if (score > 0) {
                // Check sector applicability
                const isDirectlyApplicable = prob.applicableSectors.includes('all') || 
                                            prob.applicableSectors.some(s => s.toLowerCase() === secLower);
                
                // Boost score slightly if it has a specific tip for our target sector
                if (prob.sectorSpecific && prob.sectorSpecific[secLower]) {
                    score += 4;
                }

                // Only include if applicable to 'all' or this specific sector
                if (isDirectlyApplicable) {
                    const localizedProb = { ...prob };
                    localizedProb.categoryName = cat.name;
                    localizedProb.categoryIcon = cat.icon;
                    if (prob.sectorSpecific && prob.sectorSpecific[secLower]) {
                        localizedProb.localTip = prob.sectorSpecific[secLower].tip;
                    }
                    scoredProblems.push({ problem: localizedProb, score });
                }
            }
        }
    }

    // Sort by score descending
    scoredProblems.sort((a, b) => b.score - a.score);
    
    // Return top 3 unique problem matches
    return scoredProblems.slice(0, 3).map(item => item.problem);
};

module.exports = {
    loadProblems,
    getCategories,
    getProblemsByCategory,
    getProblemById,
    getProblemsForSector,
    solveProblem
};
