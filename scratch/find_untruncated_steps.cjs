const fs = require('fs');

const logPath = 'C:\\Users\\ManiKiranChegondi\\.gemini\\antigravity-ide\\brain\\19a56c68-da2e-4993-a67b-3d2f3e557a4f\\.system_generated\\logs\\transcript.jsonl';
if (!fs.existsSync(logPath)) {
    console.error("Log file doesn't exist");
    process.exit(1);
}
const fileContent = fs.readFileSync(logPath, 'utf8');
const lines = fileContent.trim().split('\n');

for (const line of lines) {
    if (!line) continue;
    try {
        const obj = JSON.parse(line);
        if (obj.tool_calls) {
            for (const call of obj.tool_calls) {
                if (call.name === 'multi_replace_file_content' || call.name === 'replace_file_content') {
                    const args = call.args;
                    if (args && args.TargetFile && args.TargetFile.includes('AskMapController')) {
                        const hasTruncation = JSON.stringify(args).includes('truncated');
                        console.log(`Step ${obj.step_index}: description="${args.Description || args.description}", truncated=${hasTruncation}`);
                    }
                }
            }
        }
    } catch (e) {}
}
