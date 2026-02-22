from app import create_app, db
from app.models.student import Student

app = create_app()
with app.app_context():
    students = Student.query.all()
    print("Estudiantes en la base de datos:")
    for student in students:
        print(f"ID: {student.id}")
        print(f"Cédula: {student.cedula}")
        print(f"Nombre completo: {student.first_name} {student.last_name}")
        print(f"Nivel: {student.nivel}")
        print(f"Grado: {student.grade}")
        print(f"Sección: {student.section}")
        print("-" * 50)
