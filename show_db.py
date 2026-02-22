from app import create_app, db
from app.models.user import User
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.subject import Subject
from app.models.grade import Grade
from app.models.attendance import Attendance

def show_db():
    app = create_app()

    with app.app_context():
        print("=== BASE DE DATOS - INSTITUCIÓN EDUCATIVA ===")
        print()

        # Usuarios
        users = User.query.all()
        print(f"Usuarios totales: {len(users)}")
        for user in users:
            print(f"  - {user.username}: {user.first_name} {user.last_name} ({user.user_type})")
        print()

        # Estudiantes
        students = Student.query.all()
        print(f"Estudiantes totales: {len(students)}")
        for student in students:
            print(f"  - {student.first_name} {student.last_name}: {student.nivel} {student.grade}")
        print()

        # Docentes
        teachers = Teacher.query.all()
        print(f"Docentes totales: {len(teachers)}")
        for teacher in teachers:
            user = teacher.user
            print(f"  - {user.first_name} {user.last_name}: {teacher.specialization}")
        print()

        # Materias
        subjects = Subject.query.all()
        print(f"Materias totales: {len(subjects)}")
        primaria = [s for s in subjects if s.grade in ['1ro', '2do', '3ro', '4to', '5to', '6to']]
        secundaria = [s for s in subjects if s.grade in ['1er-año', '2do-año', '3er-año', '4to-año', '5to-año', '6to-año']]
        print(f"  - Primaria: {len(primaria)}")
        print(f"  - Secundaria: {len(secundaria)}")
        for subject in subjects:
            teacher_name = subject.teacher.user.first_name + " " + subject.teacher.user.last_name if subject.teacher else "Sin asignar"
            print(f"  - {subject.code}: {subject.name} ({subject.grade}) - {teacher_name}")
        print()

        # Calificaciones
        grades = Grade.query.all()
        print(f"Calificaciones totales: {len(grades)}")
        print()

        # Asistencias
        attendances = Attendance.query.all()
        print(f"Registros de asistencia totales: {len(attendances)}")
        print()

if __name__ == '__main__':
    show_db()