from app import app, db, User, Lab
from werkzeug.security import generate_password_hash

with app.app_context():
    db.create_all()
    
    if not User.query.first():
        # CREATE ALL USERS
        admin = User(username='admin', password_hash=generate_password_hash('admin'), name='Admin', role='admin')
        student = User(username='student1', password_hash=generate_password_hash('pass123'), name='Student', role='student')
        teacher = User(username='teacher1', password_hash=generate_password_hash('pass123'), name='Teacher', role='teacher')
        
        chemistry = Lab(name='Chemistry Lab')
        physics = Lab(name='Physics Lab')
        
        db.session.add_all([admin, student, teacher, chemistry, physics])
        db.session.commit()
        print("✅ ALL USERS CREATED!")
        print("👑 admin/admin")
        print("🎓 student1/pass123") 
        print("👨‍🏫 teacher1/pass123")
    else:
        print("👥 Users already exist")
