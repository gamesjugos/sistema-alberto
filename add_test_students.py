from app import create_app, db
from app.models.student import Student
from datetime import date

app = create_app()
with app.app_context():
    # Estudiantes de prueba para 1er año de secundaria, sección A
    students = [
        Student(
            cedula='12345678',
            first_name='Juan',
            last_name='Pérez',
            birth_date=date(2005, 1, 15),
            gender='Masculino',
            address='Calle 123, Caracas',
            phone='0412-1234567',
            email='juan.perez@example.com',
            nivel='secundaria',
            grade='1er-año',
            section='A'
        ),
        Student(
            cedula='87654321',
            first_name='María',
            last_name='García',
            birth_date=date(2005, 3, 20),
            gender='Femenino',
            address='Avenida 45, Caracas',
            phone='0414-7654321',
            email='maria.garcia@example.com',
            nivel='secundaria',
            grade='1er-año',
            section='A'
        ),
        Student(
            cedula='11223344',
            first_name='Carlos',
            last_name='Rodríguez',
            birth_date=date(2005, 5, 10),
            gender='Masculino',
            address='Calle 78, Caracas',
            phone='0416-1122334',
            email='carlos.rodriguez@example.com',
            nivel='secundaria',
            grade='1er-año',
            section='A'
        )
    ]

    # Agregar estudiantes a la base de datos
    for student in students:
        db.session.add(student)

    # Guardar cambios
    db.session.commit()
    print("Estudiantes de prueba agregados correctamente")
