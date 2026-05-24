import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from inference.detector import predict, predict_live

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'mp4', 'avi', 'mov', 'webm'}


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'conveyor-ai', 'model': 'conveyor-sim-v1'})


@app.route('/api/predict', methods=['POST'])
def predict_endpoint():
    try:
        sensitivity = float(request.form.get('sensitivity', 75))
        source_type = request.form.get('source_type', 'image')

        if 'file' not in request.files:
            result = predict_live(sensitivity)
            return jsonify({'success': True, 'data': result})

        file = request.files['file']
        if file.filename == '':
            return jsonify({'success': False, 'message': 'No file selected'}), 400

        if not allowed_file(file.filename):
            return jsonify({'success': False, 'message': 'Invalid file type'}), 400

        filename = secure_filename(file.filename)
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)

        if file.mimetype and file.mimetype.startswith('video'):
            source_type = 'video'

        result = predict(filepath, source_type, sensitivity)

        return jsonify({'success': True, 'data': result})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/predict/live', methods=['POST'])
def predict_live_endpoint():
    try:
        data = request.get_json(silent=True) or {}
        sensitivity = float(data.get('sensitivity', 75))
        result = predict_live(sensitivity)
        return jsonify({'success': True, 'data': result})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=os.environ.get('FLASK_DEBUG', '0') == '1')
