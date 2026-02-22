
from app import create_app, db
from app.models.subject import Subject

app = create_app()
app.app_context().push()

def test_subject_filter():
    print("=== Prueba de filtrado de materias ===")
    
    print("\n1. Obtener todas las materias:")
    all_subjects = Subject.query.all()
    for subject in all_subjects:
        print(f"ID: {subject.id}, Nombre: {subject.name}, Grado: {subject.grade}, Código: {subject.code}")
    
    print(f"\nTotal de materias: {len(all_subjects)}")
    
    print("\n2. Filtrar por 1er año:")
    first_year_subjects = Subject.query.filter_by(grade='1er').all()
    for subject in first_year_subjects:
        print(f"ID: {subject.id}, Nombre: {subject.name}, Grado: {subject.grade}, Código: {subject.code}")
    
    print(f"\nTotal de materias de 1er año: {len(first_year_subjects)}")
    
    print("\n3. Filtrar por 2do año:")
    second_year_subjects = Subject.query.filter_by(grade='2do').all()
    for subject in second_year_subjects:
        print(f"ID: {subject.id}, Nombre: {subject.name}, Grado: {subject.grade}, Código: {subject.code}")
    
    print(f"\nTotal de materias de 2do año: {len(second_year_subjects)}")
    
    print("\n=== Prueba completada ===")

if __name__ == '__main__':
    test_subject_filter()
