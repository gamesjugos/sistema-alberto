from app import create_app, db
from app.models.user import User
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.subject import Subject
from datetime import datetime

def init_database():
    app = create_app()

    with app.app_context():
        # Crear todas las tablas
        db.create_all()

        # Crear usuario admin (solo si no existe)
        if not User.query.filter_by(username='admin').first():
            admin = User(
                username='admin',
                email='admin@colegio.edu',
                cedula='1.234.567',
                first_name='Administrador',
                last_name='Principal',
                user_type='admin'
            )
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()
            print('Usuario admin creado')
        else:
            print('Usuario admin ya existe')

        print('Base de datos inicializada sin datos de prueba')

if __name__ == '__main__':
    init_database()