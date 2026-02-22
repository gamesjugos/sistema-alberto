
from app import create_app, db
from app.models.student import Student
from app.models.subject import Subject
from app.models.teacher import Teacher
from app.models.grade import Grade
from datetime import date

def create_test_data():
    app = create_app()
    
    with app.app_context():
        # Eliminar datos existentes para evitar duplicados
        db.session.query(Grade).delete()
        db.session.query(Subject).delete()
        db.session.query(Teacher).delete()
        db.session.query(Student).delete()
        
        # Crear estudiantes de prueba
        students = [
            Student(
                cedula='12345678',
                first_name='Juan',
                last_name='Pérez',
                birth_date=date(2005, 5, 15),
                gender='masculino',
                address='Calle Principal 123',
                phone='04123456789',
                email='juan.perez@example.com',
                nivel='secundaria',
                grade='1er',
                section='A',
                representante='María Pérez',
                telefono_representante='04129876543',
                tiene_cedula=True,
                codigo_estudiante='EST001',
                tiene_discapacidad=False,
                tipo_discapacidad=None,
                tiene_enfermedad=False,
                tipo_enfermedad=None
            ),
            Student(
                cedula='87654321',
                first_name='María',
                last_name='Gómez',
                birth_date=date(2006, 8, 20),
                gender='femenino',
                address='Calle Secundaria 456',
                phone='04145678910',
                email='maria.gomez@example.com',
                nivel='secundaria',
                grade='1er',
                section='A',
                representante='Carlos Gómez',
                telefono_representante='04141098765',
                tiene_cedula=True,
                codigo_estudiante='EST002',
                tiene_discapacidad=False,
                tipo_discapacidad=None,
                tiene_enfermedad=False,
                tipo_enfermedad=None
            ),
            Student(
                cedula='11223344',
                first_name='Carlos',
                last_name='López',
                birth_date=date(2005, 12, 10),
                gender='masculino',
                address='Calle Terciaria 789',
                phone='04167891011',
                email='carlos.lopez@example.com',
                nivel='secundaria',
                grade='1er',
                section='A',
                representante='Ana López',
                telefono_representante='04161110987',
                tiene_cedula=True,
                codigo_estudiante='EST003',
                tiene_discapacidad=False,
                tipo_discapacidad=None,
                tiene_enfermedad=False,
                tipo_enfermedad=None
            )
        ]
        
        db.session.add_all(students)
        db.session.flush()
        
        # Crear docente de prueba
        teacher = Teacher(
            user_id=1,  # Suponiendo que el usuario administrador existe
            specialization='Matemáticas',
            hire_date=date(2020, 1, 1),
            address='Calle Profesor 101',
            phone='04121234567',
            area_trabajo='secundaria',
            cargo='Docente de Matemáticas'
        )
        
        db.session.add(teacher)
        db.session.flush()
        
        # Crear materia de prueba
        subject = Subject(
            code='MAT001',
            name='Matemáticas',
            grade='1er',
            level='secundaria',
            teacher_id=teacher.id,
            weekly_hours=5,
            is_active=True,
            description='Materia de matemáticas para 1er año de secundaria'
        )
        
        db.session.add(subject)
        db.session.flush()
        
        # Crear notas de prueba para los estudiantes
        grades = [
            Grade(
                student_id=students[0].id,
                subject_id=subject.id,
                lapso=1,
                grade_value=15.5,
                is_final=False
            ),
            Grade(
                student_id=students[0].id,
                subject_id=subject.id,
                lapso=2,
                grade_value=16.2,
                is_final=False
            ),
            Grade(
                student_id=students[1].id,
                subject_id=subject.id,
                lapso=1,
                grade_value=14.8,
                is_final=False
            ),
            Grade(
                student_id=students[1].id,
                subject_id=subject.id,
                lapso=2,
                grade_value=15.3,
                is_final=False
            ),
            Grade(
                student_id=students[2].id,
                subject_id=subject.id,
                lapso=1,
                grade_value=13.7,
                is_final=False
            ),
            Grade(
                student_id=students[2].id,
                subject_id=subject.id,
                lapso=2,
                grade_value=14.2,
                is_final=False
            )
        ]
        
        db.session.add_all(grades)
        db.session.commit()
        
        print('Datos de prueba creados exitosamente')
        print('Estudiantes:', len(students))
        print('Materias:', 1)
        print('Docentes:', 1)
        print('Notas:', len(grades))

if __name__ == "__main__":
    create_test_data()
