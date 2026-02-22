from flask import Blueprint, request, jsonify, send_file
from flask_login import login_required, current_user
from app import db
from app.models.user import User
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.subject import Subject
from app.models.grade import Grade
from app.utils.pdf_generator import (
    generate_certificate_pdf,
    generate_academic_performance_pdf,
    generate_enrollment_pdf,
    generate_attendance_pdf,
    generate_schedule_pdf,
    generate_subjects_pdf
)

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/subjects/pdf', methods=['GET'])
def download_subjects_pdf():
    # Get subjects for specific grade and generate PDF
    grade = request.args.get('grade')
    level = request.args.get('level', 'secundaria')
    
    if not grade:
        return jsonify({'error': 'Grado requerido'}), 400
        
    # Filtrar materias por grado (compatible con formatos "1er" o "1er-año")
    from sqlalchemy import func
    subjects = Subject.query.filter(
        func.lower(Subject.grade).contains(func.lower(grade)),
        Subject.level == level
    ).all()
    
    if not subjects:
        return jsonify({'error': 'No hay materias para el grado especificado'}), 404
        
    # Generate PDF
    pdf_path = generate_subjects_pdf([subject.to_dict() for subject in subjects], grade)
    
    return send_file(pdf_path, as_attachment=True)


@admin_bp.route('/dashboard')
def dashboard():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication
    
    stats = {
        'total_students': Student.query.filter_by(is_active=True).count(),
        'total_teachers': Teacher.query.join(User).filter(User.is_active==True).count(),
        'total_subjects': Subject.query.count(),
        'active_grades': db.session.query(Student.grade).distinct().count()
    }
    
    return jsonify(stats)

@admin_bp.route('/students', methods=['GET', 'POST', 'DELETE'])
def manage_students():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    if request.method == 'POST':
        data = request.get_json()

        if data.get('id'):  # Update existing student
            student = Student.query.get(data['id'])
            if not student:
                return jsonify({'error': 'Estudiante no encontrado'}), 404

            student.cedula = data.get('cedula', student.cedula)
            student.first_name = data.get('first_name', student.first_name)
            student.last_name = data.get('last_name', student.last_name)
            student.birth_date = data.get('birth_date', student.birth_date)
            student.gender = data.get('gender', student.gender)
            student.nivel = data.get('nivel', student.nivel)
            student.grade = data.get('grade', student.grade)
            student.section = data.get('section', student.section)
            student.address = data.get('address', student.address)
            student.phone = data.get('phone', student.phone)
            student.email = data.get('email', student.email)
            student.representante = data.get('representante', student.representante)
            student.telefono_representante = data.get('telefono_representante', student.telefono_representante)
            student.tiene_cedula = data.get('tiene_cedula', student.tiene_cedula)
            student.codigo_estudiante = data.get('codigo_estudiante', student.codigo_estudiante)
            student.tiene_discapacidad = data.get('tiene_discapacidad', student.tiene_discapacidad)
            student.tipo_discapacidad = data.get('tipo_discapacidad', student.tipo_discapacidad)
            student.tiene_enfermedad = data.get('tiene_enfermedad', student.tiene_enfermedad)
            student.tipo_enfermedad = data.get('tipo_enfermedad', student.tipo_enfermedad)

            db.session.commit()
            return jsonify({'message': 'Estudiante actualizado', 'student': student.to_dict()}), 200
        else:  # Create new student
            student = Student(
                cedula=data.get('cedula'),
                first_name=data['first_name'],
                last_name=data['last_name'],
                birth_date=data.get('birth_date'),
                gender=data.get('gender', ''),
                nivel=data.get('nivel', 'secundaria'),
                grade=data.get('grade', ''),
                section=data.get('section', ''),
                address=data.get('address'),
                phone=data.get('phone'),
                email=data.get('email'),
                representante=data.get('representante'),
                telefono_representante=data.get('telefono_representante'),
                tiene_cedula=data.get('tiene_cedula', True),
                codigo_estudiante=data.get('codigo_estudiante'),
                tiene_discapacidad=data.get('tiene_discapacidad', False),
                tipo_discapacidad=data.get('tipo_discapacidad'),
                tiene_enfermedad=data.get('tiene_enfermedad', False),
                tipo_enfermedad=data.get('tipo_enfermedad')
            )

            db.session.add(student)
            db.session.commit()

            return jsonify({'message': 'Estudiante agregado', 'student': student.to_dict()}), 201

    if request.method == 'DELETE':
        data = request.get_json()
        student_id = data.get('id')
        if not student_id:
            return jsonify({'error': 'ID de estudiante requerido'}), 400

        student = Student.query.get(student_id)
        if not student:
            return jsonify({'error': 'Estudiante no encontrado'}), 404

        student.is_active = False  # Soft delete
        db.session.commit()

        return jsonify({'message': 'Estudiante eliminado'}), 200

    # GET - Listar estudiantes
    students = Student.query.filter_by(is_active=True).all()
    return jsonify([student.to_dict() for student in students])

