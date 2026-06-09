const fs = require('fs');

const logPath = 'C:\\Users\\ManiKiranChegondi\\.gemini\\antigravity-ide\\brain\\19a56c68-da2e-4993-a67b-3d2f3e557a4f\\.system_generated\\logs\\transcript.jsonl';
const fileContent = fs.readFileSync(logPath, 'utf8');
const lines = fileContent.trim().split('\n');

for (const line of lines) {
    if (line.includes('"step_index":228')) {
        const obj = JSON.parse(line);
        const call = obj.tool_calls[0];
        let chunks = call.args.ReplacementChunks || call.args.replacementChunks;
        if (typeof chunks === 'string') {
            chunks = Function(`return ${chunks}`)();
        }
        chunks.forEach((c, idx) => {
            console.log(`--- Chunk ${idx} ---`);
            console.log("TARGET:\n" + c.TargetContent);
            console.log("REPLACEMENT:\n" + c.ReplacementContent);
        });
    }
}
