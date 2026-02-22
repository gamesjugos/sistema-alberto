from app import create_app, db
from app.models.subject import Subject, student_subjects
from app.models.grade import Grade
from app.models.attendance import Attendance

def delete_secondary_subjects():
    app = create_app()

    with app.app_context():
        # Grados de secundaria
        secondary_grades = ['1er-año', '2do-año', '3er-año', '4to-año', '5to-año', '6to-año']

        # Encontrar IDs de materias de secundaria
        subject_ids = db.session.query(Subject.id).filter(Subject.grade.in_(secondary_grades)).all()
        subject_ids = [s[0] for s in subject_ids]

        if not subject_ids:
            print("No se encontraron materias de secundaria para eliminar.")
            return

        print(f"Eliminando datos relacionados con {len(subject_ids)} materias de secundaria...")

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
        print("Materias de secundaria y sus datos relacionados eliminados exitosamente.")

if __name__ == '__main__':
    delete_secondary_subjects()