@admin_bp.route('/students-by-grade', methods=['GET'])
def get_students_by_grade():
    # Obtener estudiantes filtrados por nivel, grado y sección
    nivel = request.args.get('nivel')
    grade = request.args.get('grade')
    section = request.args.get('section')

    query = Student.query.filter_by(is_active=True)

    if nivel:
        query = query.filter_by(nivel=nivel)
    if grade:
        query = query.filter_by(grade=grade)
    if section:
        query = query.filter_by(section=section)

    students = query.all()
    students_data = []
    for student in students:
        students_data.append({
            'id': student.id,
            'cedula': student.cedula,
            'first_name': student.first_name,
            'last_name': student.last_name,
            'nombre_completo': f"{student.first_name} {student.last_name}",
            'codigo': student.codigo_estudiante,
            'grade': student.grade,
            'section': student.section,
            'nivel': student.nivel
        })

    return jsonify({'students': students_data})

@admin_bp.route('/teachers', methods=['GET', 'POST', 'DELETE'])
def manage_teachers():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    if request.method == 'POST':
        data = request.get_json()

        if data.get('id'):  # Update existing teacher
            teacher = Teacher.query.get(data['id'])
            if not teacher:
                return jsonify({'error': 'Docente no encontrado'}), 404

            user = teacher.user
            user.first_name = data.get('first_name', user.first_name)
            user.last_name = data.get('last_name', user.last_name)
            user.email = data.get('email', user.email)
            user.cedula = data.get('cedula', user.cedula)

            teacher.specialization = data.get('specialization', teacher.specialization)
            teacher.hire_date = data.get('hire_date', teacher.hire_date)
            teacher.address = data.get('address', teacher.address)
            teacher.phone = data.get('phone', teacher.phone)
            teacher.area_trabajo = data.get('area_trabajo', teacher.area_trabajo)
            teacher.cargo = data.get('cargo', teacher.cargo)

            db.session.commit()
            return jsonify({'message': 'Docente actualizado', 'teacher': teacher.to_dict()}), 200
        else:  # Create new teacher
            # Create user first
            user = User(
                username=data['cedula'],  # Use cedula as username
                cedula=data['cedula'],
                first_name=data['first_name'],
                last_name=data['last_name'],
                email=data['email'],
                user_type='teacher',
                is_active=True
            )
            user.set_password('default123')  # Default password

            db.session.add(user)
            db.session.flush()  # Get user ID

            # Create teacher profile
            teacher = Teacher(
                user_id=user.id,
                specialization=data.get('specialization', ''),
                hire_date=data.get('hire_date'),
                address=data.get('address'),
                phone=data.get('phone'),
                area_trabajo=data.get('area_trabajo', 'primaria'),
                cargo=data.get('cargo', 'docente')
            )

            db.session.add(teacher)
            db.session.commit()

            return jsonify({'message': 'Docente agregado', 'teacher': teacher.to_dict()}), 201

    if request.method == 'DELETE':
        data = request.get_json()
        teacher_id = data.get('id')
        if not teacher_id:
            return jsonify({'error': 'ID de docente requerido'}), 400

        teacher = Teacher.query.get(teacher_id)
        if not teacher:
            return jsonify({'error': 'Docente no encontrado'}), 404

        teacher.user.is_active = False  # Soft delete
        db.session.commit()

        return jsonify({'message': 'Docente eliminado'}), 200

    # GET - Listar docentes
    teachers = Teacher.query.join(User).filter(User.is_active==True).all()
    return jsonify([teacher.to_dict() for teacher in teachers])

