
// Test Management System JavaScript
// Global variables
let testManagementData = {
    tests: [],
    categories: [],
    currentTest: null,
    isEditing: false,
    currentFilter: 'all',
    searchTerm: '',
    currentAnalyte: null
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadTestData();
    loadCategories();
    updateStatistics();
    displayTests();
    displayRecentTests();
    setupEventListeners();
});

// Load test data from localStorage
function loadTestData() {
    const savedTests = localStorage.getItem('limsTests');
    if (savedTests) {
        testManagementData.tests = JSON.parse(savedTests);
    } else {
        initializeSampleData();
    }
}

// Load categories from localStorage
function loadCategories() {
    const savedCategories = localStorage.getItem('limsCategories');
    if (savedCategories) {
        testManagementData.categories = JSON.parse(savedCategories);
    } else {
        testManagementData.categories = [
            { id: 'hematology', name: 'Hematology', description: 'Blood and blood-forming tissues' },
            { id: 'chemistry', name: 'Clinical Chemistry', description: 'Chemical analysis of body fluids' },
            { id: 'microbiology', name: 'Microbiology', description: 'Study of microorganisms' },
            { id: 'immunology', name: 'Immunology', description: 'Immune system analysis' },
            { id: 'pathology', name: 'Pathology', description: 'Disease diagnosis' },
            { id: 'molecular', name: 'Molecular Diagnostics', description: 'Genetic and molecular analysis' }
        ];
        saveCategories();
    }
    updateCategoryDropdown();
}

// Initialize sample data
function initializeSampleData() {
    testManagementData.tests = [
        {
            id: 'CBC001',
            code: 'HEMCOBL001',
            name: 'Complete Blood Count',
            category: 'hematology',
            description: 'Comprehensive blood analysis including red and white blood cells',
            price: 50.00,
            subAnalytes: [
                { name: 'Hemoglobin', unit: 'g/dL' },
                { name: 'Hematocrit', unit: '%' },
                { name: 'White Blood Cells', unit: 'cells/μL' }
            ],
            referenceRanges: [
                { category: 'general', name: 'Adult', min: 12.0, max: 16.0, unit: 'g/dL', analyte: 'Hemoglobin', type: 'quantitative' },
                { category: 'age', name: 'Pediatric (2-12)', min: 11.0, max: 15.0, unit: 'g/dL', analyte: 'Hemoglobin', type: 'quantitative' },
                { category: 'gender', name: 'Adult Male', min: 13.0, max: 17.0, unit: 'g/dL', analyte: 'Hemoglobin', type: 'quantitative' },
                { category: 'gender', name: 'Adult Female', min: 12.0, max: 16.0, unit: 'g/dL', analyte: 'Hemoglobin', type: 'quantitative' },
                { category: 'general', name: 'Adult', min: 36.0, max: 46.0, unit: '%', analyte: 'Hematocrit', type: 'quantitative' },
                { category: 'general', name: 'Adult', min: 4000, max: 11000, unit: 'cells/μL', analyte: 'White Blood Cells', type: 'quantitative' }
            ],
            sampleRequirements: {
                type: 'blood',
                volume: 2.0,
                requirements: 'Fasting not required'
            },
            qualityControl: {
                frequency: 'daily',
                criticalValues: '<8.0 or >20.0 g/dL'
            },
            status: 'active',
            createdDate: new Date().toISOString(),
            createdBy: 'System',
            version: '1.0'
        }
    ];
    saveTestData();
}

// Save test data to localStorage
function saveTestData() {
    localStorage.setItem('limsTests', JSON.stringify(testManagementData.tests));
}

// Save categories to localStorage
function saveCategories() {
    localStorage.setItem('limsCategories', JSON.stringify(testManagementData.categories));
}

// Update category dropdown
function updateCategoryDropdown() {
    const categorySelect = document.getElementById('test-category');
    if (categorySelect) {
        categorySelect.innerHTML = '<option value="">Select Category</option>' + 
            testManagementData.categories.map(cat => 
                `<option value="${cat.id}">${cat.name}</option>`
            ).join('');
    }
}

