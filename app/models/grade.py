from app import db
from datetime import datetime

class Grade(db.Model):
    __tablename__ = 'grades'

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    subject_id = db.Column(db.Integer, db.ForeignKey('subjects.id'), nullable=True)
    lapso = db.Column(db.Integer, nullable=False)  # 1, 2, or 3
    grade_value = db.Column(db.Numeric(4, 2), nullable=False)  # 0.00 to 20.00
    observations = db.Column(db.Text)
    is_final = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'subject_id': self.subject_id,
            'lapso': self.lapso,
            'grade_value': float(self.grade_value),
            'observations': self.observations,
            'is_final': self.is_final,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

    def __repr__(self):
        return f'<Grade {self.student_id}-{self.subject_id}-{self.lapso}: {self.grade_value}>'