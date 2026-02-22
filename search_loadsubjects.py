
with open('admin.js', 'r', encoding='utf-8') as file:
    content = file.read()

# Buscar la función loadSubjectsForGrade
start = content.find('loadSubjectsForGrade')
if start != -1:
    end = content.find('}', start) + 1
    print(content[start - 20:end])
else:
    print('Función loadSubjectsForGrade no encontrada')
