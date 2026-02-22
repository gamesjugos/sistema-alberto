from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from datetime import datetime
import os


def generate_subjects_pdf(subjects, grade):
    """Generate PDF report of subjects for a specific grade"""
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    reports_dir = os.path.join(base_dir, 'static', 'reports')
    os.makedirs(reports_dir, exist_ok=True)
    
    filename = f"materias_{grade}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(reports_dir, filename)
    
    doc = SimpleDocTemplate(filepath, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []
    
    # Add logo
    logo_path = get_logo_path()
    if os.path.exists(logo_path):
        story.append(Image(logo_path, width=1*inch, height=1*inch, hAlign='CENTER'))
        story.append(Spacer(1, 0.2*inch))
    
    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=30,
        alignment=1  # Centrado
    )
    
    story.append(Paragraph(f"CATÁLOGO DE MATERIAS", title_style))
    story.append(Paragraph(f"Año: {grade}", title_style))
    story.append(Spacer(1, 0.3*inch))
    
    # Subtitle with current date
    date_style = ParagraphStyle(
        'CustomDate',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=12,
        alignment=1  # Centrado
    )
    
    story.append(Paragraph(f"Generado el: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}", date_style))
    story.append(Spacer(1, 0.3*inch))
    
    # Subjects table
    table_data = []
    
    # Table header
    header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontSize=11,
        spaceAfter=6,
        alignment=1,
        fontName='Helvetica-Bold'
    )
    
    table_data.append([
        Paragraph("Código", header_style),
        Paragraph("Nombre", header_style),
        Paragraph("Horas/Semana", header_style),
        Paragraph("Docente", header_style),
        Paragraph("Estado", header_style)
    ])
    
    # Table content
    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=6
    )
    
    for subject in subjects:
        teacher_name = subject.get('docente_nombre', 'Sin asignar')
        status = 'Activa' if subject.get('is_active', True) else 'Inactiva'
        
        table_data.append([
            Paragraph(subject.get('code', ''), normal_style),
            Paragraph(subject.get('name', ''), normal_style),
            Paragraph(str(subject.get('weekly_hours', 0)), normal_style),
            Paragraph(teacher_name, normal_style),
            Paragraph(status, normal_style)
        ])
    
    # Create table
    table = Table(table_data, colWidths=[0.8*inch, 3.5*inch, 1*inch, 1.5*inch, 0.8*inch])
    
    # Table style
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4A90E2')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('BACKGROUND', (0, 1), (-1, -1), colors.white),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F8F9FA')]),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('LEFTMARGIN', (0, 0), (-1, -1), 0),
        ('RIGHTMARGIN', (0, 0), (-1, -1), 0)
    ]))
    
    story.append(table)
    story.append(Spacer(1, 0.5*inch))
    
    # Summary
    summary_style = ParagraphStyle(
        'Summary',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=6
    )
    
    active_subjects = len([s for s in subjects if s.get('is_active', True)])
    total_hours = sum([s.get('weekly_hours', 0) for s in subjects])
    
    story.append(Paragraph(f"<b>Total de materias:</b> {len(subjects)}", summary_style))
    story.append(Paragraph(f"<b>Materias activas:</b> {active_subjects}", summary_style))
    story.append(Paragraph(f"<b>Total horas semanales:</b> {total_hours}", summary_style))
    
    # Footer
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=9,
        spaceAfter=6,
        alignment=1
    )
    
    story.append(Spacer(1, 0.5*inch))
    story.append(Paragraph("Complejo Educativo Fray Lucas de Zaragoza", footer_style))
    story.append(Paragraph("Panel de Administración - Sistema de Gestión Académica", footer_style))
    
    doc.build(story)
    
    return filepath

