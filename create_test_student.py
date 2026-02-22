from app import create_app, db
from app.models.student import Student
from datetime import date

def create_test_student():
    app = create_app()
    
    with app.app_context():
        # Check if student already exists
        existing_student = Student.query.filter_by(cedula="12345678").first()
        
        if existing_student:
            print("Estudiante de prueba ya existe")
            return
        
        # Create test student
        student = Student(
            cedula="12345678",
            first_name="Juan",
            last_name="Pérez",
            birth_date=date(2010, 1, 15),
            gender="masculino",
            address="Calle Principal, Maturín",
            phone="04123456789",
            email="juan.perez@example.com",
            nivel="secundaria",
            grade="1ro",
            section="A",
            enrollment_date=date(2024, 9, 1),
            is_active=True,
            representante="María Pérez",
            telefono_representante="04129876543",
            tiene_cedula=True,
            codigo_estudiante="EST20241234",
            tiene_discapacidad=False,
            tipo_discapacidad=None,
            tiene_enfermedad=False,
            tipo_enfermedad=None
        )
        
        db.session.add(student)
        db.session.commit()
        
        print("Estudiante de prueba creado exitosamente")
        print(f"ID: {student.id}")
        print(f"Nombre: {student.first_name} {student.last_name}")
        print(f"Grado: {student.grade} - {student.section}")
        print(f"Nivel: {student.nivel}")

if __name__ == "__main__":
    create_test_student()
