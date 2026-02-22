from app import db
from datetime import datetime

class Teacher(db.Model):
    __tablename__ = 'teachers'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    specialization = db.Column(db.String(100))
    hire_date = db.Column(db.Date, default=datetime.utcnow)
    salary = db.Column(db.Numeric(10, 2))
    status = db.Column(db.String(20), default='active')  # active, inactive, suspended
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    area_trabajo = db.Column(db.String(20), default='primaria')  # preescolar, primaria, secundaria, ambas
    cargo = db.Column(db.String(50), default='docente')  # docente, coordinador, especialista, directivo

    # Relationships
    subjects = db.relationship('Subject', backref='teacher', lazy='dynamic')
    
    def to_dict(self):
        user = self.user
        return {
            'id': self.id,
            'user_id': self.user_id,
            'cedula': user.cedula,
            'nombre_completo': f"{user.first_name} {user.last_name}",
            'first_name': user.first_name,
            'last_name': user.last_name,
            'especialidad': self.specialization,
            'specialization': self.specialization,
            'correo': user.email,
            'email': user.email,
            'telefono': self.phone,
            'phone': self.phone,
            'direccion': self.address,
            'address': self.address,
            'fecha_ingreso': self.hire_date.isoformat() if self.hire_date else None,
            'hire_date': self.hire_date.isoformat() if self.hire_date else None,
            'area_trabajo': self.area_trabajo or 'primaria',
            'cargo': self.cargo or 'docente',
            'status': self.status,
            'is_active': self.status == 'active'
        }