from app import db
from datetime import datetime

class Student(db.Model):
    __tablename__ = 'students'
    
    id = db.Column(db.Integer, primary_key=True)
    cedula = db.Column(db.String(20), unique=True, nullable=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    birth_date = db.Column(db.Date, nullable=False)
    gender = db.Column(db.String(10), nullable=False)
    address = db.Column(db.Text)
    phone = db.Column(db.String(20))
    email = db.Column(db.String(120))
    nivel = db.Column(db.String(20), default='secundaria')  # preescolar, primaria, secundaria, basica
    grade = db.Column(db.String(20), nullable=False)  # '1er-grado', '2do-año', etc.
    section = db.Column(db.String(10), nullable=False)  # 'A', 'B', 'C', 'Única'
    enrollment_date = db.Column(db.Date, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)
    representante = db.Column(db.String(200))
    telefono_representante = db.Column(db.String(20))
    tiene_cedula = db.Column(db.Boolean, default=True)
    codigo_estudiante = db.Column(db.String(50), unique=True, nullable=True)
    tiene_discapacidad = db.Column(db.Boolean, default=False)
    tipo_discapacidad = db.Column(db.Text)
    tiene_enfermedad = db.Column(db.Boolean, default=False)
    tipo_enfermedad = db.Column(db.Text)
    
    # Relationships
    grades = db.relationship('Grade', backref='student', lazy='dynamic')
    attendance = db.relationship('Attendance', backref='student', lazy='dynamic')
    
    def to_dict(self):
        # Calculate age from birth_date
        edad = None
        if self.birth_date:
            today = datetime.today()
            edad = today.year - self.birth_date.year - ((today.month, today.day) < (self.birth_date.month, self.birth_date.day))

        return {
            'id': self.id,
            'cedula': self.cedula,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'nombre_completo': f"{self.first_name} {self.last_name}",
            'edad': edad,
            'birth_date': self.birth_date.isoformat() if self.birth_date else None,
            'fecha_nacimiento': self.birth_date.isoformat() if self.birth_date else None,
            'gender': self.gender,
            'sexo': self.gender,
            'nivel': self.nivel or 'secundaria',
            'grade': self.grade,
            'grado': self.grade,
            'section': self.section,
            'seccion': self.section,
            'representante': self.representante or 'Sin asignar',
            'telefono_representante': self.telefono_representante or '',
            'status': 'active' if self.is_active else 'inactive',
            'email': self.email,
            'phone': self.phone,
            'is_active': self.is_active,
            'tiene_cedula': self.tiene_cedula,
            'codigo_estudiante': self.codigo_estudiante,
            'tiene_discapacidad': self.tiene_discapacidad,
            'tipo_discapacidad': self.tipo_discapacidad,
            'tiene_enfermedad': self.tiene_enfermedad,
            'tipo_enfermedad': self.tipo_enfermedad
        }