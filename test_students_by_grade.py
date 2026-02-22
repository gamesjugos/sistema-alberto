import requests

# URL del endpoint
url = 'http://localhost:5000/api/admin/students-by-grade'

# Parámetros de prueba
params = {
    'nivel': 'secundaria',
    'grade': '1er-año',
    'section': 'A'
}

# Realizar la petición
try:
    response = requests.get(url, params=params)
    response.raise_for_status()
    
    # Imprimir la respuesta
    print('Estado de la respuesta:', response.status_code)
    print('Contenido de la respuesta:')
    print(response.text)
    
except requests.exceptions.RequestException as e:
    print(f'Error en la petición: {e}')