// Setup event listeners
function setupEventListeners() {
    const searchInput = document.getElementById('test-search');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            testManagementData.searchTerm = this.value.toLowerCase();
            displayTests();
        });
    }

    const searchField = document.getElementById('search-field');
    if (searchField) {
        searchField.addEventListener('change', function() {
            displayTests();
        });
    }

    const testCategory = document.getElementById('test-category');
    if (testCategory) {
        testCategory.addEventListener('change', updateTestCode);
    }

    const testName = document.getElementById('test-name');
    if (testName) {
        testName.addEventListener('input', updateTestCode);
    }

    const analyteSelect = document.getElementById('analyte-select');
    if (analyteSelect) {
        analyteSelect.addEventListener('change', function() {
            const selectedAnalyte = this.value;
            const analyte = testManagementData.currentTest?.subAnalytes.find(a => a.name === selectedAnalyte);
            const rangeUnit = document.getElementById('range-unit');
            if (rangeUnit && analyte && analyte.unit) {
                rangeUnit.value = analyte.unit;
            } else if (rangeUnit) {
                rangeUnit.value = '';
            }
            updateRangesList();
        });
    }

    const rangeType = document.getElementById('range-type');
    if (rangeType) {
        rangeType.addEventListener('change', toggleRangeInputs);
    }

    const qualResultType = document.getElementById('qual-result-type');
    if (qualResultType) {
        qualResultType.addEventListener('change', function() {
            const customResultGroup = document.getElementById('custom-result-group');
            if (customResultGroup) {
                customResultGroup.style.display = this.value === 'custom' ? 'block' : 'none';
            }
        });
    }
}

// Update statistics
function updateStatistics() {
    const totalTests = testManagementData.tests.length;
    const activeTests = testManagementData.tests.filter(test => test.status === 'active').length;
    const pendingTests = testManagementData.tests.filter(test => test.status === 'pending').length;
    const categories = testManagementData.categories.length;

    const totalTestsEl = document.getElementById('total-tests');
    const activeTestsEl = document.getElementById('active-tests');
    const pendingApprovalEl = document.getElementById('pending-approval');
    const categoriesEl = document.getElementById('categories');

    if (totalTestsEl) totalTestsEl.textContent = totalTests;
    if (activeTestsEl) activeTestsEl.textContent = activeTests;
    if (pendingApprovalEl) pendingApprovalEl.textContent = pendingTests;
    if (categoriesEl) categoriesEl.textContent = categories;
}

