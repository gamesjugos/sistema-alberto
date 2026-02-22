from app import create_app, db
from app.models.student import Student

def check_connection():
    app = create_app()
    with app.app_context():
        try:
            # Verificar la conexión a la base de datos
            print('Conexión a la base de datos exitosa')
            
            # Contar el número de estudiantes
            student_count = Student.query.count()
            print(f'Número de estudiantes: {student_count}')
            
            # Verificar las columnas de la tabla students
            print('Columnas de la tabla students:')
            for column in Student.__table__.columns:
                print(f'- {column.name} ({column.type})')
                
            # Verificar si hay estudiantes con discapacidad o enfermedad
            students_with_disability = Student.query.filter_by(tiene_discapacidad=True).count()
            students_with_illness = Student.query.filter_by(tiene_enfermedad=True).count()
            
            print(f'Estudiantes con discapacidad: {students_with_disability}')
            print(f'Estudiantes con enfermedad: {students_with_illness}')
            
        except Exception as e:
            print(f'Error: {e}')

if __name__ == '__main__':
    check_connection()
