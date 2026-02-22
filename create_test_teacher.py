
from app import create_app, db
from app.models.user import User
from app.models.teacher import Teacher
from datetime import date

def create_test_teacher():
    app = create_app()
    
    with app.app_context():
        # Check if teacher already exists
        existing_teacher = User.query.filter_by(cedula="12345678").first()
        
        if existing_teacher:
            print("Docente de prueba ya existe")
            return
        
        # Create user first
        user = User(
            username="12345678",
            cedula="12345678",
            first_name="Carlos",
            last_name="García",
            email="carlos.garcia@example.com",
            user_type="teacher",
            is_active=True
        )
        user.set_password("password")
        
        db.session.add(user)
        db.session.flush()
        
        # Create teacher profile
        teacher = Teacher(
            user_id=user.id,
            specialization="Matemáticas",
            hire_date=date(2020, 1, 1),
            address="Calle Principal, Maturín",
            phone="04123456789",
            area_trabajo="secundaria",
            cargo="Docente"
        )
        
        db.session.add(teacher)
        db.session.commit()
        
        print("Docente de prueba creado exitosamente")
        print(f"ID: {teacher.id}")
        print(f"Nombre: {user.first_name} {user.last_name}")
        print(f"Cédula: {user.cedula}")
        print(f"Especialidad: {teacher.specialization}")
        print(f"Cargo: {teacher.cargo}")

if __name__ == "__main__":
    create_test_teacher()
