const fs = require('fs');
const path = require('path');

const filePath = 'd:\\MY DATA\\Projects\\Working\\Darshnam_AI\\scratch\\extracted_edits.json';
if (!fs.existsSync(filePath)) {
    console.error("File does not exist!");
    process.exit(1);
}

const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

// Print step 253 edits
const step253 = data.find(d => d.step === 253);
if (step253) {
    console.log("=== STEP 253 EDITS ===");
    const chunks = JSON.parse(step253.replacementChunks);
    chunks.forEach((c, idx) => {
        console.log(`--- Chunk ${idx} ---`);
        console.log(`StartLine: ${c.StartLine}, EndLine: ${c.EndLine}`);
        console.log(`TargetContent:\n${c.TargetContent}`);
        console.log(`ReplacementContent:\n${c.ReplacementContent}`);
        console.log('---------------------\n');
    });
}

// Print step 249 edits
const step249 = data.find(d => d.step === 249);
if (step249) {
    console.log("=== STEP 249 EDITS ===");
    const chunks = JSON.parse(step249.replacementChunks);
    chunks.forEach((c, idx) => {
        console.log(`--- Chunk ${idx} ---`);
        console.log(`StartLine: ${c.StartLine}, EndLine: ${c.EndLine}`);
        console.log(`TargetContent:\n${c.TargetContent}`);
        console.log(`ReplacementContent:\n${c.ReplacementContent}`);
        console.log('---------------------\n');
    });
}

// Print step 228 edits
const step228 = data.find(d => d.step === 228);
if (step228) {
    console.log("=== STEP 228 EDITS ===");
    const chunks = JSON.parse(step228.replacementChunks);
    chunks.forEach((c, idx) => {
        console.log(`--- Chunk ${idx} ---`);
        console.log(`StartLine: ${c.StartLine}, EndLine: ${c.EndLine}`);
        console.log(`TargetContent:\n${c.TargetContent}`);
        console.log(`ReplacementContent:\n${c.ReplacementContent}`);
        console.log('---------------------\n');
    });
}
