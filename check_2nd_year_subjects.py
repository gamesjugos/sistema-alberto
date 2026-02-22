from app import create_app, db
from app.models.subject import Subject

def check_and_fix_2nd_year_subjects():
    app = create_app()
    
    with app.app_context():
        print("=== VERIFICANDO MATERIAS DE 2DO AÑO ===")
        
        # Verificar todas las materias de secundaria
        all_secondary_subjects = Subject.query.filter_by(level='secundaria').all()
        print(f"Total de materias de secundaria: {len(all_secondary_subjects)}")
        
        print("\n=== Materias de 1er año ===")
        first_year = Subject.query.filter_by(level='secundaria', grade='1er-año').all()
        for subject in first_year:
            print(f"- {subject.name}")
            
        print("\n=== Materias de 2do año (todas) ===")
        second_year = Subject.query.filter_by(level='secundaria').filter(Subject.grade.contains('2do')).all()
        print(f"Total: {len(second_year)}")
        for subject in second_year:
            print(f"- {subject.name} (Grado: '{subject.grade}')")
        
        # Corregir el formato del grado
        fixed_count = 0
        for subject in second_year:
            if subject.grade != '2do-año':
                print(f"\nCorrigiendo '{subject.name}': '{subject.grade}' -> '2do-año'")
                subject.grade = '2do-año'
                fixed_count += 1
        
        db.session.commit()
        print(f"\nTotal materias corregidas: {fixed_count}")
        
        print("\n=== Verificando después de corrección ===")
        second_year_correct = Subject.query.filter_by(level='secundaria', grade='2do-año').all()
        print(f"Total: {len(second_year_correct)}")
        for subject in second_year_correct:
            print(f"- {subject.name}")

if __name__ == "__main__":
    check_and_fix_2nd_year_subjects()
