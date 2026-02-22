import re

with open('login.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Buscar loginForm
login_form_count = content.count('loginForm')
console_count = content.count('console')

print(f'loginForm: {login_form_count}')
print(f'console: {console_count}')

# Buscar errores de sintaxis básicos
try:
    # Usar una herramienta de validación de JavaScript desde Python
    # Por ahora, solo verificar que las llaves coincidan
    braces_count = content.count('{')
    braces_close_count = content.count('}')
    
    if braces_count != braces_close_count:
        print(f'Error: {braces_count} llaves abiertas y {braces_close_count} cerradas')
    else:
        print('Las llaves coinciden')
except Exception as e:
    print(f'Error: {e}')
