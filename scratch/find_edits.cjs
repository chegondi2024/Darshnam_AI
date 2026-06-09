const fs = require('fs');
const path = require('path');

const logPath = 'C:\\Users\\ManiKiranChegondi\\.gemini\\antigravity-ide\\brain\\19a56c68-da2e-4993-a67b-3d2f3e557a4f\\.system_generated\\logs\\transcript.jsonl';
const fileContent = fs.readFileSync(logPath, 'utf8');
const lines = fileContent.trim().split('\n');

for (let i = lines.length - 1; i >= 0; i--) {
    try {
        const obj = JSON.parse(lines[i]);
        // Search for tool_calls inside this step
        if (obj.tool_calls) {
            for (const call of obj.tool_calls) {
                if (call.name === 'multi_replace_file_content' || call.name === 'replace_file_content') {
                    const args = call.args;
                    if (args && args.TargetFile && args.TargetFile.includes('AskMapController')) {
                        console.log(`--- STEP ${obj.step_index} (${call.name}) ---`);
                        console.log(JSON.stringify(args, null, 2));
                        console.log('\n');
                    }
                }
            }
        }
    } catch (e) {
        // ignore
    }
}
