from flask import Blueprint, request, jsonify, session
from flask_login import login_user, logout_user, login_required, current_user
from app import db
from app.models.user import User
from app.utils.validators import validate_email, validate_cedula

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    
    username = data.get('username')
    password = data.get('password')
    user_type = data.get('user_type')
    
    if not username or not password:
        return jsonify({'error': 'Usuario y contraseña requeridos'}), 400
    
    user = User.query.filter_by(username=username, is_active=True).first()
    
    if user and user.check_password(password):
        if user.user_type != user_type:
            return jsonify({'error': f'No tienes permisos de {user_type}'}), 403
        
        login_user(user, remember=data.get('remember_me', False))
        
        return jsonify({
            'message': 'Login exitoso',
            'user': user.to_dict(),
            'redirect': f'/{user_type}.html' if user_type == 'admin' else f'/{user_type}.html'
        }), 200
    
    return jsonify({'error': 'Usuario o contraseña incorrectos'}), 401

@auth_bp.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Validaciones
    if not validate_email(data.get('email')):
        return jsonify({'error': 'Email inválido'}), 400
    
    if not validate_cedula(data.get('cedula')):
        return jsonify({'error': 'Cédula inválida'}), 400
    
    if User.query.filter_by(username=data.get('username')).first():
        return jsonify({'error': 'El usuario ya existe'}), 400
    
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({'error': 'El email ya está registrado'}), 400
    
    if User.query.filter_by(cedula=data.get('cedula')).first():
        return jsonify({'error': 'La cédula ya está registrada'}), 400
    
    # Crear usuario
    user = User(
        username=data.get('username'),
        email=data.get('email'),
        cedula=data.get('cedula'),
        first_name=data.get('first_name'),
        last_name=data.get('last_name'),
        user_type=data.get('user_type')
    )
    user.set_password(data.get('password'))
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({
        'message': 'Usuario registrado exitosamente',
        'user': user.to_dict()
    }), 201

@auth_bp.route('/api/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'Sesión cerrada exitosamente'}), 200

@auth_bp.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json()
    email = data.get('email')
    
    user = User.query.filter_by(email=email, is_active=True).first()
    if user:
        # En una aplicación real, aquí enviarías un email con un token
        return jsonify({
            'message': 'Se ha enviado un enlace para restablecer tu contraseña'
        }), 200
    
    return jsonify({'error': 'No se encontró una cuenta con ese email'}), 404