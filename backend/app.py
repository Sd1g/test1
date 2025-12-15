from flask import Flask, request, jsonify
from flask_cors import CORS
from backend import bpmn_extractor, resource_analyzer
import os

app = Flask(__name__)
CORS(app)  # Разрешаем запросы с GitHub Pages

SAMPLE_TEXTS = {
    "test1": """The customer submits a refund request, the support agent reviews the request
and if the request is valid, the finance department approves the refund, the system processes the payment, the customer receives a confirmation email
else the support agent informs the customer.""",
    
    "test2": """When a new order is placed, the sales representative verifies the order details.
If the order is correct, the warehouse prepares the shipment and the shipping department delivers the package.
The customer receives the package and confirms receipt. Otherwise, the sales representative contacts the customer.""",
    
    "test3": """The patient arrives at the hospital and checks in at reception.
The nurse performs initial assessment and if urgent, the doctor provides immediate care.
Otherwise, the patient waits for scheduled appointment. After treatment, the billing department processes insurance."""
}

@app.route('/')
def home():
    return jsonify({"status": "UML Process Extractor API"})

@app.route('/process', methods=['POST', 'OPTIONS'])
def process_text():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.json
        text = data.get('text', '').strip()
        
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
        # Process the text
        result = bpmn_extractor.build_bpmn(text)
        structure = result["structure"]
        
        # Generate visualizations
        heatmap_html = resource_analyzer.visualize_heatmap(structure)
        sankey_html = resource_analyzer.visualize_sankey(structure)
        
        return jsonify({
            'success': True,
            'entities_html': result['entities_html'],
            'plantuml_code': result['plantuml'],
            'plantuml_url': result['url'],
            'heatmap_html': heatmap_html,
            'sankey_html': sankey_html
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/samples', methods=['GET'])
def get_samples():
    return jsonify(SAMPLE_TEXTS)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port)