from flask import Flask, jsonify, request, send_from_directory, render_template
import os
import json
from rag_engine import RAGEngine

app = Flask(__name__, static_folder='static', template_folder='templates')

# Initialize RAG Engine
DATA_PATH = os.path.join(os.path.dirname(__file__), 'data', 'menu_data.json')
rag_engine = RAGEngine(DATA_PATH)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/menu')
def get_menu():
    try:
        with open(DATA_PATH, 'r') as f:
            data = json.load(f)
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    user_query = data.get('query', '')
    if not user_query:
        return jsonify({"response": "Please ask me something about the food!"})
    
    response = rag_engine.query(user_query)
    return jsonify({"response": response})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
