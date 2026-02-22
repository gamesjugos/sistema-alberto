import requests

# URL del endpoint
url = 'http://127.0.0.1:5000/api/admin/subjects'

# Parámetros de prueba
params = {
    'nivel': 'secundaria',
    'grado': '1er-año'
}

try:
    # Realizar la petición
    response = requests.get(url, params=params)
    
    # Verificar el estado de la respuesta
    if response.status_code == 200:
        data = response.json()
        
        print('Materias encontradas:')
        for subject in data['subjects']:
            print(f"- {subject['nombre']}")
        
        print(f"\nTotal de materias: {len(data['subjects'])}")
    else:
        print(f"Error: {response.status_code} - {response.text}")

except requests.exceptions.RequestException as e:
    print(f"Error de conexión: {e}")
