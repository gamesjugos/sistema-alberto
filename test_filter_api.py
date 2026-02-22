import requests
import json

def test_filter_api():
    base_url = 'http://localhost:5000/api/admin/subjects'
    
    print("=== PRUEBA DE API DE FILTRADO DE MATERIAS ===")
    print()
    
    grades = ['1er', '2do', '3er', '4to', '5to']
    
    for grade in grades:
        print(f"=== Filtrando por grado '{grade}' ===")
        
        try:
            url = f"{base_url}?grade={grade}"
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                print(f"Exito: {len(data)} materias encontradas")
                
                # Verificar que todas las materias tienen el grado correcto
                invalid_subjects = []
                for subject in data:
                    subject_grade = subject.get('grade', '').lower()
                    if grade not in subject_grade:
                        invalid_subjects.append(subject)
                
                if invalid_subjects:
                    print(f"Error: {len(invalid_subjects)} materias con grados incorrectos")
                    for subject in invalid_subjects:
                        print(f"    - {subject.get('name')} ({subject.get('grade')})")
                        
                # Imprimir el grado de cada materia
                print(f"Distribucion de grados en los resultados:")
                grade_count = {}
                for subject in data:
                    g = subject.get('grade', 'desconocido')
                    grade_count[g] = grade_count.get(g, 0) + 1
                
                for g, count in grade_count.items():
                    print(f"    {g}: {count} materias")
                    
            else:
                print(f"Error: {response.status_code} - {response.text}")
                
        except Exception as e:
            print(f"Error: {e}")
            
        print()

if __name__ == "__main__":
    test_filter_api()