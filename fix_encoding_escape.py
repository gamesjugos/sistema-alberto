from app import create_app, db
from app.models.subject import Subject

def fix_encoding_escape():
    app = create_app()
    
    with app.app_context():
        print("=== CORREGIENDO CODIFICACIÓN DE MATERIAS USANDO ESCAPE ===")
        
        # Obtener todas las materias de secundaria
        subjects = Subject.query.filter_by(level='secundaria').all()
        
        fixed_count = 0
        
        for subject in subjects:
            print(f"Procesando: {subject.name}")
            
            # Obtener el grado como bytes para análisis
            grade_bytes = subject.grade.encode('utf-8')
            print(f"  Grado en bytes: {grade_bytes}")
            
            # Corregir el grado
            if b'a\xc3\xb1o' in grade_bytes:
                subject.grade = subject.grade.replace(b'a\xc3\xb1o'.decode('utf-8'), 'año')
                print(f"  Grado corregido: {subject.grade}")
                fixed_count += 1
            elif b'a\xef\xbf\xbdo' in grade_bytes:
                subject.grade = subject.grade.replace(b'a\xef\xbf\xbdo'.decode('utf-8'), 'año')
                print(f"  Grado corregido: {subject.grade}")
                fixed_count += 1
            elif 'año' not in subject.grade and 'a�' in subject.grade:
                subject.grade = subject.grade.replace('a�o', 'año')
                print(f"  Grado corregido: {subject.grade}")
                fixed_count += 1
            
            # Corregir la descripción
            if subject.description:
                desc_bytes = subject.description.encode('utf-8')
                if b'a\xc3\xb1o' in desc_bytes:
                    subject.description = subject.description.replace(b'a\xc3\xb1o'.decode('utf-8'), 'año')
                    print(f"  Descripción corregida: {subject.description}")
                    fixed_count += 1
                elif b'a\xef\xbf\xbdo' in desc_bytes:
                    subject.description = subject.description.replace(b'a\xef\xbf\xbdo'.decode('utf-8'), 'año')
                    print(f"  Descripción corregida: {subject.description}")
                    fixed_count += 1
                elif 'año' not in subject.description and 'a�' in subject.description:
                    subject.description = subject.description.replace('a�o', 'año')
                    print(f"  Descripción corregida: {subject.description}")
                    fixed_count += 1
        
        db.session.commit()
        print(f"\nTotal de correcciones: {fixed_count}")
        
        print("\n=== VERIFICACIÓN ===")
        subjects = Subject.query.filter_by(level='secundaria').all()
        print(f"Materias de secundaria: {len(subjects)}")
        for subject in subjects:
            print(f"- {subject.name} (Grado: {subject.grade})")

if __name__ == "__main__":
    fix_encoding_escape()
