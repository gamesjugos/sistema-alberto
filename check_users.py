from app import create_app, db
from app.models.user import User

app = create_app()

with app.app_context():
    print('Usuarios registrados:')
    users = User.query.all()
    
    if users:
        for u in users:
            print(f'ID: {u.id}, Username: {u.username}, Tipo: {u.user_type}, Activo: {u.is_active}')
    else:
        print('No hay usuarios registrados')
