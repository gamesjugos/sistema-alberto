#!/usr/bin/env python3
from app import create_app, db
from app.models.subject import Subject

app = create_app()
with app.app_context():
    # Normalizar todos los grados a formato "Xer-año"
    subjects = Subject.query.all()
    fixed_count = 0
    
    for subject in subjects:
        current_grade = subject.grade
        if current_grade == '1er':
            subject.grade = '1er-año'
            fixed_count += 1
        # Verificar otros formatos incorrectos
        elif 'a�o' in current_grade:
            # Corregir encoding de "año"
            subject.grade = current_grade.replace('a�o', 'año')
            fixed_count += 1
            
    db.session.commit()
    print(f"Se corrigieron {fixed_count} materias")
    
    # Verificar los cambios
    print("\nMaterias después de la corrección:")
    print('-' * 50)
    unique_grades = set()
    for subject in Subject.query.all():
        unique_grades.add(subject.grade)
        print(f"{subject.name}: {repr(subject.grade)}")
    print(f'\nGrados únicos: {sorted(list(unique_grades))}')
