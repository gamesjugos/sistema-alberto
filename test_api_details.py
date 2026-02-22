import requests
import json

try:
    # Pruebo la API de materias con filtro de 1er año
    print("=== Prueba 1: Filtro de 1er año ===")
    response = requests.get('http://localhost:5000/api/admin/subjects?grade=1er')
    print(f"Status code: {response.status_code}")
    print(f"Headers: {response.headers}")
    print(f"Content type: {response.headers.get('content-type')}")
    data = response.json()
    print(f"Cantidad de materias: {len(data)}")
    for subject in data:
        print(f"  - {subject['name']} (Grado: {subject['grade']})")

    print("\n=== Prueba 2: Filtro de 5to año ===")
    response = requests.get('http://localhost:5000/api/admin/subjects?grade=5to')
    print(f"Status code: {response.status_code}")
    data = response.json()
    print(f"Cantidad de materias: {len(data)}")
    for subject in data:
        print(f"  - {subject['name']} (Grado: {subject['grade']})")
        
except Exception as e:
    print(f"\nError: {e}")
    import traceback
    print(traceback.format_exc())
