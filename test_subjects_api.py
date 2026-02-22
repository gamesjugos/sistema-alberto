import requests
import json

def test_subjects_api():
    base_url = 'http://localhost:5000/api/admin/subjects'
    
    print("=== PRUEBA DE API DE MATERIAS ===")
    print()
    
    # Prueba 1: Obtener todas las materias
    print("1. Obteniendo todas las materias...")
    try:
        response = requests.get(base_url)
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   Cantidad de materias: {len(data)}")
            print(f"   Datos: {json.dumps(data, indent=2, ensure_ascii=False)}")
            
            # Contar materias por grado
            grade_count = {}
            for subject in data:
                grade = subject.get('grade', 'desconocido')
                grade_count[grade] = grade_count.get(grade, 0) + 1
            
            print()
            print("2. Materias por grado:")
            for grade, count in grade_count.items():
                print(f"   {grade}: {count} materia(s)")
            
            print()
            
        else:
            print(f"   Error: {response.text}")
    except Exception as e:
        print(f"   Error: {e}")
    
    print()
    print("=== PRUEBA DE FILTRADO POR GRADO ===")
    print()
    
    # Prueba 2: Filtrar por grados
    grades_to_test = ['1er', '2do', '3er', '4to', '5to']
    
    for grade in grades_to_test:
        print(f"3. Filtrando por grado '{grade}':")
        try:
            url = f"{base_url}?grade={grade}"
            response = requests.get(url)
            print(f"   URL: {url}")
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"   Cantidad de materias: {len(data)}")
                print(f"   Datos: {json.dumps(data, indent=2, ensure_ascii=False)}")
                
                # Verificar que todas las materias tienen el grado correcto
                invalid_subjects = []
                for subject in data:
                    subject_grade = subject.get('grade', '').lower()
                    if grade not in subject_grade:
                        invalid_subjects.append(subject)
                
                if invalid_subjects:
                    print(f"   Error: Se encontraron {len(invalid_subjects)} materias con grados incorrectos:")
                    for subject in invalid_subjects:
                        print(f"      - {subject.get('name')} ({subject.get('grade')})")
                
            else:
                print(f"   Error: {response.text}")
                
        except Exception as e:
            print(f"   Error: {e}")
            
        print()

if __name__ == "__main__":
    test_subjects_api()