// Display tests in table
function displayTests() {
    const tbody = document.getElementById('tests-table-body');
    if (!tbody) return;

    let filteredTests = testManagementData.tests;

    if (testManagementData.searchTerm) {
        const searchField = document.getElementById('search-field').value;
        filteredTests = filteredTests.filter(test => {
            switch (searchField) {
                case 'name':
                    return test.name.toLowerCase().includes(testManagementData.searchTerm);
                case 'code':
                    return test.code.toLowerCase().includes(testManagementData.searchTerm);
                case 'category':
                    return test.category.toLowerCase().includes(testManagementData.searchTerm);
                case 'analyte':
                    return test.subAnalytes.some(analyte => 
                        analyte.name.toLowerCase().includes(testManagementData.searchTerm)
                    );
                default:
                    return (
                        test.name.toLowerCase().includes(testManagementData.searchTerm) ||
                        test.code.toLowerCase().includes(testManagementData.searchTerm) ||
                        test.category.toLowerCase().includes(testManagementData.searchTerm) ||
                        test.subAnalytes.some(analyte => 
                            analyte.name.toLowerCase().includes(testManagementData.searchTerm)
                        )
                    );
            }
        });
    }

    if (testManagementData.currentFilter !== 'all') {
        filteredTests = filteredTests.filter(test => test.status === testManagementData.currentFilter);
    }

    if (filteredTests.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">
                    <div class="empty-state">
                        <i class="fas fa-flask"></i>
                        <h3>No tests found</h3>
                        <p>Try adjusting your search criteria or create a new test</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filteredTests.map(test => `
        <tr>
            <td><strong>${test.code}</strong></td>
            <td>${test.name}</td>
            <td><span class="badge badge-info">${getCategoryName(test.category)}</span></td>
            <td>${test.subAnalytes.length} analytes</td>
            <td>${getStatusBadge(test.status)}</td>
            <td>${new Date(test.createdDate).toLocaleDateString()}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn view-btn" onclick="viewTest('${test.id}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn edit-btn" onclick="editTest('${test.id}')" title="Edit Test">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn duplicate-btn" onclick="duplicateTest('${test.id}')" title="Duplicate Test">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteTest('${test.id}')" title="Delete Test">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Get category name by ID
function getCategoryName(categoryId) {
    const category = testManagementData.categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
}

// Get status badge HTML
function getStatusBadge(status) {
    const badges = {
        'active': '<span class="badge badge-success">Active</span>',
        'inactive': '<span class="badge badge-danger">Inactive</span>',
        'maintenance': '<span class="badge badge-warning">Maintenance</span>',
        'pending': '<span class="badge badge-info">Pending</span>'
    };
    return badges[status] || '<span class="badge badge-secondary">Unknown</span>';
}

// Filter tests by status
function filterTests(filter) {
    testManagementData.currentFilter = filter;
    
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    const activeTab = document.querySelector(`[data-filter="${filter}"]`);
    if (activeTab) activeTab.classList.add('active');
    
    displayTests();
}

// Perform search
function performSearch() {
    displayTests();
}

// Clear search
function clearSearch() {
    const searchInput = document.getElementById('test-search');
    const searchField = document.getElementById('search-field');
    if (searchInput) searchInput.value = '';
    if (searchField) searchField.value = 'all';
    testManagementData.searchTerm = '';
    displayTests();
}

// Display recent tests
function displayRecentTests() {
    const container = document.getElementById('recent-tests-content');
    if (!container) return;

    const recentTests = testManagementData.tests
        .sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate))
        .slice(0, 5);

    if (recentTests.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-flask"></i>
                <h3>No tests yet</h3>
                <p>Create your first test to get started</p>
            </div>
        `;
        return;
    }

    container.innerHTML = recentTests.map(test => `
        <div class="recent-test-item">
            <div class="recent-test-name">${test.name}</div>
            <div class="recent-test-meta">
                ${getCategoryName(test.category)} • ${getStatusBadge(test.status)}
            </div>
        </div>
    `).join('');
}

// Populate analyte dropdown
function populateAnalyteDropdown() {
    const analyteSelect = document.getElementById('analyte-select');
    if (!analyteSelect) return;

    analyteSelect.innerHTML = '<option value="">Select Analyte</option>';
    const analytes = testManagementData.currentTest ? testManagementData.currentTest.subAnalytes : [];
    analytes.forEach(analyte => {
        const option = document.createElement('option');
        option.value = analyte.name;
        option.textContent = analyte.name;
        analyteSelect.appendChild(option);
    });
}

// Update ranges list based on selected analyte
function updateRangesList() {
    const rangesList = document.getElementById('ranges-list');
    if (!rangesList) return;

    const analyteSelect = document.getElementById('analyte-select');
    const selectedAnalyte = analyteSelect ? analyteSelect.value : '';
    
    rangesList.innerHTML = '';
    const ranges = testManagementData.currentTest?.referenceRanges.filter(
        range => range.analyte === selectedAnalyte
    ) || [];
    
    ranges.forEach(range => {
        addRangeToList(range.category, range.name, range.min, range.max, range.unit, range.type, range.analyte);
    });
}

// Open test modal
function openTestModal(testId = null) {
    const modal = new bootstrap.Modal(document.getElementById('testModal'), { backdrop: 'static' });
    const modalTitle = document.getElementById('testModalTitle');
    
    if (testId) {
        testManagementData.currentTest = testManagementData.tests.find(test => test.id === testId);
        testManagementData.isEditing = true;
        modalTitle.textContent = 'Edit Test';
        populateTestForm(testManagementData.currentTest);
    } else {
        testManagementData.currentTest = { subAnalytes: [], referenceRanges: [] };
        testManagementData.isEditing = false;
        testManagementData.currentAnalyte = null;
        modalTitle.textContent = 'Create New Test';
        const form = document.getElementById('testForm');
        if (form) form.reset();
        clearAnalytesList();
        clearRangesList();
        const analyteSelect = document.getElementById('analyte-select');
        if (analyteSelect) analyteSelect.innerHTML = '<option value="">Select Analyte</option>';
        const rangeUnit = document.getElementById('range-unit');
        if (rangeUnit) rangeUnit.value = '';
    }
    
    populateAnalyteDropdown();
    updateRangesList();
    toggleRangeInputs();
    modal.show();
}

// Populate test form for editing
function populateTestForm(test) {
    const formElements = {
        'test-code': test.code,
        'test-name': test.name,
        'test-category': test.category,
        'test-price': test.price,
        'test-description': test.description || '',
        'sample-type': test.sampleRequirements.type,
        'sample-volume': test.sampleRequirements.volume,
        'collection-requirements': test.sampleRequirements.requirements || '',
        'qc-frequency': test.qualityControl.frequency,
        'critical-values': test.qualityControl.criticalValues || ''
    };

    Object.keys(formElements).forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = formElements[id];
    });

    const statusInput = document.querySelector(`input[name="test-status"][value="${test.status}"]`);
    if (statusInput) statusInput.checked = true;
    
    clearAnalytesList();
    test.subAnalytes.forEach(analyte => {
        addAnalyteToList(analyte.name, analyte.unit);
    });
    
    clearRangesList();
    populateAnalyteDropdown();
    
    const analyteSelect = document.getElementById('analyte-select');
    if (analyteSelect && test.subAnalytes.length > 0) {
        analyteSelect.value = test.subAnalytes[0].name;
        updateRangesList();
    }
}