def get_logo_path():
    # Obtener la ruta correcta del logo log.png
    base_dir = os.path.abspath(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
    return os.path.join(base_dir, 'log.png')

def generate_certificate_pdf(person, certificate_type, custom_data=None):
    # Datos personalizados opcionales
    if custom_data is None:
        custom_data = {}
    # Crear directorio de uploads si no existe
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    upload_dir = os.path.join(base_dir, 'static', 'certificates')
    os.makedirs(upload_dir, exist_ok=True)
    
    filename = f"constancia_{person.cedula}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(upload_dir, filename)
    
    doc = SimpleDocTemplate(filepath, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []
    
    # Agregar logo
    logo_path = get_logo_path()
    if os.path.exists(logo_path):
        story.append(Image(logo_path, width=1*inch, height=1*inch, hAlign='CENTER'))
        story.append(Spacer(1, 0.2*inch))
    
    # Estilo personalizado
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=30,
        alignment=1  # Centrado
    )
    
    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=12,
        spaceAfter=12,
        alignment=4  # Justificado
    )
    
    # Contenido del certificado
    title_text = "COMPLEJO EDUCATIVO FRAY LUCAS DE ZARAGOZA"
    story.append(Paragraph(title_text, title_style))
    story.append(Paragraph("RIF: G200000090", styles['Normal']))
    story.append(Spacer(1, 0.3*inch))
    
    # Título según tipo
    if certificate_type == 'servicio' or certificate_type == 'work':
        cert_title = "CONSTANCIA DE SERVICIO"
    elif certificate_type == 'salary':
        cert_title = "CONSTANCIA DE SUELDO"
    elif certificate_type == 'antiguedad':
        cert_title = "CONSTANCIA DE ANTIGÜEDAD"
    elif certificate_type == 'estudio':
        cert_title = "CONSTANCIA DE ESTUDIO"
    else:
        cert_title = "CONSTANCIA"
    
    story.append(Paragraph(cert_title, title_style))
    story.append(Spacer(1, 0.5*inch))
    
    # Cuerpo del certificado
    # Obtener datos personalizados o usar valores por defecto
    nombre = custom_data.get('nombre', f"{person.first_name} {person.last_name}")
    cedula = custom_data.get('cedula', person.cedula)
    cargo = custom_data.get('cargo', 'Docente')
    fecha_ingreso = custom_data.get('fecha_ingreso', 'Fecha de ingreso')
    fecha_emision = custom_data.get('fecha_emision', 
        f"{datetime.now().day} días del mes de {datetime.now().strftime('%B')} de {datetime.now().year}")
    salario = custom_data.get('salario', 'Bs. XXXX,XX')
    antiguedad = custom_data.get('antiguedad', 'X años')
    grado = custom_data.get('grado', getattr(person, 'grado', ''))
    nivel = custom_data.get('nivel', getattr(person, 'nivel', ''))
    seccion = custom_data.get('seccion', getattr(person, 'section', ''))
    
    if certificate_type == 'estudio':
        # Persona es un estudiante
        content = f"""
        El suscrito, Director del Complejo Educativo Fray Lucas de Zaragoza, hace constar por medio de la presente que:
        
        <b>{nombre}</b>
        
        portador de la cédula de identidad N° <b>{cedula}</b>, 
        cursa actualmente el <b>{grado}</b> en el nivel <b>{nivel}</b>, 
        sección <b>{seccion}</b>.
        
        Constancia que se expide a petición de la parte interesada en la ciudad de Vuelta Larga, 
        a los {fecha_emision}.
        """
    elif certificate_type == 'servicio' or certificate_type == 'work':
        # Persona es un usuario (docente o administrativo)
        content = f"""
        El suscrito, Director del Complejo Educativo Fray Lucas de Zaragoza, hace constar por medio de la presente que:
        
        <b>{nombre}</b>
        
        portador de la cédula de identidad N° <b>{cedula}</b>, 
        se desempeña en esta institución en el cargo de <b>{cargo}</b>, 
        desde el <b>{fecha_ingreso}</b>.
        
        Constancia que se expide a petición de la parte interesada en la ciudad de Vuelta Larga, 
        a los {fecha_emision}.
        """
    elif certificate_type == 'salary':
        # Persona es un usuario (docente o administrativo)
        content = f"""
        El suscrito, Director del Complejo Educativo Fray Lucas de Zaragoza, hace constar por medio de la presente que:
        
        <b>{nombre}</b>
        
        portador de la cédula de identidad N° <b>{cedula}</b>, 
        se desempeña en esta institución en el cargo de <b>{cargo}</b>, 
        con un salario mensual de <b>{salario}</b>.
        
        Constancia que se expide a petición de la parte interesada en la ciudad de Vuelta Larga, 
        a los {fecha_emision}.
        """
    elif certificate_type == 'antiguedad':
        # Persona es un usuario (docente o administrativo)
        content = f"""
        El suscrito, Director del Complejo Educativo Fray Lucas de Zaragoza, hace constar por medio de la presente que:
        
        <b>{nombre}</b>
        
        portador de la cédula de identidad N° <b>{cedula}</b>, 
        ha laborado en esta institución desde el <b>{fecha_ingreso}</b>, 
        acumulando <b>{antiguedad}</b> de antigüedad.
        
        Constancia que se expide a petición de la parte interesada en la ciudad de Vuelta Larga, 
        a los {fecha_emision}.
        """
    else:
        content = f"""
        El suscrito, Director del Complejo Educativo Fray Lucas de Zaragoza, hace constar por medio de la presente que:
        
        <b>{nombre}</b>
        
        portador de la cédula de identidad N° <b>{cedula}</b>, 
        se encuentra vinculado a esta institución.
        
        Constancia que se expide a petición de la parte interesada en la ciudad de Vuelta Larga, 
        a los {fecha_emision}.
        """
    
    story.append(Paragraph(content, normal_style))
    story.append(Spacer(1, inch))
    
    # Firma
    signature_data = [
        ['_________________________', ''],
        ['Director', ''],
        ['Complejo Educativo Fray Lucas de Zaragoza', '']
    ]
    
    signature_table = Table(signature_data, colWidths=[3*inch, 3*inch])
    signature_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'RIGHT'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
    ]))
    
    story.append(signature_table)
    
    doc.build(story)
    return filepath

