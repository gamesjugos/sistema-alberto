from app import create_app, db
from app.models.user import User

app = create_app()

with app.app_context():
    # Obtener todos los usuarios docentes
    teachers = User.query.filter_by(user_type='teacher').all()
    
    for teacher in teachers:
        teacher.set_password('123456')
        db.session.commit()
        print(f'Contraseña de {teacher.username} reseteada a "123456"')
    
    print(f'Se han reseteado las contraseñas de {len(teachers)} usuarios docentes')
