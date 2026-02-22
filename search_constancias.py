
with open('admin.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Search for constancias section
start = content.find('constancias')
if start == -1:
    start = content.find('Constancia')

if start != -1:
    # Get 200 characters before and after
    print(content[max(0, start - 200):start + 300])
else:
    print("Constancias section not found")