def generate_academic_performance_pdf():
    """Generate academic performance report PDF"""
    # Get the absolute path to the static directory from the app location
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    upload_dir = os.path.join(base_dir, 'static', 'reports')
    os.makedirs(upload_dir, exist_ok=True)

    filename = f"reporte_rendimiento_academico_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(upload_dir, filename)

    doc = SimpleDocTemplate(filepath, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    # Agregar logo (izquierda)
    logo_path = get_logo_path()
    if os.path.exists(logo_path):
        story.append(Image(logo_path, width=1*inch, height=1*inch, hAlign='LEFT'))
        story.append(Spacer(1, 0.2*inch))

    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=30,
        alignment=1  # Centrado
    )

    story.append(Paragraph("REPORTE DE RENDIMIENTO ACADÉMICO", title_style))
    story.append(Paragraph("Complejo Educativo Fray Lucas de Zaragoza", styles['Normal']))
    story.append(Spacer(1, 0.5*inch))

    # No hay datos de ejemplo
    story.append(Paragraph("No hay datos de rendimiento académico para mostrar.", styles['Normal']))
    story.append(Spacer(1, 0.5*inch))
    story.append(Paragraph(f"Generado el: {datetime.now().strftime('%d/%m/%Y %H:%M')}", styles['Normal']))

    doc.build(story)
    return filepath

def generate_enrollment_pdf():
    """Generate enrollment report PDF"""
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    upload_dir = os.path.join(base_dir, 'static', 'reports')
    os.makedirs(upload_dir, exist_ok=True)

    filename = f"reporte_matricula_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(upload_dir, filename)

    doc = SimpleDocTemplate(filepath, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    # Agregar logo (izquierda)
    logo_path = get_logo_path()
    if os.path.exists(logo_path):
        story.append(Image(logo_path, width=1*inch, height=1*inch, hAlign='LEFT'))
        story.append(Spacer(1, 0.2*inch))

    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=30,
        alignment=1  # Centrado
    )

    story.append(Paragraph("REPORTE DE MATRÍCULA", title_style))
    story.append(Paragraph("Complejo Educativo Fray Lucas de Zaragoza", styles['Normal']))
    story.append(Spacer(1, 0.5*inch))

    # No hay datos de matrícula
    story.append(Paragraph("No hay datos de matrícula para mostrar.", styles['Normal']))
    story.append(Spacer(1, 0.5*inch))
    story.append(Paragraph(f"Generado el: {datetime.now().strftime('%d/%m/%Y %H:%M')}", styles['Normal']))

    doc.build(story)
    return filepath

def generate_attendance_pdf():
    """Generate attendance report PDF"""
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    upload_dir = os.path.join(base_dir, 'static', 'reports')
    os.makedirs(upload_dir, exist_ok=True)

    filename = f"reporte_asistencia_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(upload_dir, filename)

    doc = SimpleDocTemplate(filepath, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    # Agregar logo (izquierda)
    logo_path = get_logo_path()
    if os.path.exists(logo_path):
        story.append(Image(logo_path, width=1*inch, height=1*inch, hAlign='LEFT'))
        story.append(Spacer(1, 0.2*inch))

    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=30,
        alignment=1  # Centrado
    )

    story.append(Paragraph("REPORTE DE ASISTENCIA", title_style))
    story.append(Paragraph("Complejo Educativo Fray Lucas de Zaragoza", styles['Normal']))
    story.append(Spacer(1, 0.5*inch))

    # No hay datos de asistencia
    story.append(Paragraph("No hay datos de asistencia para mostrar.", styles['Normal']))
    story.append(Spacer(1, 0.5*inch))
    story.append(Paragraph(f"Generado el: {datetime.now().strftime('%d/%m/%Y %H:%M')}", styles['Normal']))

    doc.build(story)
    return filepath

def generate_schedule_pdf(user):
    """Generate a PDF schedule for a teacher"""
    # Crear directorio de uploads si no existe
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    upload_dir = os.path.join(base_dir, 'static', 'schedules')
    os.makedirs(upload_dir, exist_ok=True)

    filename = f"horario_{user.username}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(upload_dir, filename)

    doc = SimpleDocTemplate(filepath, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    # Agregar logo
    logo_path = get_logo_path()
    if os.path.exists(logo_path):
        story.append(Image(logo_path, width=1*inch, height=1*inch, hAlign='CENTER'))
        story.append(Spacer(1, 0.2*inch))

    # Título
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=30,
        alignment=1  # Centrado
    )

    story.append(Paragraph("HORARIO DOCENTE", title_style))
    story.append(Paragraph(f"Profesor: {user.first_name} {user.last_name}", styles['Normal']))
    story.append(Spacer(1, 0.5*inch))

    # No hay datos de horario
    story.append(Paragraph("No hay datos de horario para mostrar.", styles['Normal']))
    story.append(Spacer(1, 0.5*inch))
    story.append(Paragraph(f"Generado el: {datetime.now().strftime('%d/%m/%Y %H:%M')}", styles['Normal']))

    doc.build(story)
    return filepath