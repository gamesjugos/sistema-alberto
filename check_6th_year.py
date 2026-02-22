from app import create_app, db
from app.models.subject import Subject
from app.models.student import Student

app = create_app()
with app.app_context():
    subjects = Subject.query.filter_by(grade='6to-año', level='secundaria').all()
    print("Materias de 6to año de secundaria:", len(subjects))
    for subject in subjects:
        print(subject.name)

    students = Student.query.filter_by(grade='6to-año', nivel='secundaria').all()
    print("\nEstudiantes de 6to año de secundaria:", len(students))
    for student in students:
        print(student.nombre_completo)
