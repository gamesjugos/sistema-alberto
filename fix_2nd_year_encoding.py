from app import create_app, db
from app.models.subject import Subject

def fix_2nd_year_encoding():
    app = create_app()
    
    with app.app_context():
        print("=== CORREGIENDO CODIFICACIÓN DE MATERIAS DE 2DO AÑO ===")
        
        subjects = Subject.query.filter_by(level='secundaria').filter(Subject.grade.contains('2do')).all()
        
        for subject in subjects:
            print(f"Procesando: {subject.name}")
            
            # Corregir el grado
            if subject.grade != '2do-año':
                # Intentar decodificar de latin-1 a utf-8
                try:
                    new_grade = subject.grade.encode('latin-1').decode('utf-8')
                    print(f"  Grado original: '{subject.grade}'")
                    print(f"  Grado corregido: '{new_grade}'")
                    subject.grade = '2do-año'
                except:
                    print(f"  No se pudo decodificar el grado: '{subject.grade}'")
                    subject.grade = '2do-año'
            
            # Corregir la descripción
            if subject.description:
                try:
                    new_description = subject.description.encode('latin-1').decode('utf-8')
                    subject.description = new_description.replace('1ro', '2do')
                except:
                    subject.description = subject.description.replace('1ro', '2do')
        
        db.session.commit()
        print("\n=== OPERACIÓN COMPLETADA ===")
        
        # Verificar
        fixed_subjects = Subject.query.filter_by(level='secundaria', grade='2do-año').all()
        print(f"\nMaterias de 2do año de secundaria (corregidas): {len(fixed_subjects)}")
        for subject in fixed_subjects:
            print(f"- {subject.name}")

if __name__ == "__main__":
    fix_2nd_year_encoding()
