
with open('admin.js', 'r', encoding='utf-8') as file:
    content = file.read()

# Buscar la función loadSubjectsForGrade
start = content.find('async loadSubjectsForGrade')
if start != -1:
    end = start
    brace_count = 0
    while end < len(content):
        if content[end] == '{':
            brace_count += 1
        elif content[end] == '}':
            brace_count -= 1
        end += 1
        if brace_count == 0:
            break
    print(content[start:end])
else:
    print('Función loadSubjectsForGrade no encontrada')
