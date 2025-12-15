// Конфигурация - замените на ваш URL Render
const API_BASE_URL = 'https://uml-process-extractor.onrender.com'; 

// Sample texts
const SAMPLES = {
    test1: `The customer submits a refund request, the support agent reviews the request
and if the request is valid, the finance department approves the refund, the system processes the payment, the customer receives a confirmation email
else the support agent informs the customer.`,

    test2: `When a new order is placed, the sales representative verifies the order details.
If the order is correct, the warehouse prepares the shipment and the shipping department delivers the package.
The customer receives the package and confirms receipt. Otherwise, the sales representative contacts the customer.`,

    test3: `The patient arrives at the hospital and checks in at reception.
The nurse performs initial assessment and if urgent, the doctor provides immediate care.
Otherwise, the patient waits for scheduled appointment. After treatment, the billing department processes insurance.`
};

document.addEventListener('DOMContentLoaded', function() {
    const textInput = document.getElementById('text-input');
    const processBtn = document.getElementById('process-btn');
    const sampleBtns = document.querySelectorAll('.btn-secondary[data-text]');
    const loading = document.getElementById('loading');
    const results = document.getElementById('results');

    // Load samples
    sampleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const sampleKey = btn.getAttribute('data-text');
            textInput.value = SAMPLES[sampleKey] || '';
        });
    });

    // Process text
    processBtn.addEventListener('click', async () => {
        const text = textInput.value.trim();
        if (!text) return alert('Please enter some text');

        loading.classList.remove('hidden');
        results.classList.add('hidden');

        try {
            const response = await fetch(`${API_BASE_URL}/process`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text })
            });

            if (!response.ok) throw new Error('Server error');

            const data = await response.json();
            displayResults(data);
            
        } catch (error) {
            alert('Error: ' + error.message);
            loading.classList.add('hidden');
        }
    });

    function displayResults(data) {
        // Entity highlighting
        document.getElementById('entities').innerHTML = data.entities_html;
        
        // BPMN Diagram
        document.getElementById('plantuml').innerHTML = `
            <div class="plantuml-container">
                <h3>PlantUML Code:</h3>
                <pre>${data.plantuml_code}</pre>
                <a href="${data.plantuml_url}" target="_blank" class="btn-small">View Diagram</a>
            </div>
        `;
        
        // Heatmap
        document.getElementById('heatmap').innerHTML = data.heatmap_html;
        
        // Sankey
        document.getElementById('sankey').innerHTML = data.sankey_html;
        
        // Show results
        results.classList.remove('hidden');
        loading.classList.add('hidden');
    }
});