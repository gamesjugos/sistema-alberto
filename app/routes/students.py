from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models.student import Student
from app.models.grade import Grade
from app.models.attendance import Attendance

students_bp = Blueprint('students', __name__)

@students_bp.route('/', methods=['GET'])
@login_required
def get_students():
    """Get all students (admin only)"""
    if current_user.user_type != 'admin':
        return jsonify({'error': 'No autorizado'}), 403

    students = Student.query.filter_by(is_active=True).all()
    return jsonify([student.to_dict() for student in students])

@students_bp.route('/<int:student_id>', methods=['GET'])
@login_required
def get_student(student_id):
    """Get specific student details"""
    student = Student.query.get_or_404(student_id)

    # Check permissions (admin or student's teacher)
    if current_user.user_type != 'admin':
        # Check if current user is a teacher of this student
        from app.models.teacher import Teacher
        teacher = Teacher.query.filter_by(user_id=current_user.id).first()
        if not teacher or not any(student in subject.students for subject in teacher.subjects):
            return jsonify({'error': 'No autorizado'}), 403

    return jsonify(student.to_dict())

@students_bp.route('/<int:student_id>/grades', methods=['GET'])
@login_required
def get_student_grades(student_id):
    """Get student's grades"""
    student = Student.query.get_or_404(student_id)

    # Check permissions
    if current_user.user_type != 'admin':
        from app.models.teacher import Teacher
        teacher = Teacher.query.filter_by(user_id=current_user.id).first()
        if not teacher or not any(student in subject.students for subject in teacher.subjects):
            return jsonify({'error': 'No autorizado'}), 403

    grades = Grade.query.filter_by(student_id=student_id).all()
    grades_data = []

    for grade in grades:
        grades_data.append({
            'id': grade.id,
            'subject': grade.subject.name,
            'lapso': grade.lapso,
            'grade': grade.grade_value,
            'observations': grade.observations,
            'date': grade.created_at.isoformat()
        })

    return jsonify(grades_data)

@students_bp.route('/<int:student_id>/attendance', methods=['GET'])
@login_required
def get_student_attendance(student_id):
    """Get student's attendance"""
    student = Student.query.get_or_404(student_id)

    # Check permissions
    if current_user.user_type != 'admin':
        from app.models.teacher import Teacher
        teacher = Teacher.query.filter_by(user_id=current_user.id).first()
        if not teacher or not any(student in subject.students for subject in teacher.subjects):
            return jsonify({'error': 'No autorizado'}), 403

    attendance = Attendance.query.filter_by(student_id=student_id).all()
    attendance_data = []

    for record in attendance:
        attendance_data.append({
            'id': record.id,
            'subject': record.subject.name,
            'date': record.date.isoformat(),
            'status': record.status,
            'observations': record.observations
        })

    return jsonify(attendance_data)

@students_bp.route('/search', methods=['GET'])
@login_required
def search_students():
    """Search students by name or cedula"""
    query = request.args.get('q', '')
    grade = request.args.get('grade')
    section = request.args.get('section')

    students_query = Student.query.filter_by(is_active=True)

    if query:
        students_query = students_query.filter(
            db.or_(
                Student.first_name.contains(query),
                Student.last_name.contains(query),
                Student.cedula.contains(query)
            )
        )

    if grade:
        students_query = students_query.filter_by(grade=grade)

    if section:
        students_query = students_query.filter_by(section=section)

    students = students_query.all()
    return jsonify([student.to_dict() for student in students])