from app import create_app, db
from app.models.subject import Subject, student_subjects
from app.models.grade import Grade
from app.models.attendance import Attendance

def delete_old_subjects():
    app = create_app()

    with app.app_context():
        # Definir los códigos de las nuevas materias que se deben mantener (empiezan con MT)
        keep_codes = ['MT1', 'MT2']

        # Encontrar IDs de materias viejas (códigos que no empiecen por MT)
        subject_ids = []
        all_subjects = Subject.query.all()
        for subject in all_subjects:
            if not any(subject.code.startswith(code) for code in keep_codes):
                subject_ids.append(subject.id)

        if not subject_ids:
            print("No se encontraron materias viejas para eliminar.")
            return

        print(f"Eliminando datos relacionados con {len(subject_ids)} materias viejas...")

        # Eliminar de student_subjects
        db.session.execute(
            student_subjects.delete().where(student_subjects.c.subject_id.in_(subject_ids))
        )

        # Eliminar grades
        Grade.query.filter(Grade.subject_id.in_(subject_ids)).delete(synchronize_session=False)

        # Eliminar attendance
        Attendance.query.filter(Attendance.subject_id.in_(subject_ids)).delete(synchronize_session=False)

        # Eliminar las materias
        Subject.query.filter(Subject.id.in_(subject_ids)).delete(synchronize_session=False)

        db.session.commit()
        print("Materias viejas y sus datos relacionados eliminados exitosamente.")

        # Verificar el estado final
        remaining_subjects = Subject.query.all()
        print(f"\nMaterias que quedaron: {len(remaining_subjects)}")
        for subject in remaining_subjects:
            print(f"- {subject.name} (Grado: {subject.grade}, Código: {subject.code})")

if __name__ == '__main__':
    delete_old_subjects()
