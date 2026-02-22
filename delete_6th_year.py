from app import create_app, db
from app.models.subject import Subject
from app.models.student import Student

app = create_app()
with app.app_context():
    # Eliminar materias de 6to año de secundaria
    subjects = Subject.query.filter_by(grade='6to-año', level='secundaria').all()
    for subject in subjects:
        db.session.delete(subject)
        print(f"Eliminada materia: {subject.name}")
    
    # Eliminar estudiantes de 6to año de secundaria
    students = Student.query.filter_by(grade='6to-año', nivel='secundaria').all()
    for student in students:
        db.session.delete(student)
        print(f"Eliminado estudiante: {student.nombre_completo}")
    
    # Guardar cambios
    db.session.commit()
    print("Cambios guardados en la base de datos")
