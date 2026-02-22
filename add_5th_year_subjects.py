from app import create_app, db
from app.models.subject import Subject

def add_5th_year_subjects():
    app = create_app()
    with app.app_context():
        # Materias de 5to año de secundaria
        subjects = [
            "Castellano",
            "Inglés y Otras Lenguas Extranjeras",
            "Matemática",
            "Educación Física",
            "Física",
            "Química",
            "Biología",
            "Ciencias de la Tierra",
            "Geografía, Historia y Ciudadanía",
            "Formación para la Soberanía Nacional",
            "Orientación y Convivencia",
            "Grupo de Creación, Recreación y Producción"
        ]

        # Año y nivel
        grade = "5to-año"
        level = "secundaria"

        for subject_name in subjects:
            # Verificar si la materia ya existe
            existing_subject = Subject.query.filter_by(
                name=subject_name,
                grade=grade,
                level=level
            ).first()

            if not existing_subject:
                # Crear código de materia (acrónimo de 3 letras)
                code = "".join(word[0].upper() for word in subject_name.split())[:3] + "-5S"
                
                # Agregar materia
                subject = Subject(
                    code=code,
                    name=subject_name,
                    grade=grade,
                    level=level,
                    weekly_hours=5,
                    is_active=True,
                    description=f"Materia de {subject_name} para 5to año de secundaria"
                )

                db.session.add(subject)
                print(f"Agregada: {subject_name} ({code})")
            else:
                print(f"Ya existe: {subject_name}")

        db.session.commit()
        print("Materias de 5to año de secundaria agregadas correctamente")

if __name__ == "__main__":
    add_5th_year_subjects()
