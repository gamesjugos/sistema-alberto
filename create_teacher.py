from app import create_app, db
from app.models.user import User

app = create_app()

with app.app_context():
    # Crear un nuevo usuario docente con contraseña '123456'
    teacher = User(
        username='testteacher',
        email='testteacher@example.com',
        cedula='12345678',
        first_name='Test',
        last_name='Teacher',
        user_type='teacher'
    )
    teacher.set_password('123456')
    
    db.session.add(teacher)
    db.session.commit()
    
    print(f'Usuario docente creado:')
    print(f'Username: testteacher')
    print(f'Contraseña: 123456')
    print(f'Tipo: teacher')
    print(f'ID: {teacher.id}')
