from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_login import LoginManager
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from config import Config

db = SQLAlchemy()
migrate = Migrate()
login_manager = LoginManager()
bcrypt = Bcrypt()
def create_app(config_class=Config):
    app = Flask(__name__,
                static_folder='../',  # Serve static files from parent directory (root)
                static_url_path='')   # Serve at root URL
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    migrate = Migrate(app, db)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    bcrypt.init_app(app)
    CORS(app)  # Enable CORS for frontend communication

    # Blueprint registration
    from app.routes.auth import auth_bp
    from app.routes.admin import admin_bp
    from app.routes.teacher import teacher_bp
    from app.routes.students import students_bp
    
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(teacher_bp, url_prefix='/api/teacher')
    app.register_blueprint(students_bp, url_prefix='/api/students')

    # Routes to serve HTML files
    @app.route('/')
    def index():
        return app.send_static_file('pruebas.index.html')

    @app.route('/<path:filename>')
    def serve_static(filename):
        if filename.endswith('.html'):
            return app.send_static_file(filename)
        return app.send_static_file(filename)

    return app