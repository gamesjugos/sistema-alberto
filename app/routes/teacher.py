from flask import Blueprint, request, jsonify, send_file
from flask_login import login_required, current_user
from app import db
from app.models.user import User
from app.models.teacher import Teacher
from app.models.student import Student
from app.models.subject import Subject
from app.models.grade import Grade
from app.models.attendance import Attendance
from app.utils.pdf_generator import generate_schedule_pdf
from datetime import datetime

teacher_bp = Blueprint('teacher', __name__)

@teacher_bp.route('/dashboard')
def dashboard():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    # For now, return mock data since we're not using Flask-Login
    # In production, you would get user_id from request headers or parameters
    stats = {
        'subjects_count': 3,
        'total_students': 45,
        'weekly_hours': 25,
        'attendance_rate': 85.0
    }

    return jsonify(stats)

@teacher_bp.route('/students')
def get_students():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    # Return mock student data since we're not using Flask-Login
    students_data = [
        {
            'id': 1,
            'cedula': '28.123.456',
            'name': 'Ana María Pérez',
            'grade': '3ro',
            'section': 'A',
            'subject': 'Matemáticas',
            'average_grade': 18.5
        },
        {
            'id': 2,
            'cedula': '29.654.321',
            'name': 'Luis Carlos Rodríguez',
            'grade': '3ro',
            'section': 'A',
            'subject': 'Matemáticas',
            'average_grade': 17.0
        }
    ]

    return jsonify(students_data)

@teacher_bp.route('/grades', methods=['GET', 'POST'])
def manage_grades():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    if request.method == 'POST':
        data = request.get_json()
        grade = Grade(
            student_id=data['student_id'],
            subject_id=data['subject_id'],
            lapso=data['lapso'],
            grade_value=data['grade'],
            observations=data.get('observations', '')
        )
        db.session.add(grade)
        db.session.commit()
        return jsonify({'message': 'Nota registrada'}), 201

    # GET - Listar calificaciones (mock data)
    grades_data = [
        {
            'id': 1,
            'student_name': 'Ana María Pérez',
            'subject': 'Matemáticas',
            'lapso': 1,
            'grade': 18,
            'observations': 'Excelente desempeño'
        },
        {
            'id': 2,
            'student_name': 'Luis Carlos Rodríguez',
            'subject': 'Matemáticas',
            'lapso': 1,
            'grade': 17,
            'observations': 'Buen trabajo'
        }
    ]

    return jsonify(grades_data)

@teacher_bp.route('/attendance', methods=['POST'])
def record_attendance():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    data = request.get_json()
    attendance = Attendance(
        student_id=data['student_id'],
        subject_id=data['subject_id'],
        date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
        status=data['status'],
        observations=data.get('observations', '')
    )
    db.session.add(attendance)
    db.session.commit()
    return jsonify({'message': 'Asistencia registrada'}), 201

@teacher_bp.route('/schedule')
def get_schedule():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    # This would return the teacher's schedule
    # For now, return mock data
    schedule = {
        'monday': [{'time': '7:00-8:00', 'subject': 'Matemáticas', 'class': '3A'}],
        'tuesday': [{'time': '8:00-9:00', 'subject': 'Física', 'class': '3B'}],
        # ... more schedule data
    }
    return jsonify(schedule)

@teacher_bp.route('/generate-schedule-pdf')
def generate_schedule():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    # Create a mock user object for PDF generation
    class MockUser:
        def __init__(self):
            self.first_name = 'María'
            self.last_name = 'Castillo'
            self.username = 'mcastillo'

    mock_user = MockUser()
    pdf_path = generate_schedule_pdf(mock_user)
    return send_file(pdf_path, as_attachment=True, download_name='horario_docente.pdf')

def calculate_student_average(student_id, subject_id):
    """Calculate student's average grade for a subject"""
    grades = Grade.query.filter_by(student_id=student_id, subject_id=subject_id).all()
    if not grades:
        return 0
    return sum(grade.grade_value for grade in grades) / len(grades)