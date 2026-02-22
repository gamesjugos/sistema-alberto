from app import db
from datetime import datetime

class Subject(db.Model):
    __tablename__ = 'subjects'

    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(20), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    grade = db.Column(db.String(10), nullable=False)  # '10mo', '9no', etc.
    level = db.Column(db.String(20), nullable=False)  # 'primaria', 'secundaria', 'media-tecnica'
    teacher_id = db.Column(db.Integer, db.ForeignKey('teachers.id'), nullable=True)  # Puede ser null si no hay docente asignado
    weekly_hours = db.Column(db.Integer, default=5)
    description = db.Column(db.Text)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    students = db.relationship('Student', secondary='student_subjects',
                             backref=db.backref('subjects', lazy='dynamic'))
    grades = db.relationship('Grade', backref='subject', lazy='dynamic')
    attendance = db.relationship('Attendance', backref='subject', lazy='dynamic')

    def to_dict(self):
        teacher_name = 'Sin asignar'
        if self.teacher and self.teacher.user:
            teacher_name = f"{self.teacher.user.first_name} {self.teacher.user.last_name}"

        return {
            'id': self.id,
            'code': self.code,
            'codigo': self.code,
            'name': self.name,
            'nombre': self.name,
            'grade': self.grade,
            'grado': self.grade,
            'level': self.level,
            'nivel': self.level,
            'teacher_id': self.teacher_id,
            'docente_id': self.teacher_id,
            'docente_nombre': teacher_name,
            'weekly_hours': self.weekly_hours,
            'horas_semanales': self.weekly_hours,
            'estado': 'activa' if self.is_active else 'inactiva',
            'description': self.description,
            'descripcion': self.description,
            'is_active': self.is_active
        }

# Association table for many-to-many relationship between students and subjects
student_subjects = db.Table('student_subjects',
    db.Column('student_id', db.Integer, db.ForeignKey('students.id'), primary_key=True),
    db.Column('subject_id', db.Integer, db.ForeignKey('subjects.id'), primary_key=True)
)