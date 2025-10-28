from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

# ---------------- App Setup ----------------
app = Flask(__name__)
CORS(app)  # ✅ Enable CORS for React connection

# ---------------- Database Configuration ----------------
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:root@localhost:5432/EmployeeManager_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ---------------- Model ----------------
class Employee(db.Model):
    __tablename__ = 'employees'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    position = db.Column(db.String(100), nullable=False)

# Create table if not exists
with app.app_context():
    db.create_all()

# ---------------- Routes ----------------

# 1️⃣ Add Employee (form-data)
@app.route('/employees', methods=['POST'])
def add_employee():
    name = request.form.get('name')
    email = request.form.get('email')
    position = request.form.get('position')

    if not name or not email or not position:
        return jsonify({'error': 'All fields are required'}), 400

    # Check for duplicate email
    if Employee.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already exists'}), 400

    employee = Employee(name=name, email=email, position=position)
    db.session.add(employee)
    db.session.commit()

    return jsonify({'message': 'Employee added', 'employee_id': employee.id}), 201


# 2️⃣ View All Employees
@app.route('/employees', methods=['GET'])
def view_employees():
    employees = Employee.query.all()
    result = [{'id': e.id, 'name': e.name, 'email': e.email, 'position': e.position} for e in employees]
    return jsonify(result), 200


# 3️⃣ Get Single Employee by ID (form-data)
@app.route('/employees/single', methods=['POST'])
def get_employee():
    emp_id = request.form.get('employee_id')
    if not emp_id:
        return jsonify({'error': 'employee_id required'}), 400

    employee = Employee.query.get(emp_id)
    if not employee:
        return jsonify({'error': 'Employee not found'}), 404

    return jsonify({
        'id': employee.id,
        'name': employee.name,
        'email': employee.email,
        'position': employee.position
    }), 200


# 4️⃣ Update Employee (form-data)
@app.route('/employees/update', methods=['POST'])
def update_employee():
    emp_id = request.form.get('employee_id')
    employee = Employee.query.get(emp_id)
    if not employee:
        return jsonify({'error': 'Employee not found'}), 404

    name = request.form.get('name')
    email = request.form.get('email')
    position = request.form.get('position')

    if name:
        employee.name = name
    if email:
        # Prevent duplicate email
        if Employee.query.filter(Employee.email == email, Employee.id != emp_id).first():
            return jsonify({'error': 'Email already taken'}), 400
        employee.email = email
    if position:
        employee.position = position

    db.session.commit()
    return jsonify({'message': 'Employee updated'}), 200


# 5️⃣ Delete Employee (form-data)
@app.route('/employees/delete', methods=['POST'])
def delete_employee():
    emp_id = request.form.get('employee_id')
    employee = Employee.query.get(emp_id)
    if not employee:
        return jsonify({'error': 'Employee not found'}), 404

    db.session.delete(employee)
    db.session.commit()
    return jsonify({'message': 'Employee deleted'}), 200


# 6️⃣ Search Employee by Name (form-data)
@app.route('/employees/search', methods=['POST'])
def search_employee():
    name = request.form.get('name')
    if not name:
        return jsonify({'error': 'Name is required for search'}), 400

    employees = Employee.query.filter(Employee.name.ilike(f"%{name}%")).all()
    if not employees:
        return jsonify({'message': 'No employees found'}), 404

    result = [{'id': e.id, 'name': e.name, 'email': e.email, 'position': e.position} for e in employees]
    return jsonify(result), 200


# ---------------- Run App ----------------
if __name__ == '__main__':
    app.run(debug=True)
