from app import create_app, db
from app.models.user import User
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.subject import Subject

app = create_app()

@app.shell_context_processor
def make_shell_context():
    return {
        'db': db,
        'User': User,
        'Student': Student,
        'Teacher': Teacher,
        'Subject': Subject
    }

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)