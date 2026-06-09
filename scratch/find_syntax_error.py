import os
import re

pattern = re.compile(r'\);\s*}\s*\);\s*}', re.MULTILINE)

for root, dirs, files in os.walk('src'):
    for file in files:
        if file.endswith('.jsx'):
            path = os.path.join(root, file)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
                if pattern.search(content):
                    print(f"FOUND in {path}")
