const fs = require('fs');
const logPath = 'C:\\Users\\ManiKiranChegondi\\.gemini\\antigravity-ide\\brain\\19a56c68-da2e-4993-a67b-3d2f3e557a4f\\.system_generated\\logs\\transcript.jsonl';
const fileContent = fs.readFileSync(logPath, 'utf8');
const lines = fileContent.trim().split('\n');

const results = [];
for (let i = lines.length - 1; i >= 0; i--) {
    try {
        const obj = JSON.parse(lines[i]);
        if (obj.tool_calls) {
            for (const call of obj.tool_calls) {
                if (call.name === 'multi_replace_file_content' || call.name === 'replace_file_content') {
                    const args = call.args;
                    if (args && args.TargetFile && args.TargetFile.includes('AskMapController')) {
                        results.push({
                            step: obj.step_index,
                            description: args.Description,
                            replacementChunks: args.ReplacementChunks
                        });
                    }
                }
            }
        }
    } catch (e) {}
}

fs.writeFileSync('d:\\MY DATA\\Projects\\Working\\Darshnam_AI\\scratch\\extracted_edits.json', JSON.stringify(results, null, 2));
console.log(`Saved ${results.length} edits to scratch/extracted_edits.json`);
