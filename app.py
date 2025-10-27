from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS  # ✅ Import CORS

app = Flask(__name__)
CORS(app)  # ✅ Enable CORS for all routes (required for React connection)

# ---------------- Database Configuration ----------------
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:root@localhost:5432/Taskmanager_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ---------------- Models ----------------
class Task(db.Model):
    __tablename__ = 'taskmanager'  # Table name
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.String(500), nullable=False)

with app.app_context():
    db.create_all()

# ---------------- Routes ----------------

# 1️⃣ Add Task (form-data)
@app.route('/tasks', methods=['POST'])
def add_task():
    title = request.form.get('title')
    description = request.form.get('description')

    if not title or not description:
        return jsonify({'error': 'Title and description required'}), 400

    task = Task(title=title, description=description)
    db.session.add(task)
    db.session.commit()
    return jsonify({'message': 'Task added', 'task_id': task.id}), 201

# 2️⃣ View All Tasks
@app.route('/tasks', methods=['GET'])
def view_tasks():
    tasks = Task.query.all()
    result = [{'id': t.id, 'title': t.title, 'description': t.description} for t in tasks]
    return jsonify(result), 200

# 3️⃣ Get Single Task by ID (form-data)
@app.route('/tasks/single', methods=['POST'])
def get_task():
    task_id = request.form.get('task_id')
    if not task_id:
        return jsonify({'error': 'task_id required'}), 400

    task = Task.query.get(task_id)
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    return jsonify({'id': task.id, 'title': task.title, 'description': task.description}), 200

# 4️⃣ Update Task (form-data)
@app.route('/tasks/update', methods=['POST'])
def update_task():
    task_id = request.form.get('task_id')
    task = Task.query.get(task_id)
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    title = request.form.get('title')
    description = request.form.get('description')

    if title:
        task.title = title
    if description:
        task.description = description

    db.session.commit()
    return jsonify({'message': 'Task updated'}), 200

# 5️⃣ Delete Task (form-data)
@app.route('/tasks/delete', methods=['POST'])
def delete_task():
    task_id = request.form.get('task_id')
    task = Task.query.get(task_id)
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted'}), 200

# 6️⃣ Search Task by Title (form-data)
@app.route('/tasks/search', methods=['POST'])
def search_task():
    title = request.form.get('title')
    if not title:
        return jsonify({'error': 'Title is required for search'}), 400

    tasks = Task.query.filter(Task.title.ilike(f"%{title}%")).all()
    if not tasks:
        return jsonify({'message': 'No tasks found'}), 404

    result = [{'id': t.id, 'title': t.title, 'description': t.description} for t in tasks]
    return jsonify(result), 200

# ---------------- Run App ----------------
if __name__ == '__main__':
    app.run(debug=True)
