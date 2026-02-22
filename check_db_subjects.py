#!/usr/bin/env python3
from app import create_app
from app.models.subject import Subject

app = create_app()
with app.app_context():
    subjects = Subject.query.all()
    print('Materias en la base de datos:')
    print('-' * 50)
    for subject in subjects:
        print(f'Nombre: {subject.name}')
        print(f'Grado: {repr(subject.grade)}')
        print(f'Nivel: {repr(subject.level)}')
        print('-' * 50)
    print(f'Total de materias: {len(subjects)}')

    # Verificar grados únicos
    unique_grades = set()
    unique_levels = set()
    for subject in subjects:
        unique_grades.add(subject.grade)
        unique_levels.add(subject.level)
    print(f'\nGrados únicos: {sorted(list(unique_grades))}')
    print(f'Niveles únicos: {sorted(list(unique_levels))}')