@admin_bp.route('/subjects', methods=['GET', 'POST', 'DELETE'])
def manage_subjects():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    if request.method == 'POST':
        data = request.get_json()

        if data.get('id'):  # Update existing subject
            subject = Subject.query.get(data['id'])
            if not subject:
                return jsonify({'error': 'Materia no encontrada'}), 404

            subject.code = data.get('code', subject.code)
            subject.name = data.get('name', subject.name)
            subject.grade = data.get('grade', subject.grade)
            subject.teacher_id = data.get('teacher_id', subject.teacher_id)
            subject.weekly_hours = data.get('weekly_hours', subject.weekly_hours)
            subject.is_active = data.get('is_active', subject.is_active)
            subject.description = data.get('description', subject.description)

            db.session.commit()
            return jsonify({'message': 'Materia actualizada', 'subject': subject.to_dict()}), 200
        else:  # Create new subject
            subject = Subject(
                code=data['code'],
                name=data['name'],
                grade=data['grade'],
                teacher_id=data.get('teacher_id'),
                weekly_hours=data['weekly_hours'],
                is_active=data.get('is_active', True),
                description=data.get('description')
            )

            db.session.add(subject)
            db.session.commit()

            return jsonify({'message': 'Materia agregada', 'subject': subject.to_dict()}), 201

    if request.method == 'DELETE':
        data = request.get_json()
        subject_id = data.get('id')
        if not subject_id:
            return jsonify({'error': 'ID de materia requerido'}), 400

        subject = Subject.query.get(subject_id)
        if not subject:
            return jsonify({'error': 'Materia no encontrada'}), 404

        subject.is_active = False  # Soft delete
        db.session.commit()

        return jsonify({'message': 'Materia eliminada'}), 200

    # GET - Listar materias
    nivel = request.args.get('nivel')
    grado = request.args.get('grado')
    grade = request.args.get('grade')
    level = request.args.get('level')
    
    # Debug info
    print(f"DEBUG: Recibidos - nivel: '{nivel}', grado: '{grado}', grade: '{grade}', level: '{level}'")
    
    query = Subject.query.filter_by(is_active=True)
    
    # Suportar parámetros tanto en español como en inglés para compatibilidad
    actual_level = level or nivel or 'secundaria'
    actual_grade = grade or grado
    
    if actual_level:
        query = query.filter_by(level=actual_level)
    
    if actual_grade:
        # Filtrar materias por nivel y grado
        from sqlalchemy import func
        
        # Normalizar el grado solicitado
        normalized_grado = actual_grade.lower().strip()
        
        if '5to' in normalized_grado:
            # Buscar materias de 5to año de secundaria
            query = query.filter(func.lower(Subject.grade).contains('5to'))
        elif '4to' in normalized_grado:
            # Buscar materias de 4to año de secundaria
            query = query.filter(func.lower(Subject.grade).contains('4to'))
        elif '3er' in normalized_grado:
            # Buscar materias de 3er año de secundaria
            query = query.filter(func.lower(Subject.grade).contains('3er'))
        elif '2do' in normalized_grado:
            # Buscar materias de 2do año de secundaria
            query = query.filter(func.lower(Subject.grade).contains('2do'))
        elif '1er' in normalized_grado:
            # Buscar materias de 1er año de secundaria
            query = query.filter(func.lower(Subject.grade).contains('1er'))
        else:
            query = query.filter(Subject.grade == normalized_grado)
    
    subjects = query.all()
    
    # Debug info
    print(f"DEBUG: Encontradas {len(subjects)} materias")
    for subject in subjects:
        print(f"DEBUG: - {subject.name} (grado: '{subject.grade}', nivel: '{subject.level}')")
    subjects_data = []
    for subject in subjects:
        subject_dict = subject.to_dict()
        if subject.teacher:
            subject_dict['docente_nombre'] = f"{subject.teacher.user.first_name} {subject.teacher.user.last_name}"
        else:
            subject_dict['docente_nombre'] = 'Sin asignar'
        subjects_data.append(subject_dict)

    # Devolver tanto formato con clave 'subjects' (para compatibilidad) como directamente la lista
    if 'subjects' in request.args or nivel or grado:
        return jsonify({'subjects': subjects_data})
    else:
        return jsonify(subjects_data)

@admin_bp.route('/grades', methods=['GET', 'POST'])
def manage_grades():
    if request.method == 'POST':
        data = request.get_json()
        # Update grades - expect array of grade updates
        updated_count = 0
        for grade_data in data.get('grades', []):
            grade = Grade.query.filter_by(
                student_id=grade_data['student_id'],
                subject_id=grade_data.get('subject_id'),
                lapso=grade_data['lapso']
            ).first()

            if grade:
                grade.grade_value = grade_data['grade_value']
                grade.is_final = grade_data.get('is_final', False)
            else:
                grade = Grade(
                    student_id=grade_data['student_id'],
                    subject_id=grade_data.get('subject_id'),
                    grade_value=grade_data['grade_value'],
                    lapso=grade_data['lapso'],
                    is_final=grade_data.get('is_final', False)
                )
                db.session.add(grade)
            updated_count += 1

        db.session.commit()
        return jsonify({'message': f'{updated_count} calificaciones actualizadas'}), 200

    # GET - Obtener calificaciones por estudiante o por grado/sección
    student_id = request.args.get('estudiante')
    nivel = request.args.get('nivel')
    grade = request.args.get('grade')
    section = request.args.get('section')
    subject_id = request.args.get('materia')
    
    query = Grade.query
    
    if student_id:
        query = query.filter(Grade.student_id == student_id)
    elif nivel and grade and section:
        # Obtener calificaciones de estudiantes en un grado y sección específica
        query = query.join(Student).filter(
            Student.nivel == nivel,
            Student.grade == grade,
            Student.section == section
        )
    
    if subject_id:
        query = query.filter(Grade.subject_id == subject_id)
    
    grades = query.all()

    grades_data = []
    for g in grades:
        grade_info = {
            'id': g.id,
            'student_id': g.student_id,
            'student_name': f"{g.student.first_name} {g.student.last_name}",
            'student_cedula': g.student.cedula,
            'grade_value': g.grade_value,
            'lapso': g.lapso,
            'is_final': g.is_final
        }
        if g.subject_id:
            grade_info['subject_id'] = g.subject_id
            grade_info['subject_name'] = g.subject.name
        
        grades_data.append(grade_info)

    return jsonify({'grades': grades_data})

