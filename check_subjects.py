from app import create_app, db
from app.models.subject import Subject

app = create_app()
with app.app_context():
    subjects = Subject.query.all()
    print("Todas las materias:")
    for subject in subjects:
        print(f"Nombre: {subject.name}, Grado: {subject.grade}, Nivel: {subject.level}")
