from app import create_app, db
from app.models.subject import Subject

# Crear la aplicación Flask y el contexto
app = create_app()
app.app_context().push()

# Asignaturas para 1er Año Media Técnica
subjects_1ero = [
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

# Asignaturas para 2do Año Media Técnica (mismas asignaturas que 1er año)
subjects_2do = [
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

def add_subjects():
    """Agrega las asignaturas para 1er y 2do año Media Técnica."""
    print("Agregando asignaturas para Media Técnica...")
    
    # Agregar asignaturas para 1er Año
    for i, name in enumerate(subjects_1ero, 1):
        code = f"MT1-{str(i).zfill(2)}"
        existing = Subject.query.filter_by(grade='1er', name=name).first()
        if not existing:
            subject = Subject(
                code=code,
                name=name,
                grade='1er',
                weekly_hours=5,
                description=f"Asignatura de {name} para 1er Año Media Técnica",
                is_active=True
            )
            db.session.add(subject)
            print(f"Agregada: {name} (1er Año)")
        else:
            print(f"Ya existe: {name} (1er Año)")
    
    # Agregar asignaturas para 2do Año
    for i, name in enumerate(subjects_2do, 1):
        code = f"MT2-{str(i).zfill(2)}"
        existing = Subject.query.filter_by(grade='2do', name=name).first()
        if not existing:
            subject = Subject(
                code=code,
                name=name,
                grade='2do',
                weekly_hours=5,
                description=f"Asignatura de {name} para 2do Año Media Técnica",
                is_active=True
            )
            db.session.add(subject)
            print(f"Agregada: {name} (2do Año)")
        else:
            print(f"Ya existe: {name} (2do Año)")
    
    db.session.commit()
    print("\nAsignaturas agregadas exitosamente!")
    
    # Verificar el total de asignaturas
    total_subjects = Subject.query.count()
    print(f"\nTotal de asignaturas en la base de datos: {total_subjects}")
    
    # Mostrar las nuevas asignaturas
    print("\nAsignaturas de 1er Año Media Técnica:")
    for subj in Subject.query.filter_by(grade='1er').all():
        print(f"- {subj.name} ({subj.code})")
    
    print("\nAsignaturas de 2do Año Media Técnica:")
    for subj in Subject.query.filter_by(grade='2do').all():
        print(f"- {subj.name} ({subj.code})")

if __name__ == "__main__":
    add_subjects()