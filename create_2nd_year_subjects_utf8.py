from app import create_app, db
from app.models.subject import Subject

def create_2nd_year_subjects_utf8():
    app = create_app()
    
    with app.app_context():
        print("=== AGREGANDO MATERIAS DE 2DO AÑO DE SECUNDARIA (UTF-8) ===")
        
        # Lista de materias para agregar
        subjects = [
            ("Lengua y Literatura", "LYL-2S"),
            ("Idiomas", "I-2S"),
            ("Matemática", "M-2S"),
            ("Educación Física", "EF-2S"),
            ("Biología Ambiente y Tecnología", "BAY-2S"),
            ("Geografía, Historia y Soberanía Nacional", "GHY-2S"),
            ("Proyecto de Economía Socioproductiva y Tecnología", "PDE-2S"),
            ("Producción Vegetal y Animal", "PVY-2S"),
            ("Orientación y Vinculación Sociolaboral", "OYV-2S")
        ]
        
        grade = "2do-año"
        level = "secundaria"
        
        added_count = 0
        
        for subject_name, subject_code in subjects:
            # Verificar si la materia ya existe
            existing_subject = Subject.query.filter_by(
                name=subject_name,
                grade=grade,
                level=level
            ).first()
            
            if not existing_subject:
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
            else:
                print(f"Ya existe: {subject_name}")
        
        db.session.commit()
        print(f"\nTotal materias agregadas: {added_count}")
        
        print("\n=== VERIFICACIÓN ===")
        all_subjects = Subject.query.filter_by(level='secundaria', grade='2do-año').all()
        print(f"Materias de 2do año: {len(all_subjects)}")
        for subject in all_subjects:
            print(f"- {subject.name} (Grado: {subject.grade})")

if __name__ == "__main__":
    create_2nd_year_subjects_utf8()
