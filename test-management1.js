
// Global data
let tests = [];
let currentTest = { name: '', category: '', analytes: [], ranges: [] };
let currentAnalyte = null;

// Initialize on page load
function init() {
    loadTests();
    displayTests();
}

// Load tests from localStorage
function loadTests() {
    const savedTests = localStorage.getItem('tests');
    if (savedTests) {
        tests = JSON.parse(savedTests);
    } else {
        tests = [
            {
                id: 'TST0001',
                name: 'Complete Blood Count',
                category: 'hematology',
                analytes: [{ name: 'Hemoglobin', unit: 'g/dL' }],
                ranges: [{ name: 'Adult', min: 12, max: 16, unit: 'g/dL', analyte: 'Hemoglobin' }]
            }
        ];
        saveTests();
    }
}

// Save tests to localStorage
function saveTests() {
    localStorage.setItem('tests', JSON.stringify(tests));
}

// Display tests in table
function displayTests() {
    const tbody = document.getElementById('tests-table-body');
    if (!tbody) return;
    tbody.innerHTML = tests.map(test => `
        <tr>
            <td>${test.name}</td>
            <td>${test.category}</td>
            <td>${test.analytes.length}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewTest('${test.id}')">View</button>
                <button class="btn btn-sm btn-danger" onclick="deleteTest('${test.id}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Open test modal
function openTestModal() {
    currentTest = { name: '', category: '', analytes: [], ranges: [] };
    currentAnalyte = null;
    const form = document.getElementById('testForm');
    if (form) form.reset();
    document.getElementById('analytes-list').innerHTML = '';
    document.getElementById('ranges-list').innerHTML = '';
    document.getElementById('analyte-select').innerHTML = '<option value="">Select Analyte</option>';
    const modal = new bootstrap.Modal(document.getElementById('testModal'));
    modal.show();
}

// Add analyte
function addAnalyte() {
    const name = document.getElementById('analyte-name').value.trim();
    const unit = document.getElementById('analyte-unit').value.trim();
    if (!name) {
        showNotification('Enter analyte name', 'danger');
        return;
    }
    if (currentTest.analytes.some(a => a.name.toLowerCase() === name.toLowerCase())) {
        showNotification('Analyte already exists', 'danger');
        return;
    }
    currentAnalyte = { name, unit };
    currentTest.analytes.push(currentAnalyte);
    addAnalyteToList(name, unit);
    updateAnalyteDropdown();
    document.getElementById('analyte-select').value = name;
    document.getElementById('range-unit').value = unit || '';
    document.getElementById('analyte-name').value = '';
    document.getElementById('analyte-unit').value = '';
    showNotification('Analyte added. Add ranges.', 'info');
}

// Add analyte to list display
function addAnalyteToList(name, unit) {
    const list = document.getElementById('analytes-list');
    if (!list) return;
    const item = document.createElement('div');
    item.className = 'analyte-item';
    item.innerHTML = `
        <div class="analyte-info">
            <div class="analyte-name">${name}</div>
            <div class="analyte-unit">${unit || 'N/A'}</div>
        </div>
        <button class="btn btn-sm btn-danger" onclick="removeAnalyte(this)">Delete</button>
    `;
    list.appendChild(item);
}

// Update analyte dropdown
function updateAnalyteDropdown() {
    const select = document.getElementById('analyte-select');
    if (!select) return;
    select.innerHTML = '<option value="">Select Analyte</option>' + 
        currentTest.analytes.map(a => `<option value="${a.name}">${a.name}</option>`).join('');
    updateRangesList();
}

// Update ranges list for selected analyte
function updateRangesList() {
    const select = document.getElementById('analyte-select');
    const list = document.getElementById('ranges-list');
    if (!select || !list) return;
    const analyte = select.value;
    list.innerHTML = currentTest.ranges
        .filter(r => r.analyte === analyte)
        .map(r => `
            <div class="range-item">
                <div class="range-info">
                    <div class="range-name">${r.name}</div>
                    <div class="range-values">${r.min} - ${r.max} ${r.unit}</div>
                </div>
                <button class="btn btn-sm btn-danger" onclick="removeRange(this)">Delete</button>
            </div>
        `).join('');
}

// Add reference range
function addRange() {
    const analyte = document.getElementById('analyte-select').value;
    const name = document.getElementById('range-name').value.trim();
    const min = parseFloat(document.getElementById('range-min').value);
    const max = parseFloat(document.getElementById('range-max').value);
    const unit = document.getElementById('range-unit').value.trim();
    if (!analyte) {
        showNotification('Select an analyte', 'danger');
        return;
    }
    if (!name || isNaN(min) || isNaN(max) || !unit || min >= max) {
        showNotification('Enter valid range details', 'danger');
        return;
    }
    currentTest.ranges.push({ name, min, max, unit, analyte });
    updateRangesList();
    document.getElementById('range-name').value = '';
    document.getElementById('range-min').value = '';
    document.getElementById('range-max').value = '';
    showNotification('Range added', 'success');
}

// Remove analyte
function removeAnalyte(button) {
    const name = button.parentElement.querySelector('.analyte-name').textContent;
    currentTest.analytes = currentTest.analytes.filter(a => a.name !== name);
    currentTest.ranges = currentTest.ranges.filter(r => r.analyte !== name);
    button.parentElement.remove();
    updateAnalyteDropdown();
    showNotification('Analyte removed', 'success');
}

// Remove range
function removeRange(button) {
    const name = button.parentElement.querySelector('.range-name').textContent;
    const analyte = document.getElementById('analyte-select').value;
    currentTest.ranges = currentTest.ranges.filter(r => !(r.name === name && r.analyte === analyte));
    updateRangesList();
    showNotification('Range removed', 'success');
}

// Save analyte
function saveAnalyte() {
    if (!currentAnalyte) {
        showNotification('No analyte to save', 'danger');
        return;
    }
    currentAnalyte = null;
    clearAnalyte();
    showNotification('Analyte saved. Add another or save test.', 'success');
}

// Clear analyte inputs
function clearAnalyte() {
    document.getElementById('analyte-name').value = '';
    document.getElementById('analyte-unit').value = '';
    document.getElementById('range-name').value = '';
    document.getElementById('range-min').value = '';
    document.getElementById('range-max').value = '';
    document.getElementById('range-unit').value = '';
    document.getElementById('analyte-select').value = '';
    currentAnalyte = null;
    updateRangesList();
    showNotification('Inputs cleared', 'success');
}

// Save test
function saveTest() {
    const form = document.getElementById('testForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        showNotification('Fill all required fields', 'danger');
        return;
    }
    if (currentTest.analytes.length === 0) {
        showNotification('Add at least one analyte', 'danger');
        return;
    }
    currentTest.id = `TST${(tests.length + 1).toString().padStart(4, '0')}`;
    currentTest.name = document.getElementById('test-name').value;
    currentTest.category = document.getElementById('test-category').value;
    tests.push(currentTest);
    saveTests();
    displayTests();
    const modal = bootstrap.Modal.getInstance(document.getElementById('testModal'));
    modal.hide();
    showNotification('Test saved!', 'success');
}

// View test
function viewTest(id) {
    const test = tests.find(t => t.id === id);
    if (!test) return;
    alert(`Test: ${test.name}\nCategory: ${test.category}\nAnalytes:\n${test.analytes.map(a => 
        `${a.name} (${a.unit || 'N/A'}): ${test.ranges.filter(r => r.analyte === a.name)
            .map(r => `${r.name}: ${r.min}-${r.max} ${r.unit}`).join(', ') || 'No ranges'}`
    ).join('\n')}`);
}

// Delete test
function deleteTest(id) {
    if (!confirm('Delete this test?')) return;
    tests = tests.filter(t => t.id !== id);
    saveTests();
    displayTests();
    showNotification('Test deleted', 'success');
}

// Show notification
function showNotification(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `${message}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
    document.body.appendChild(alert);
    setTimeout(() => alert.remove(), 3000);
}

// Initialize and expose functions
document.addEventListener('DOMContentLoaded', init);
window.openTestModal = openTestModal;
window.addAnalyte = addAnalyte;
window.addRange = addRange;
window.saveAnalyte = saveAnalyte;
window.clearAnalyte = clearAnalyte;
window.saveTest = saveTest;
window.viewTest = viewTest;
window.deleteTest = deleteTest;
window.removeAnalyte = removeAnalyte;
window.removeRange = removeRange;