// Add analyte to list
function addAnalyte() {
    const nameInput = document.getElementById('analyte-name');
    const unitInput = document.getElementById('analyte-unit');
    
    const name = nameInput?.value.trim();
    const unit = unitInput?.value.trim();
    
    if (!name) {
        showNotification('Please enter an analyte name', 'danger');
        return;
    }
    
    if (!testManagementData.currentTest) {
        testManagementData.currentTest = { subAnalytes: [], referenceRanges: [] };
    }
    
    if (testManagementData.currentTest.subAnalytes.some(a => a.name.toLowerCase() === name.toLowerCase())) {
        showNotification('Analyte name already exists', 'danger');
        return;
    }
    
    testManagementData.currentAnalyte = { name, unit };
    addAnalyteToList(name, unit);
    populateAnalyteDropdown();
    
    const analyteSelect = document.getElementById('analyte-select');
    if (analyteSelect) {
        analyteSelect.value = name;
        const rangeUnit = document.getElementById('range-unit');
        if (rangeUnit) rangeUnit.value = unit || '';
    }
    
    updateRangesList();
    
    if (nameInput) nameInput.value = '';
    if (unitInput) unitInput.value = '';
    showNotification('Analyte added. Add its reference ranges.', 'info');
}

// Add analyte to the list display
function addAnalyteToList(name, unit) {
    const analytesList = document.getElementById('analytes-list');
    if (!analytesList) return;

    const analyteItem = document.createElement('div');
    analyteItem.className = 'analyte-item';
    analyteItem.innerHTML = `
        <div class="analyte-info">
            <div class="analyte-name">${name}</div>
            <div class="analyte-unit">${unit || 'No unit specified'}</div>
        </div>
        <button type="button" class="btn btn-sm btn-danger" onclick="removeAnalyte(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;
    analytesList.appendChild(analyteItem);
}

// Remove analyte from list
function removeAnalyte(button) {
    const analyteName = button.parentElement.querySelector('.analyte-name').textContent;
    testManagementData.currentTest.subAnalytes = testManagementData.currentTest.subAnalytes.filter(
        analyte => analyte.name !== analyteName
    );
    testManagementData.currentTest.referenceRanges = testManagementData.currentTest.referenceRanges.filter(
        range => range.analyte !== analyteName
    );
    if (testManagementData.currentAnalyte?.name === analyteName) {
        testManagementData.currentAnalyte = null;
    }
    button.parentElement.remove();
    populateAnalyteDropdown();
    updateRangesList();
    showNotification('Analyte and its reference ranges removed', 'success');
}

// Clear analytes list
function clearAnalytesList() {
    const analytesList = document.getElementById('analytes-list');
    if (analytesList) analytesList.innerHTML = '';
    if (!testManagementData.isEditing) {
        testManagementData.currentTest = { subAnalytes: [], referenceRanges: [] };
        testManagementData.currentAnalyte = null;
    }
}

// Save analyte and its ranges
function saveAnalyteAndRanges() {
    if (!testManagementData.currentAnalyte) {
        showNotification('No analyte selected. Add an analyte first.', 'danger');
        return;
    }
    
    if (!testManagementData.currentTest.subAnalytes.some(a => a.name === testManagementData.currentAnalyte.name)) {
        testManagementData.currentTest.subAnalytes.push(testManagementData.currentAnalyte);
    }
    
    testManagementData.currentAnalyte = null;
    clearAnalyteInputs();
    showNotification('Analyte and its reference ranges saved. Add another analyte or save the test.', 'success');
}

// Clear analyte inputs
function clearAnalyteInputs() {
    const inputs = [
        'analyte-name', 'analyte-unit', 'range-name', 'range-min', 'range-max', 
        'range-unit', 'qual-range-name', 'custom-result'
    ];
    inputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = '';
    });
    
    const rangeCategory = document.getElementById('range-category');
    const qualRangeCategory = document.getElementById('qual-range-category');
    const rangeType = document.getElementById('range-type');
    const qualResultType = document.getElementById('qual-result-type');
    const analyteSelect = document.getElementById('analyte-select');
    
    if (rangeCategory) rangeCategory.value = 'general';
    if (qualRangeCategory) qualRangeCategory.value = 'general';
    if (rangeType) rangeType.value = 'quantitative';
    if (qualResultType) qualResultType.value = 'positive-negative';
    if (analyteSelect) analyteSelect.value = '';
    
    testManagementData.currentAnalyte = null;
    updateRangesList();
    toggleRangeInputs();
    showNotification('Analyte inputs cleared', 'success');
}

// Toggle range input fields based on range type
function toggleRangeInputs() {
    const rangeType = document.getElementById('range-type');
    const quantitativeInputs = document.getElementById('quantitative-inputs');
    const qualitativeInputs = document.getElementById('qualitative-inputs');
    const customResultGroup = document.getElementById('custom-result-group');
    
    if (rangeType && quantitativeInputs && qualitativeInputs) {
        quantitativeInputs.style.display = rangeType.value === 'quantitative' ? 'flex' : 'none';
        qualitativeInputs.style.display = rangeType.value === 'qualitative' ? 'flex' : 'none';
    }
    
    if (customResultGroup) {
        const qualResultType = document.getElementById('qual-result-type');
        if (qualResultType) {
            customResultGroup.style.display = qualResultType.value === 'custom' ? 'block' : 'none';
        }
    }
}

// Add reference range
function addReferenceRange() {
    const analyteSelect = document.getElementById('analyte-select');
    const selectedAnalyte = analyteSelect ? analyteSelect.value : '';
    
    if (!selectedAnalyte) {
        showNotification('Please select an analyte for this reference range', 'danger');
        return;
    }
    
    if (!testManagementData.currentTest) {
        testManagementData.currentTest = { subAnalytes: [], referenceRanges: [] };
    }

    const rangeType = document.getElementById('range-type')?.value;
    
    if (rangeType === 'quantitative') {
        addQuantitativeRange(selectedAnalyte);
    } else {
        addQualitativeRange(selectedAnalyte);
    }
}

// Add quantitative reference range
function addQuantitativeRange(selectedAnalyte) {
    const category = document.getElementById('range-category')?.value || 'general';
    const name = document.getElementById('range-name')?.value.trim();
    const min = parseFloat(document.getElementById('range-min')?.value);
    const max = parseFloat(document.getElementById('range-max')?.value);
    const unit = document.getElementById('range-unit')?.value.trim() || '';
    
    if (!name) {
        showNotification('Please enter a range name', 'danger');
        return;
    }
    
    if (isNaN(min) || isNaN(max)) {
        showNotification('Please enter valid min and max values', 'danger');
        return;
    }
    
    if (min >= max) {
        showNotification('Minimum value must be less than maximum value', 'danger');
        return;
    }
    
    if (!unit) {
        showNotification('Please enter a unit for the reference range', 'danger');
        return;
    }
    
    testManagementData.currentTest.referenceRanges.push({
        category,
        name,
        min,
        max,
        unit,
        type: 'quantitative',
        analyte: selectedAnalyte
    });
    
    addRangeToList(category, name, min, max, unit, 'quantitative', selectedAnalyte);
    
    document.getElementById('range-name').value = '';
    document.getElementById('range-min').value = '';
    document.getElementById('range-max').value = '';
    showNotification('Reference range added', 'success');
}

// Add qualitative reference range
function addQualitativeRange(selectedAnalyte) {
    const category = document.getElementById('qual-range-category')?.value || 'general';
    const name = document.getElementById('qual-range-name')?.value.trim();
    const resultType = document.getElementById('qual-result-type')?.value;
    const customResult = document.getElementById('custom-result')?.value.trim();
    
    if (!name) {
        showNotification('Please enter a range name', 'danger');
        return;
    }
    
    let resultOptions = '';
    if (resultType === 'custom') {
        if (!customResult) {
            showNotification('Please enter custom result options', 'danger');
            return;
        }
        resultOptions = customResult;
    } else {
        const resultTypeMap = {
            'positive-negative': 'Positive/Negative',
            'present-absent': 'Present/Absent',
            'reactive-nonreactive': 'Reactive/Non-reactive',
            'detected-notdetected': 'Detected/Not Detected',
            'normal-abnormal': 'Normal/Abnormal'
        };
        resultOptions = resultTypeMap[resultType] || resultType;
    }
    
    testManagementData.currentTest.referenceRanges.push({
        category,
        name,
        min: null,
        max: null,
        unit: resultOptions,
        type: 'qualitative',
        analyte: selectedAnalyte
    });
    
    addRangeToList(category, name, null, null, resultOptions, 'qualitative', selectedAnalyte);
    
    document.getElementById('qual-range-name').value = '';
    document.getElementById('custom-result').value = '';
    showNotification('Reference range added', 'success');
}

// Add range to the list display
function addRangeToList(category, name, min, max, unit, type = 'quantitative', analyte = '') {
    const rangesList = document.getElementById('ranges-list');
    if (!rangesList) return;

    const rangeItem = document.createElement('div');
    rangeItem.className = 'range-item';
    
    let rangeDisplay = type === 'qualitative' ? unit : `${min} - ${max} ${unit}`;
    
    rangeItem.innerHTML = `
        <div class="range-info">
            <div class="range-name">${name} <span class="badge badge-info">${type}</span></div>
            <div class="range-values">${rangeDisplay}</div>
            <div class="range-analyte">Analyte: ${analyte}</div>
        </div>
        <button type="button" class="btn btn-sm btn-danger" onclick="removeRange(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;
    rangesList.appendChild(rangeItem);
}

