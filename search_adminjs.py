import re

with open('admin.js', 'r', encoding='utf-8') as file:
    content = file.read()

# Search for study certificate related functions
pattern = r'generateStudyPdf|studyCertificateDocument'
matches = list(re.finditer(pattern, content))

for match in matches:
    # Get context around the match (50 characters before and after)
    start = max(0, match.start() - 50)
    end = min(len(content), match.end() + 50)
    context = content[start:end]
    print(f"Match found at position {match.start()}:")
    print(context)
    print("-" * 100)
