from app import create_app, db
from app.models.subject import Subject

def verify_subjects():
    app = create_app()
    
    with app.app_context():
        print("Verificando materias de 1er año de secundaria:")
        print("=" * 50)
        
        # Obtener todas las materias de 1er año secundaria
        subjects = Subject.query.filter_by(grade="1ro", level="secundaria").all()
        
        if subjects:
            print(f"Total materias encontradas: {len(subjects)}\n")
            
            for subject in subjects:
                print(f"Nombre: {subject.name}")
                print(f"Código: {subject.code}")
                print(f"Grado: {subject.grade}")
                print(f"Nivel: {subject.level}")
                print(f"Horas semanales: {subject.weekly_hours}")
                print(f"Estado: {'Activa' if subject.is_active else 'Inactiva'}")
                print("-" * 30)
        else:
            print("No se encontraron materias para 1er año de secundaria")
            
        print("\n" + "=" * 50)
        print("Verificación completada")

if __name__ == "__main__":
    verify_subjects()