// Remove range from list
function removeRange(button) {
    const rangeName = button.parentElement.querySelector('.range-name').textContent.replace(/\s+(quantitative|qualitative)$/, '').trim();
    const analyte = button.parentElement.querySelector('.range-analyte').textContent.replace('Analyte: ', '');
    testManagementData.currentTest.referenceRanges = testManagementData.currentTest.referenceRanges.filter(
        range => !(range.name === rangeName && range.analyte === analyte)
    );
    button.parentElement.remove();
    showNotification('Reference range removed', 'success');
}

// Clear ranges list
function clearRangesList() {
    const rangesList = document.getElementById('ranges-list');
    if (rangesList) rangesList.innerHTML = '';
}

// Save test
function saveTest() {
    const form = document.getElementById('testForm');
    if (!form || !form.checkValidity()) {
        form?.reportValidity();
        showNotification('Please fill all required fields', 'danger');
        return;
    }
    
    if (!testManagementData.currentTest || testManagementData.currentTest.subAnalytes.length === 0) {
        showNotification('Please add at least one analyte', 'danger');
        return;
    }
    
    const formData = new FormData(form);
    
    const testData = {
        id: testManagementData.isEditing ? testManagementData.currentTest.id : generateTestId(),
        code: formData.get('test-code'),
        name: formData.get('test-name'),
        category: formData.get('test-category'),
        description: formData.get('test-description'),
        price: parseFloat(formData.get('test-price')),
        subAnalytes: testManagementData.currentTest.subAnalytes,
        referenceRanges: testManagementData.currentTest.referenceRanges,
        sampleRequirements: {
            type: formData.get('sample-type'),
            volume: parseFloat(formData.get('sample-volume')) || 0,
            requirements: formData.get('collection-requirements')
        },
        qualityControl: {
            frequency: formData.get('qc-frequency'),
            criticalValues: formData.get('critical-values')
        },
        status: formData.get('test-status'),
        createdDate: testManagementData.isEditing ? testManagementData.currentTest.createdDate : new Date().toISOString(),
        createdBy: testManagementData.isEditing ? testManagementData.currentTest.createdBy : 'Current User',
        version: testManagementData.isEditing ? testManagementData.currentTest.version : '1.0'
    };
    
    if (testManagementData.isEditing) {
        const index = testManagementData.tests.findIndex(test => test.id === testData.id);
        testManagementData.tests[index] = testData;
    } else {
        testManagementData.tests.push(testData);
    }
    
    saveTestData();
    updateStatistics();
    displayTests();
    displayRecentTests();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('testModal'));
    modal?.hide();
    
    testManagementData.currentTest = null;
    testManagementData.currentAnalyte = null;
    showNotification('Test saved successfully!', 'success');
}

