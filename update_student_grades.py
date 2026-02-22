from app import create_app, db
from app.models.student import Student

app = create_app()
with app.app_context():
    # Actualizar grados de estudiantes de 1er año
    students = Student.query.filter_by(grade='1er', nivel='secundaria').all()
    for student in students:
        student.grade = '1er-año'
        print(f"Actualizado estudiante {student.first_name} {student.last_name}: grado {student.grade}")
    
    # Guardar cambios
    db.session.commit()
    print("Cambios guardados")