@admin_bp.route('/search-person', methods=['GET'])
def search_person():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication
    
    cedula = request.args.get('cedula')
    if not cedula:
        return jsonify({'error': 'Cédula requerida'}), 400
    
    # Buscar estudiante
    student = Student.query.filter_by(cedula=cedula).first()
    if student:
        return jsonify({
            'nombre': f"{student.first_name} {student.last_name}",
            'cedula': student.cedula,
            'cargo': f"{student.grado} - {student.nivel} - Sección {student.section}",
            'fechaIngreso': 'Fecha de matrícula',
            'tipo': 'estudiante'
        })
    
    # Buscar docente o administrativo
    user = User.query.filter_by(cedula=cedula).first()
    if user:
        return jsonify({
            'nombre': f"{user.first_name} {user.last_name}",
            'cedula': user.cedula,
            'cargo': 'Docente',  # Esto puede ser más específico si tenemos información sobre el cargo
            'fechaIngreso': 'Fecha de ingreso',
            'tipo': 'docente'
        })
    
    return jsonify({'error': 'No se encontró a la persona'}), 404

@admin_bp.route('/generate-certificate', methods=['POST'])
def generate_certificate():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication
    
    data = request.get_json()
    cedula = data.get('cedula')
    certificate_type = data.get('type', 'work')
    custom_data = data.get('custom_data', {})
    
    if certificate_type == 'estudio':
        # Buscar estudiante
        student = Student.query.filter_by(cedula=cedula).first()
        if not student:
            return jsonify({'error': 'No se encontró al estudiante'}), 404
        # Generar PDF de constancia de estudio
        pdf_path = generate_certificate_pdf(student, certificate_type, custom_data)
    else:
        # Buscar persona (docente o administrativo)
        user = User.query.filter_by(cedula=cedula).first()
        if not user:
            return jsonify({'error': 'No se encontró a la persona'}), 404
        # Generar PDF de constancia de trabajo
        pdf_path = generate_certificate_pdf(user, certificate_type, custom_data)

    return send_file(pdf_path, as_attachment=True, download_name=f'constancia_{cedula}.pdf')

@admin_bp.route('/generate-academic-report')
def generate_academic_report():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    # Generate academic performance report
    pdf_path = generate_academic_performance_pdf()
    return send_file(pdf_path, as_attachment=True, download_name='reporte_rendimiento_academico.pdf')

@admin_bp.route('/generate-enrollment-report')
def generate_enrollment_report():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    # Generate enrollment report
    pdf_path = generate_enrollment_pdf()
    return send_file(pdf_path, as_attachment=True, download_name='reporte_matricula.pdf')

@admin_bp.route('/generate-attendance-report')
def generate_attendance_report():
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    # Generate attendance report
    pdf_path = generate_attendance_pdf()
    return send_file(pdf_path, as_attachment=True, download_name='reporte_asistencia.pdf')

@admin_bp.route('/teacher-schedule/<int:teacher_id>')
def get_teacher_schedule(teacher_id):
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    # Return empty schedule data
    teacher = Teacher.query.get(teacher_id)
    if not teacher:
        return jsonify({'error': 'Docente no encontrado'}), 404

    schedule_data = {
        'teacher': {
            'id': teacher_id,
            'name': f"{teacher.user.first_name} {teacher.user.last_name}"
        },
        'schedule': []
    }

    return jsonify(schedule_data)

@admin_bp.route('/generate-schedule-pdf/<int:teacher_id>')
def generate_teacher_schedule_pdf(teacher_id):
    # Note: Authentication is handled by frontend localStorage
    # In production, you might want to add token-based authentication

    teacher = Teacher.query.get(teacher_id)
    if not teacher:
        return jsonify({'error': 'Docente no encontrado'}), 404

    pdf_path = generate_schedule_pdf(teacher.user)
    return send_file(pdf_path, as_attachment=True, download_name=f'horario_docente_{teacher.user.username}.pdf')