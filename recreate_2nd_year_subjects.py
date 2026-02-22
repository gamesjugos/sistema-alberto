from app import create_app, db
from app.models.subject import Subject

def recreate_2nd_year_subjects():
    app = create_app()
    
    with app.app_context():
        print("=== RECREANDO MATERIAS DE 2DO AÑO DE SECUNDARIA ===")
        
        # Eliminar todas las materias de 2do año de secundaria
        subjects_to_delete = Subject.query.filter_by(level='secundaria').filter(Subject.grade.contains('2')).all()
        
        if subjects_to_delete:
            print(f"Eliminando {len(subjects_to_delete)} materias existentes de 2do año...")
            for subject in subjects_to_delete:
                print(f"- {subject.name} (Grado: {subject.grade})")
                db.session.delete(subject)
            db.session.commit()
        else:
            print("No hay materias de 2do año para eliminar")
        
        # Lista de materias para agregar
        subjects = [
            "Lengua y Literatura",
            "Idiomas",
            "Matemática",
            "Educación Física",
            "Biología Ambiente y Tecnología",
            "Geografía, Historia y Soberanía Nacional",
            "Proyecto de Economía Socioproductiva y Tecnología",
            "Producción Vegetal y Animal",
            "Orientación y Vinculación Sociolaboral"
        ]
        
        grade = "2do-año"
        level = "secundaria"
        
        added_count = 0
        
        for subject_name in subjects:
            # Verificar si la materia ya existe
            existing_subject = Subject.query.filter_by(
                name=subject_name,
                grade=grade,
                level=level
            ).first()
            
            if not existing_subject:
                subject_code = "".join([word[0].upper() for word in subject_name.split()])[:3] + "-2S"
                subject = Subject(
                    code=subject_code,
                    name=subject_name,
                    grade=grade,
                    level=level,
                    weekly_hours=5,
                    is_active=True,
                    description=f"Materia de {subject_name} para 2do año de secundaria"
                )
                db.session.add(subject)
                added_count += 1
                print(f"Agregada: {subject_name}")
        
        db.session.commit()
        print(f"\nTotal materias agregadas: {added_count}")
        
        print("\n=== VERIFICACIÓN ===")
        # Verificar materias de 2do año
        all_subjects = Subject.query.filter_by(level='secundaria', grade='2do-año').all()
        print(f"Materias de 2do año: {len(all_subjects)}")
        for subject in all_subjects:
            print(f"- {subject.name} (Grado: {subject.grade})")

if __name__ == "__main__":
    recreate_2nd_year_subjects()
