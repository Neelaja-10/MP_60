from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
from datetime import datetime, timedelta
from functools import wraps

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-super-secret-key-change-in-production-2026'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///lab_inventory.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ✅ FIXED CORS - PUBLIC ROUTES DON'T NEED TOKEN
CORS(app, resources={r"/*": {"origins": "*", "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"], "allow_headers": ["Content-Type", "Authorization"]}})

# Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(120), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(20), default='student')

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class Lab(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)

class Item(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(100))
    quantity = db.Column(db.Integer, default=1)
    available = db.Column(db.Integer, default=1)
    lab_id = db.Column(db.Integer, db.ForeignKey('lab.id'), nullable=False)

class Booking(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    item_id = db.Column(db.Integer, db.ForeignKey('item.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    action = db.Column(db.String(20), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# ✅ FIXED JWT - Skip OPTIONS requests
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if request.method == 'OPTIONS':
            return '', 200
        
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers.get('Authorization')
            if auth_header and auth_header.startswith('Bearer '):
                try:
                    token = auth_header.split(" ")[1]
                except:
                    pass
        
        if not token:
            return jsonify({'error': 'Token required!'}), 401
        
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
            if not current_user:
                return jsonify({'error': 'User not found!'}), 401
        except:
            return jsonify({'error': 'Token invalid!'}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated

# PUBLIC ROUTES (NO TOKEN)
@app.route('/api/health', methods=['GET', 'OPTIONS'])
def health_check():
    if request.method == 'OPTIONS': return '', 200
    return jsonify({'status': 'OK', 'db': 'connected'})
@app.route('/api/setup', methods=['POST', 'OPTIONS'])
def setup_database():
    if request.method == 'OPTIONS': return '', 200
    
    with app.app_context():
        db.create_all()
        
        if not User.query.first():
            # Create ALL 3 users
            admin = User(username='admin', password_hash=generate_password_hash('admin'), name='Admin User', role='admin')
            student = User(username='student1', password_hash=generate_password_hash('pass123'), name='Student One', role='student')
            teacher = User(username='teacher1', password_hash=generate_password_hash('pass123'), name='Teacher One', role='teacher')
            db.session.add_all([admin, student, teacher])
            
            # Create labs
            chemistry = Lab(name='Chemistry Lab')
            physics = Lab(name='Physics Lab')
            db.session.add_all([chemistry, physics])
            
            db.session.commit()
            return jsonify({'message': '✅ Database setup complete! All users created'})
    
    return jsonify({'message': 'Database already setup'})

@app.route('/api/login', methods=['POST', 'OPTIONS'])
@app.route('/api/auth/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS': return '', 200
    
    try:
        data = request.get_json()
        user = User.query.filter_by(username=data.get('username')).first()
        if user and user.check_password(data.get('password')):
            token = jwt.encode({
                'user_id': user.id, 'role': user.role,
                'exp': datetime.utcnow() + timedelta(hours=24)
            }, app.config['SECRET_KEY'], algorithm="HS256")
            return jsonify({
                'token': token.decode('utf-8') if isinstance(token, bytes) else token,
                'user': {'id': user.id, 'username': user.username, 'role': user.role, 'name': user.name}
            })
    except:
        pass
    return jsonify({'error': 'Invalid credentials'}), 401

# PROTECTED ROUTES
@app.route('/api/labs', methods=['GET', 'OPTIONS'])
@token_required
def get_labs(current_user):
    labs = Lab.query.all()
    return jsonify([{'id': l.id, 'name': l.name} for l in labs])

@app.route('/api/labs/<int:lab_id>/items', methods=['GET', 'OPTIONS'])
@token_required
def get_lab_items(current_user, lab_id):
    items = Item.query.filter_by(lab_id=lab_id).all()
    return jsonify([{
        'id': i.id, 'name': i.name, 'category': i.category or '',
        'quantity': i.quantity, 'available': i.available
    } for i in items])

# ✅ FIXED ITEM CREATE - CHECK LAB EXISTS FIRST
@app.route('/api/items', methods=['POST', 'OPTIONS'])
@token_required
def create_item(current_user):
    if request.method == 'OPTIONS': return '', 200
    if current_user.role != 'admin': return jsonify({'error': 'Admin only'}), 403
    
    try:
        data = request.get_json()
        print(f"📦 CREATE: {data}")
        
        # ✅ CHECK LAB EXISTS
        lab = Lab.query.get(data['lab_id'])
        if not lab:
            return jsonify({'error': 'Lab not found'}), 400
        
        item = Item(
            name=data['name'],
            category=data.get('category', ''),
            quantity=int(data['quantity']),
            available=int(data['available']),
            lab_id=int(data['lab_id'])
        )
        
        db.session.add(item)
        db.session.commit()
        print(f"✅ CREATED Item ID: {item.id}")
        return jsonify({'message': 'Item created', 'id': item.id}), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ CREATE ERROR: {str(e)}")
        return jsonify({'error': str(e)}), 400

@app.route('/api/items/<int:item_id>', methods=['PUT', 'OPTIONS'])
@token_required
def update_item(current_user, item_id):
    if request.method == 'OPTIONS': return '', 200
    if current_user.role != 'admin': return jsonify({'error': 'Admin only'}), 403
    
    try:
        item = Item.query.get_or_404(item_id)
        data = request.get_json()
        print(f"✏️ UPDATE: {data}")
        
        item.name = data['name']
        item.category = data.get('category', '')
        item.quantity = int(data['quantity'])
        item.available = min(int(data['available']), item.quantity)
        
        db.session.commit()
        print(f"✅ UPDATED Item {item_id}")
        return jsonify({'message': 'Item updated'})
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ UPDATE ERROR: {str(e)}")
        return jsonify({'error': str(e)}), 400

@app.route('/api/items/<int:item_id>', methods=['DELETE', 'OPTIONS'])
@token_required
def delete_item(current_user, item_id):
    if request.method == 'OPTIONS': return '', 200
    if current_user.role != 'admin': return jsonify({'error': 'Admin only'}), 403
    
    try:
        item = Item.query.get_or_404(item_id)
        db.session.delete(item)
        db.session.commit()
        return jsonify({'message': 'Item deleted'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400



# ✅ ADD THIS NEW PROTECTED ROUTE:
@app.route('/api/borrow', methods=['POST', 'OPTIONS'])
@token_required
def borrow_item(current_user):
    if request.method == 'OPTIONS': return '', 200
    
    # 🔒 STUDENTS BLOCKED - ADMIN ONLY
    if current_user.role != 'admin':
        return jsonify({
            'error': '🔒 Students cannot borrow directly. Use QR Scanner request system or ask Admin approval.'
        }), 403
    
    data = request.get_json()
    item_id = data.get('item_id')
    lab_id = data.get('lab_id')
    
    item = Item.query.filter_by(id=item_id, lab_id=lab_id).first()
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    
    if item.available <= 0:
        return jsonify({'error': 'No items available'}), 400
    
    # Decrease counter
    item.available -= 1
    booking = Booking(item_id=item.id, user_id=current_user.id, action='borrow')
    db.session.add(booking)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'message': f'Borrowed {item.name} (Available: {item.available})'
    })

# INIT DATABASE
@app.cli.command('init-db')
def init_db():
    with app.app_context():
        db.create_all()
        
        if not User.query.first():
            admin = User(username='admin', password_hash=generate_password_hash('admin'), name='Admin', role='admin')
            student = User(username='student1', password_hash=generate_password_hash('pass123'), name='Student', role='student')
            db.session.add_all([admin, student])
            
            chemistry = Lab(name='Chemistry Lab')
            physics = Lab(name='Physics Lab')
            db.session.add_all([chemistry, physics])
            
            db.session.commit()
            print("✅ CREATED: admin/admin, student1/pass123, Chemistry & Physics Labs")

@app.route('/api/debug/users', methods=['GET'])
def debug_users():
    users = User.query.all()
    return jsonify([{'id': u.id, 'username': u.username, 'role': u.role} for u in users])

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        print("🚀 Backend: http://192.168.0.108:5000")
        print("✅ Health: http://192.168.0.108:5000/api/health")
        print("🔧 Login: admin/admin")
    app.run(debug=True, host='0.0.0.0', port=5000)