// Test code generation system
const testCodePrefixes = {
    'hematology': 'HEM',
    'chemistry': 'CHEM',
    'microbiology': 'MICRO',
    'immunology': 'IMM',
    'pathology': 'PATH',
    'molecular': 'MOL'
};

// Generate test code based on category and name
function generateTestCode() {
    const category = document.getElementById('test-category')?.value;
    const testName = document.getElementById('test-name')?.value.trim();
    
    if (!category) {
        showNotification('Please select a category first', 'danger');
        return;
    }
    
    if (!testName) {
        showNotification('Please enter a test name first', 'danger');
        return;
    }
    
    const code = createTestCode(category, testName);
    const testCodeInput = document.getElementById('test-code');
    if (testCodeInput) testCodeInput.value = code;
}

// Update test code when name or category changes
function updateTestCode() {
    const category = document.getElementById('test-category')?.value;
    const testName = document.getElementById('test-name')?.value.trim();
    
    if (category && testName) {
        const code = createTestCode(category, testName);
        const testCodeInput = document.getElementById('test-code');
        if (testCodeInput) testCodeInput.value = code;
    }
}

// Create test code from category and name
function createTestCode(category, testName) {
    const prefix = testCodePrefixes[category] || 'TST';
    
    const words = testName.toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(word => word.length > 2);
    
    let abbreviation = '';
    if (words.length >= 2) {
        abbreviation = words.slice(0, 2).map(word => word.substring(0, 2)).join('');
    } else if (words.length === 1) {
        abbreviation = words[0].substring(0, 4);
    } else {
        abbreviation = 'TEST';
    }
    
    abbreviation = abbreviation.toUpperCase();
    
    const existingCodes = testManagementData.tests
        .filter(test => test.code.startsWith(prefix + abbreviation))
        .map(test => {
            const numberPart = test.code.replace(prefix + abbreviation, '');
            return parseInt(numberPart) || 0;
        });
    
    const nextNumber = existingCodes.length > 0 ? Math.max(...existingCodes) + 1 : 1;
    
    return `${prefix}${abbreviation}${nextNumber.toString().padStart(3, '0')}`;
}

// Generate test ID
function generateTestId() {
    const tests = testManagementData.tests;
    const lastTest = tests[tests.length - 1];
    if (lastTest) {
        const lastNumber = parseInt(lastTest.id.replace(/\D/g, '')) || 0;
        return `TST${(lastNumber + 1).toString().padStart(4, '0')}`;
    }
    return 'TST0001';
}

// View test details
function viewTest(testId) {
    const test = testManagementData.tests.find(t => t.id === testId);
    if (!test) return;
    
    const modal = new bootstrap.Modal(document.getElementById('testDetailsModal'));
    const content = document.getElementById('test-details-content');
    
    const analyteRanges = {};
    test.subAnalytes.forEach(analyte => {
        analyteRanges[analyte.name] = test.referenceRanges.filter(range => range.analyte === analyte.name);
    });
    
    content.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h5>Basic Information</h5>
                <table class="table table-sm">
                    <tr><td><strong>Test Code:</strong></td><td>${test.code}</td></tr>
                    <tr><td><strong>Test Name:</strong></td><td>${test.name}</td></tr>
                    <tr><td><strong>Category:</strong></td><td>${getCategoryName(test.category)}</td></tr>
                    <tr><td><strong>Price:</strong></td><td>GHS ${test.price.toFixed(2)}</td></tr>
                    <tr><td><strong>Status:</strong></td><td>${getStatusBadge(test.status)}</td></tr>
                    <tr><td><strong>Created:</strong></td><td>${new Date(test.createdDate).toLocaleDateString()}</td></tr>
                </table>
            </div>
            <div class="col-md-6">
                <h5>Sample Requirements</h5>
                <table class="table table-sm">
                    <tr><td><strong>Sample Type:</strong></td><td>${test.sampleRequirements.type}</td></tr>
                    <tr><td><strong>Volume:</strong></td><td>${test.sampleRequirements.volume} mL</td></tr>
                    <tr><td><strong>Requirements:</strong></td><td>${test.sampleRequirements.requirements || 'None'}</td></tr>
                </table>
            </div>
        </div>
        <div class="row mt-3">
            <div class="col-12">
                <h5>Sub-analytes (${test.subAnalytes.length})</h5>
                <div class="table-responsive">
                    <table class="table table-sm">
                        <thead>
                            <tr>
                                <th>Analyte Name</th>
                                <th>Unit</th>
                                <th>Reference Ranges</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${test.subAnalytes.map(analyte => `
                                <tr>
                                    <td>${analyte.name}</td>
                                    <td>${analyte.unit || 'N/A'}</td>
                                    <td>
                                        ${analyteRanges[analyte.name].map(range => `
                                            <div>
                                                ${range.name} (${range.category}, ${range.type}): 
                                                ${range.type === 'qualitative' ? range.unit : `${range.min} - ${range.max} ${range.unit}`}
                                            </div>
                                        `).join('') || 'No ranges defined'}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        ${test.description ? `
        <div class="row mt-3">
            <div class="col-12">
                <h5>Description</h5>
                <p>${test.description}</p>
            </div>
        </div>
        ` : ''}
    `;
    
    modal.show();
}

// Edit test
function editTest(testId) {
    openTestModal(testId);
}

// Duplicate test
function duplicateTest(testId) {
    const test = testManagementData.tests.find(t => t.id === testId);
    if (!test) return;
    
    const duplicatedTest = {
        ...test,
        id: generateTestId(),
        code: test.code + '_COPY',
        name: test.name + ' (Copy)',
        createdDate: new Date().toISOString(),
        createdBy: 'Current User',
        version: '1.0'
    };
    
    testManagementData.tests.push(duplicatedTest);
    saveTestData();
    updateStatistics();
    displayTests();
    displayRecentTests();
    showNotification('Test duplicated successfully!', 'success');
}

// Delete test
function deleteTest(testId) {
    if (!confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
        return;
    }
    
    testManagementData.tests = testManagementData.tests.filter(test => test.id !== testId);
    saveTestData();
    updateStatistics();
    displayTests();
    displayRecentTests();
    showNotification('Test deleted successfully!', 'success');
}

// Open category modal
function openCategoryModal() {
    const modal = new bootstrap.Modal(document.getElementById('categoryModal'), { backdrop: 'static' });
    const form = document.getElementById('categoryForm');
    if (form) form.reset();
    modal.show();
}

// Save category
function saveCategory() {
    const form = document.getElementById('categoryForm');
    if (!form || !form.checkValidity()) {
        form?.reportValidity();
        showNotification('Please fill all required category fields', 'danger');
        return;
    }
    
    const formData = new FormData(form);
    const categoryData = {
        id: formData.get('category-name').toLowerCase().replace(/\s+/g, '-'),
        name: formData.get('category-name'),
        description: formData.get('category-description')
    };
    
    if (testManagementData.categories.find(cat => cat.id === categoryData.id)) {
        showNotification('Category already exists!', 'danger');
        return;
    }
    
    testManagementData.categories.push(categoryData);
    saveCategories();
    updateStatistics();
    updateCategoryDropdown();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
    modal?.hide();
    
    showNotification('Category added successfully!', 'success');
}

// Import tests (placeholder)
function importTests() {
    showNotification('Import functionality will be implemented soon!', 'info');
}

// Export tests
function exportTests() {
    const dataStr = JSON.stringify(testManagementData.tests, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lims-tests-export.json';
    link.click();
    URL.revokeObjectURL(url);
    showNotification('Tests exported successfully!', 'success');
}

// Bulk edit (placeholder)
function bulkEdit() {
    showNotification('Bulk edit functionality will be implemented soon!', 'info');
}

// Test validation (placeholder)
function testValidation() {
    showNotification('Test validation functionality will be implemented soon!', 'info');
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show`;
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '9999';
    notification.style.minWidth = '300px';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Make functions globally accessible
window.openTestModal = openTestModal;
window.openCategoryModal = openCategoryModal;
window.addAnalyte = addAnalyte;
window.addReferenceRange = addReferenceRange;
window.toggleRangeInputs = toggleRangeInputs;
window.removeAnalyte = removeAnalyte;
window.removeRange = removeRange;
window.saveTest = saveTest;
window.saveCategory = saveCategory;
window.viewTest = viewTest;
window.editTest = editTest;
window.duplicateTest = duplicateTest;
window.deleteTest = deleteTest;
window.filterTests = filterTests;
window.performSearch = performSearch;
window.clearSearch = clearSearch;
window.importTests = importTests;
window.exportTests = exportTests;
window.bulkEdit = bulkEdit;
window.testValidation = testValidation;
window.saveAnalyteAndRanges = saveAnalyteAndRanges;
window.clearAnalyteInputs = clearAnalyteInputs;
