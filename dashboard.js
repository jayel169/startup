// Global variables
let selectedTests = [];
let discountAmount = 0;
let discountPercentage = 0;
let currentUser = null;
let selectedDoctor = null;
let selectedPatientType = 'doctor-referral'; // Default selection

// Test Management Variables
let testManagementData = {
    tests: [],
    categories: [],
    currentTest: null,
    isEditing: false
};

// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Get user info from localStorage
    const userInfo = JSON.parse(localStorage.getItem('limsUser'));
    currentUser = userInfo; // Set currentUser globally
    
    // Check if user is logged in
    if (!userInfo) {
        // Redirect to login if no user info found
        window.location.href = 'index.html';
        return;
    }
    
    // Display welcome message
    const userInfoDiv = document.getElementById('user-info');
    if (userInfoDiv) {
        userInfoDiv.innerHTML = `
            <h3>Welcome, ${userInfo.username}!</h3>
            <p>Role: ${userInfo.role}</p>
        `;
    }
    
    // // Display welcome message in sidebar if it exists
    // const sidebarWelcome = document.querySelector('.welcome-message');
    // if (sidebarWelcome) {
    //     sidebarWelcome.innerHTML = `
    //         <strong>Welcome, ${userInfo.username}!</strong><br>
    //         <small>${userInfo.role}</small>
    //     `;
    // }
    
    // Handle logout
    const logoutLink = document.querySelector('.sidebar-footer a');
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            // Clear user data from localStorage
            localStorage.removeItem('limsUser');
            // Redirect to login page
            window.location.href = 'index.html';
        });
    }
    
    // Modal functionality
    const modal = document.getElementById('add-patient-modal');
    const addPatientBtn = document.getElementById('add-patient-btn');
    const closeBtn = document.querySelector('.close');
    const cancelBtn = document.getElementById('cancel-patient');
    const patientForm = document.getElementById('patient-form');
    
    // Open modal
    if (addPatientBtn) {
        addPatientBtn.addEventListener('click', function() {
            modal.style.display = 'block';
            // Initialize billing summary when modal opens
            updateBillingSummary();
        });
    }
    
    // Close modal functions
    function closeModal() {
        modal.style.display = 'none';
        patientForm.reset(); // Clear form
        selectedTests = []; // Clear selected tests
        selectedDoctor = null;
        selectedPatientType = 'doctor-referral'; // Reset to default
        
        // Reset radio button selection
        const doctorReferralRadio = document.querySelector('input[value="doctor-referral"]');
        if (doctorReferralRadio) {
            doctorReferralRadio.checked = true;
        }
        
        updateSelectedTestsDisplay();
        updateSelectedDoctorDisplay();
        updateBillingSummary();
        togglePatientTypeSections(); // Reset sections
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking outside with confirmation (only for add-patient modal)
    window.addEventListener('click', function(event) {
        // Only handle clicks on the add-patient modal, not other modals
        if (event.target === modal && modal.id === 'add-patient-modal') {
            // Check if form has any data
            const formData = new FormData(patientForm);
            const hasData = formData.get('patient-name') || 
                           formData.get('patient-age') ||
                           formData.get('patient-gender') ||
                           formData.get('patient-contact') ||
                           formData.get('patient-email') ||
                           formData.get('patient-address') ||
                           formData.get('emergency-name') ||
                           formData.get('emergency-relationship') ||
                           formData.get('emergency-phone') ||
                           formData.get('insurance-provider') ||
                           formData.get('policy-number') ||
                           formData.get('group-number') ||
                           formData.get('diagnosis') ||
                           formData.get('facility-type') ||
                           selectedTests.length > 0 || 
                           selectedDoctor;
            
            if (hasData) {
                // Ask for confirmation if form has data
                if (confirm('You have unsaved changes. Are you sure you want to close the form? All entered data will be lost.')) {
                    closeModal();
                }
            } else {
                // No data, close immediately
                closeModal();
            }
        }
    });
    
    // Handle form submission
    if (patientForm) {
        patientForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(patientForm);
            const totalAmount = calculateTotal(selectedTests);
            
            // Validate form
            const name = formData.get('patient-name');
            const age = formData.get('patient-age');
            const gender = formData.get('patient-gender');
            const contact = formData.get('patient-contact');
            const email = formData.get('patient-email');
            const address = formData.get('patient-address');
            const diagnosis = formData.get('diagnosis');
            const emergencyName = formData.get('emergency-name');
            const emergencyRelationship = formData.get('emergency-relationship');
            const emergencyPhone = formData.get('emergency-phone');
            const patientType = selectedPatientType;
            const facilityType = formData.get('facility-type');
            
            if (!name || !age || !gender || !contact || selectedTests.length === 0) {
                alert('Please fill in all required fields and select at least one test.');
                return;
            }
            
            // Validate patient type specific requirements
            if (patientType === 'doctor-referral' && !selectedDoctor) {
                alert('Please select a requesting doctor for doctor referral patients.');
                return;
            }
            
            if (patientType === 'walk-in' && !facilityType) {
                alert('Please select a facility type for walk-in patients.');
                return;
            }
            
            const emergencyContact = {
                name: emergencyName,
                relationship: emergencyRelationship,
                phone: emergencyPhone
            };
            
            const insuranceProvider = formData.get('insurance-provider');
            const insuranceNumber = formData.get('policy-number');
            
            const requestingDoctor = selectedDoctor ? selectedDoctor.name : null;
            
            // Create new patient object
            const newPatient = {
                id: generatePatientId(),
                name: name,
                age: age,
                gender: gender,
                phone: contact,
                email: email,
                address: address,
                emergencyContact: emergencyContact,
                insuranceProvider: insuranceProvider,
                insuranceNumber: insuranceNumber,
                patientType: patientType,
                requestingDoctor: requestingDoctor,
                diagnosis: diagnosis,
                selectedTests: selectedTests,
                totalCost: calculateTotal(selectedTests),
                registrationDate: new Date().toISOString(),
                // Payment fields removed - will be implemented later
            };
            
            // Save patient (for now, just to localStorage)
            savePatient(newPatient);
            
            // Store the tests and total before closing modal
            const savedTests = [...selectedTests];
            const savedTotal = newPatient.totalCost;
            
            // Close modal first
            closeModal();
            
            // Verify billing accuracy after modal is closed
            const billingVerification = verifyBillingAccuracy();
            
            // Use the saved values for consistency
            const finalTotal = savedTotal;
            const patientTotalCost = newPatient.totalCost;
            
            // Debug logging
            console.log('=== Patient Registration Debug ===');
            console.log('Saved Tests:', savedTests);
            console.log('Final Total (saved):', finalTotal);
            console.log('Patient Total Cost (saved):', patientTotalCost);
            console.log('Tests count:', savedTests.length);
            console.log('Test details:', savedTests.map(t => `${t.name}: $${t.price}`));
            console.log('Billing Verification:', billingVerification);
            
            // Use the patient's saved total cost for consistency
            const displayTotal = patientTotalCost || finalTotal;
            
            // Show warning if billing is inaccurate
            if (billingVerification && !billingVerification.isAccurate) {
                console.warn('⚠️ Billing discrepancy detected!');
                console.warn('Calculated:', billingVerification.calculatedTotal);
                console.warn('Displayed:', billingVerification.displayedTotal);
            }
            
            alert(`Patient registered successfully!\nTotal Amount: $${displayTotal.toFixed(2)}\nPayment collection will be implemented later.`);
            
            // Refresh patient table
            loadPatients();
        });
    }
    
    // Test selection and billing functionality
    const testSearch = document.getElementById('test-search');
    const testDropdown = document.getElementById('test-dropdown');
    const selectedTestsContainer = document.getElementById('selected-tests-container');
    
    // Available tests data
    const availableTests = [
    { id: 'cbc', name: 'Complete Blood Count (CBC)', price: 50 },
    { id: 'apt', name: 'Activated Partial Thromboplastin Time (APTT)', price: 45 },
    { id: 'pt', name: 'Prothrombin Time (PT)', price: 40 },
    { id: 'acid-base', name: 'Acid-Base Balance', price: 60 },
    { id: 'bicarbonate', name: 'Bicarbonate Level (HCO3-)', price: 35 },
    { id: 'acth', name: 'Adrenocorticotropic Hormone (ACTH)', price: 70 },
    { id: 'alp', name: 'Alkaline Phosphatase (ALP)', price: 55 },
    { id: 'afp', name: 'Alpha-Fetoprotein (AFP)', price: 65 },
    { id: 'amylase', name: 'Amylase Serum', price: 50 },
    { id: 'cea', name: 'Carcinoembryonic Antigen (CEA)', price: 75 },
    { id: 'acid-phos', name: 'Acid Phosphatase', price: 50 },
    { id: 'prostatic-phos', name: 'Prostatic Phosphatase', price: 50 },
    { id: 'blood-gases', name: 'Arterial Blood Gases', price: 60 },
    { id: 'aat', name: 'Alpha-1-Antitrypsin (AAT)', price: 65 },
    { id: 'leukemia-diag', name: 'Acute Leukemias Diagnosis', price: 80 },
    { id: 'anemia-ida', name: 'Iron Deficiency Anemia', price: 55 },
    { id: 'anemia-mega', name: 'Megaloblastic Anemia', price: 60 },
    { id: 'thalassemia', name: 'Thalassemia', price: 70 },
    { id: 'sickle-cell', name: 'Sickle Cell Anemia', price: 60 },
    { id: 'hereditary-sphero', name: 'Hereditary Spherocytosis', price: 65 },
    { id: 'hemolytic-anemia', name: 'Hemolytic Anemias', price: 60 },
    { id: 'g6pd', name: 'Glucose-6-Phosphate Dehydrogenase Deficiency (G6PD)', price: 55 },
    { id: 'urine-analysis', name: 'Urine Analysis', price: 25 },
    { id: 'ddimer', name: 'D-Dimer Test', price: 50 },
    { id: 'blood-count', name: 'Blood Count (Automated, Hgb, Hct, RBC, WBC, Platelet Count)', price: 45 },
    { id: 'cmp', name: 'Comprehensive Metabolic Panel', price: 60 },
    { id: 'lipid-panel', name: 'Lipid Panel', price: 50 },
    { id: 'hba1c', name: 'Hemoglobin A1C (Glycosylated Hemoglobin)', price: 55 },
    { id: 'tsh', name: 'Thyroid Stimulating Hormone (TSH)', price: 60 },
    { id: 'bmp', name: 'Basic Metabolic Panel', price: 45 },
    { id: 'urinalysis-micro', name: 'Urinalysis (with Microscopy)', price: 30 },
    { id: 'urinalysis-no-micro', name: 'Urinalysis (without Microscopy)', price: 25 },
    { id: 'surg-path', name: 'Surgical Pathology (Level IV, Gross and Microscopic Examination)', price: 75 },
    { id: 'vitamin-d', name: '25-Hydroxy Vitamin D', price: 65 },
    { id: 'esr', name: 'Erythrocyte Sedimentation Rate (ESR)', price: 40 },
    { id: 'reticulocytes', name: 'Reticulocytes', price: 45 },
    { id: 'bt', name: 'Bleeding Time (BT)', price: 35 },
    { id: 'ct', name: 'Clotting Time (CT)', price: 35 },
    { id: 'inr', name: 'International Normalized Ratio (INR)', price: 40 },
    { id: 'malaria-parasite', name: 'Malaria Parasite (MP)', price: 50 },
    { id: 'microfilaria', name: 'Microfilaria', price: 50 },
    { id: 'pbs', name: 'Peripheral Blood Smear (PBS)', price: 45 },
    { id: 'blood-typing', name: 'Blood Typing', price: 40 },
    { id: 'antibody-test', name: 'Antibody Testing (Immunology/Serology)', price: 60 },
    { id: 'bacterial-culture', name: 'Bacterial Culture and Identification', price: 55 },
    { id: 'fungal-culture', name: 'Fungal Culture', price: 55 },
    { id: 'afb-smear', name: 'AFB Smear and Culture', price: 60 },
    { id: 'tissue-processing', name: 'Tissue Processing (Histopathology/Cytology)', price: 70 },
    { id: 'cytogenetics', name: 'Cytogenetics Testing', price: 80 },
    { id: 'molecular-diag', name: 'Molecular Diagnostics', price: 75 },
    { id: 'flow-cytometry', name: 'Flow Cytometry', price: 70 },
    { id: 'coag-studies', name: 'Coagulation Studies', price: 50 },
    { id: 'cholesterol', name: 'Cholesterol Testing', price: 45 },
    { id: 'triglycerides', name: 'Triglycerides Testing', price: 45 },
    { id: 'blood-glucose', name: 'Blood Glucose Testing', price: 30 },
    { id: 'creatinine', name: 'Creatinine Testing', price: 40 },
    { id: 'sodium', name: 'Sodium Testing', price: 35 },
    { id: 'potassium', name: 'Potassium Testing', price: 35 },
    { id: 'metabolic-products', name: 'Metabolic Products Testing', price: 50 },
    { id: 'protein', name: 'Protein Testing', price: 45 },
    { id: 'drug-level', name: 'Drug Level Testing', price: 60 },
    { id: 'csf-analysis', name: 'CSF Analysis', price: 65 },
    { id: 'blood-culture', name: 'Blood Culture', price: 55 },
    { id: 'stool-culture', name: 'Stool Culture', price: 50 },
    { id: 'urine-culture', name: 'Urine Culture', price: 50 },
    { id: 'hbsag', name: 'Hepatitis B Surface Antigen (HBsAg)', price: 60 },
    { id: 'hcv-ab', name: 'Hepatitis C Antibody', price: 60 },
    { id: 'hiv-ab', name: 'HIV Antibody Test', price: 55 },
    { id: 'syphilis', name: 'Syphilis Serology (VDRL/RPR)', price: 50 },
    { id: 'gram-stain', name: 'Gram Stain', price: 40 },
    { id: 'zn-stain', name: 'Ziehl-Neelsen Stain', price: 40 },
    { id: 'ca125', name: 'CA-125 (Cancer Antigen 125)', price: 65 },
    { id: 'psa', name: 'Prostate-Specific Antigen (PSA)', price: 60 },
    { id: 'lft', name: 'Liver Function Tests (LFTs)', price: 55 },
    { id: 'kidney-function', name: 'Kidney Function Tests', price: 55 },
    { id: 'electrolyte-panel', name: 'Electrolyte Panel', price: 50 },
    { id: 'crp', name: 'C-Reactive Protein (CRP)', price: 50 },
    { id: 'rf', name: 'Rheumatoid Factor (RF)', price: 50 },
    { id: 'ana', name: 'Antinuclear Antibody (ANA)', price: 60 },
    { id: 'bone-marrow', name: 'Bone Marrow Aspiration and Biopsy', price: 80 },
    { id: 'ihc', name: 'Immunohistochemistry (IHC)', price: 75 },
    { id: 'fna', name: 'Fine Needle Aspiration (FNA) Cytology', price: 70 },
    { id: 'pap-smear', name: 'Pap Smear', price: 45 },
    { id: 'sputum-culture', name: 'Sputum Culture', price: 50 },
    { id: 'throat-culture', name: 'Throat Culture', price: 50 },
    { id: 'viral-load', name: 'Viral Load Testing', price: 70 },
    { id: 'ferritin', name: 'Ferritin', price: 50 },
    { id: 'iron-studies', name: 'Iron Studies (TIBC, Serum Iron)', price: 55 },
    { id: 'folate', name: 'Folate Level', price: 50 },
    { id: 'vitamin-b12', name: 'Vitamin B12 Level', price: 50 },
    { id: 'troponin', name: 'Troponin', price: 60 },
    { id: 'bnp', name: 'B-Type Natriuretic Peptide (BNP)', price: 65 },
    { id: 'ldh', name: 'Lactate Dehydrogenase (LDH)', price: 50 },
    { id: 'bun', name: 'Blood Urea Nitrogen (BUN)', price: 40 }
];
    
    // Test search functionality
    if (testSearch) {
        testSearch.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            if (searchTerm.length > 0) {
                const filteredTests = availableTests.filter(test => 
                    test.name.toLowerCase().includes(searchTerm) &&
                    !selectedTests.some(selected => selected.id === test.id)
                );
                showDropdown(filteredTests);
            } else {
                hideDropdown();
            }
        });
        
        testSearch.addEventListener('focus', function() {
            if (this.value.length > 0) {
                const searchTerm = this.value.toLowerCase();
                const filteredTests = availableTests.filter(test => 
                    test.name.toLowerCase().includes(searchTerm) &&
                    !selectedTests.some(selected => selected.id === test.id)
                );
                showDropdown(filteredTests);
            }
        });
        
        // Hide dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!testSearch.contains(e.target) && !testDropdown.contains(e.target)) {
                hideDropdown();
            }
        });
    }
    
    // Show dropdown with filtered tests
    function showDropdown(tests) {
        if (tests.length === 0) {
            testDropdown.innerHTML = '<div class="dropdown-item">No tests found</div>';
        } else {
            testDropdown.innerHTML = tests.map(test => `
                <div class="dropdown-item" data-test-id="${test.id}">
                    <span class="test-name">${test.name}</span>
                    <span class="test-price">GHS${test.price}</span>
                </div>
            `).join('');
            
            // Add click listeners to dropdown items
            testDropdown.querySelectorAll('.dropdown-item').forEach(item => {
                item.addEventListener('click', function() {
                    const testId = this.dataset.testId;
                    const test = availableTests.find(t => t.id === testId);
                    if (test) {
                        addTest(test);
                        testSearch.value = '';
                        hideDropdown();
                    }
                });
            });
        }
        testDropdown.classList.add('show');
    }
    
    // Hide dropdown
    function hideDropdown() {
        testDropdown.classList.remove('show');
    }
    
    // Add test to selected list
    function addTest(test) {
        if (!selectedTests.some(selected => selected.id === test.id)) {
            selectedTests.push(test);
            updateSelectedTestsDisplay();
            updateBillingSummary();
        }
    }
    
    // Remove test from selected list
    function removeTest(testId) {
        selectedTests = selectedTests.filter(test => test.id !== testId);
        updateSelectedTestsDisplay();
        updateBillingSummary();
    }
    
    // Update selected tests display
    function updateSelectedTestsDisplay() {
        if (selectedTests.length === 0) {
            selectedTestsContainer.innerHTML = '<p style="color: #666; font-style: italic;">No tests selected</p>';
        } else {
            selectedTestsContainer.innerHTML = selectedTests.map(test => `
                <div class="selected-test-item">
                    <div class="test-info">
                        <div class="test-name">${test.name}</div>
                        <div class="test-price">$${test.price}</div>
                    </div>
                    <button class="remove-test" onclick="removeTest('${test.id}')">Remove</button>
                </div>
            `).join('');
        }
    }
    
    // Initialize display
    updateSelectedTestsDisplay();
    updateBillingSummary();
    
    // Load and display patients
    loadPatients();
    
    // Make removeTest globally accessible
    window.removeTest = removeTest;
    
    // Patient search and filter functionality
    const searchField = document.getElementById('search-field');
    const patientSearchInput = document.getElementById('patient-search');
    const searchBtn = document.getElementById('search-btn');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    
    let allPatients = []; // Store all patients for filtering
    let filteredPatients = []; // Store filtered results
    
    // Load all patients for search functionality
    function loadAllPatients() {
        allPatients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
        filteredPatients = [...allPatients];
    }
    
    // Initialize search
    loadAllPatients();
    
    // Search functionality
    if (patientSearchInput) {
        patientSearchInput.addEventListener('input', function() {
            performSearch();
        });
        
        patientSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // Search button
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    // Clear search
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', clearSearch);
    }
    
    // Perform search based on selected field and search term
    function performSearch() {
        const searchTerm = patientSearchInput.value.toLowerCase().trim();
        const selectedField = searchField.value;
        
        if (!searchTerm) {
            filteredPatients = [...allPatients];
        } else {
            filteredPatients = allPatients.filter(patient => {
                switch (selectedField) {
                    case 'name':
                        return patient.name.toLowerCase().includes(searchTerm);
                    case 'id':
                        return patient.id.toLowerCase().includes(searchTerm);
                    case 'contact':
                        return patient.phone.toLowerCase().includes(searchTerm);
                    case 'gender':
                        return patient.gender.toLowerCase().includes(searchTerm);
                    case 'doctor':
                        return patient.requestingDoctor && patient.requestingDoctor.toLowerCase().includes(searchTerm);
                    case 'all':
                    default:
                        return (
                            patient.name.toLowerCase().includes(searchTerm) ||
                            patient.id.toLowerCase().includes(searchTerm) ||
                            patient.phone.toLowerCase().includes(searchTerm) ||
                            patient.gender.toLowerCase().includes(searchTerm) ||
                            (patient.requestingDoctor && patient.requestingDoctor.toLowerCase().includes(searchTerm)) ||
                            (patient.diagnosis && patient.diagnosis.toLowerCase().includes(searchTerm))
                        );
                }
            });
        }
        
        displayFilteredPatients();
    }
    
    // Clear search and show all patients
    function clearSearch() {
        patientSearchInput.value = '';
        searchField.value = 'all';
        filteredPatients = [...allPatients];
        displayFilteredPatients();
    }
    
    // Display filtered patients
    function displayFilteredPatients() {
        const tbody = document.querySelector('.patients-table tbody');
        
        if (filteredPatients.length === 0) {
            if (allPatients.length === 0) {
                // No patients registered yet
                tbody.innerHTML = `
                    <tr>
                        <td colspan="10" style="text-align: center; padding: 40px; color: #666; font-style: italic;">
                            No patients registered yet. Click "Add New Patient" to get started.
                        </td>
                    </tr>
                `;
            } else {
                // Search returned no results
                tbody.innerHTML = `
                    <tr>
                        <td colspan="10" style="text-align: center; padding: 40px; color: #666; font-style: italic;">
                            No patients found matching your search criteria.
                        </td>
                    </tr>
                `;
            }
        } else {
            tbody.innerHTML = filteredPatients.map(patient => `
                <tr>
                    <td>${patient.id}</td>
                    <td>${patient.name}</td>
                    <td>${patient.age}</td>
                    <td>${patient.gender}</td>
                    <td>${patient.phone}</td>
                    <td>${patient.requestingDoctor || 'N/A'}</td>
                    <td>${patient.diagnosis || 'N/A'}</td>
                <td>N/A</td>
                    <td>$${(patient.totalCost || 0).toFixed(2)}</td>
                    <td>
                        <button class="action-btn view-btn" onclick="viewPatient('${patient.id}')">View</button>
                        <button class="action-btn edit-btn" onclick="editPatient('${patient.id}')">Edit</button>
                        <button class="action-btn delete-btn" onclick="deletePatient('${patient.id}')">Delete</button>
                        <button class="action-btn invoice-btn" onclick="generateInvoice('${patient.id}')">Invoice</button>
                    </td>
                </tr>
            `).join('');
        }
    }
    
    // Doctor selection functionality
    const doctorSearch = document.getElementById('doctor-search');
    const doctorDropdown = document.getElementById('doctor-dropdown');
    const selectedDoctorDisplay = document.getElementById('selected-doctor-display');
    
    // Available doctors data
    const availableDoctors = [
        { id: 'dr-smith', name: 'Dr. John Smith', phone: '+233-20-123-4567' },
        { id: 'dr-johnson', name: 'Dr. Sarah Johnson', phone: '+233-24-234-5678' },
        { id: 'dr-williams', name: 'Dr. Michael Williams', phone: '+233-26-345-6789' },
        { id: 'dr-brown', name: 'Dr. Emily Brown', phone: '+233-27-456-7890' },
        { id: 'dr-davis', name: 'Dr. David Davis', phone: '+233-28-567-8901' },
        { id: 'dr-miller', name: 'Dr. Lisa Miller', phone: '+233-29-678-9012' },
        { id: 'dr-wilson', name: 'Dr. Robert Wilson', phone: '+233-30-789-0123' },
        { id: 'dr-moore', name: 'Dr. Jennifer Moore', phone: '+233-31-890-1234' },
        { id: 'dr-taylor', name: 'Dr. Christopher Taylor', phone: '+233-32-901-2345' },
        { id: 'dr-anderson', name: 'Dr. Amanda Anderson', phone: '+233-33-012-3456' }
    ];
    
    // Doctor search functionality
    if (doctorSearch) {
        doctorSearch.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            if (searchTerm.length > 0) {
                const filteredDoctors = availableDoctors.filter(doctor => 
                    doctor.name.toLowerCase().includes(searchTerm) ||
                    doctor.phone.includes(searchTerm)
                );
                showDoctorDropdown(filteredDoctors);
            } else {
                hideDoctorDropdown();
            }
        });
        
        doctorSearch.addEventListener('focus', function() {
            if (this.value.length > 0) {
                const searchTerm = this.value.toLowerCase();
                const filteredDoctors = availableDoctors.filter(doctor => 
                    doctor.name.toLowerCase().includes(searchTerm) ||
                    doctor.phone.includes(searchTerm)
                );
                showDoctorDropdown(filteredDoctors);
            }
        });
        
        // Hide dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!doctorSearch.contains(e.target) && !doctorDropdown.contains(e.target)) {
                hideDoctorDropdown();
            }
        });
    }
    
    // Show doctor dropdown
    function showDoctorDropdown(doctors) {
        if (doctors.length === 0) {
            doctorDropdown.innerHTML = '<div class="doctor-item">No doctors found</div>';
        } else {
            doctorDropdown.innerHTML = doctors.map(doctor => `
                <div class="doctor-item" data-doctor-id="${doctor.id}">
                    <span class="doctor-name">${doctor.name}</span>
                    <span class="doctor-phone">${doctor.phone}</span>
                </div>
            `).join('');
            
            // Add click listeners to dropdown items
            doctorDropdown.querySelectorAll('.doctor-item').forEach(item => {
                item.addEventListener('click', function() {
                    const doctorId = this.dataset.doctorId;
                    const doctor = availableDoctors.find(d => d.id === doctorId);
                    if (doctor) {
                        selectDoctor(doctor);
                        doctorSearch.value = '';
                        hideDoctorDropdown();
                    }
                });
            });
        }
        doctorDropdown.classList.add('show');
    }
    
    // Hide doctor dropdown
    function hideDoctorDropdown() {
        doctorDropdown.classList.remove('show');
    }
    
    // Select doctor
    function selectDoctor(doctor) {
        selectedDoctor = doctor;
        updateSelectedDoctorDisplay();
    }
    
    // Remove selected doctor
    function removeDoctor() {
        selectedDoctor = null;
        updateSelectedDoctorDisplay();
    }
    
    // Update selected doctor display
    function updateSelectedDoctorDisplay() {
        if (selectedDoctor) {
            selectedDoctorDisplay.innerHTML = `
                <div class="doctor-info">
                    <span>${selectedDoctor.name} - ${selectedDoctor.phone}</span>
                    <button class="remove-doctor" onclick="removeDoctor()">Remove</button>
                </div>
            `;
        } else {
            selectedDoctorDisplay.textContent = 'No doctor selected';
        }
    }
    
    // Initialize doctor display
    updateSelectedDoctorDisplay();
    
    // Make removeDoctor globally accessible
    window.removeDoctor = removeDoctor;
    
    // Patient Type Selection Functionality
    const patientTypeRadios = document.querySelectorAll('input[name="patient-type"]');
    const doctorReferralSection = document.getElementById('doctor-referral-section');
    const walkInSection = document.getElementById('walk-in-section');
    const facilityTypeSelect = document.getElementById('facility-type');
    
    // Add event listeners to radio buttons
    patientTypeRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            selectedPatientType = this.value;
            togglePatientTypeSections();
        });
    });
    
    // Toggle between doctor referral and walk-in sections
    function togglePatientTypeSections() {
        if (selectedPatientType === 'doctor-referral') {
            // Show doctor referral section, hide walk-in section
            doctorReferralSection.style.display = 'block';
            walkInSection.style.display = 'none';
            
            // Clear walk-in data
            if (facilityTypeSelect) {
                facilityTypeSelect.value = '';
            }
        } else {
            // Show walk-in section, hide doctor referral section
            doctorReferralSection.style.display = 'none';
            walkInSection.style.display = 'block';
            
            // Clear doctor data
            selectedDoctor = null;
            updateSelectedDoctorDisplay();
            if (doctorSearch) {
                doctorSearch.value = '';
            }
        }
    }
    
    // Initialize sections on page load
    togglePatientTypeSections();

    // Add test button after a short delay to ensure page is fully loaded
    setTimeout(() => {
        // addTestButton(); // Commented out - function not defined
    }, 1000);
});

// Generate sequential patient ID
function generatePatientId() {
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const nextNumber = patients.length + 1;
    return `P${nextNumber.toString().padStart(4, '0')}`;
}

// Save patient to localStorage (temporary storage)
function savePatient(patientData) {
    let patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    patients.push(patientData);
    localStorage.setItem('limsPatients', JSON.stringify(patients));
}

// Calculate total amount
function calculateTotal(selectedTests) {
    const total = selectedTests.reduce((total, test) => total + test.price, 0);
    return total;
}

// Update billing summary
function updateBillingSummary() {
    const subtotal = calculateTotal(selectedTests);
    const finalTotal = subtotal; // No discount in registration
    
    const selectedTestsElement = document.getElementById('selected-tests');
    const subtotalElement = document.getElementById('subtotal-amount');
    const discountElement = document.getElementById('discount-amount');
    const totalAmountElement = document.getElementById('total-amount');
    
    if (selectedTests.length === 0) {
        if (selectedTestsElement) selectedTestsElement.textContent = 'None';
        if (subtotalElement) subtotalElement.textContent = '$0';
        if (discountElement) discountElement.textContent = '$0';
        if (totalAmountElement) totalAmountElement.textContent = '$0';
    } else {
        const testNames = selectedTests.map(test => test.name).join(', ');
        if (selectedTestsElement) selectedTestsElement.textContent = testNames;
        if (subtotalElement) subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
        if (discountElement) discountElement.textContent = '$0';
        if (totalAmountElement) totalAmountElement.textContent = `$${finalTotal.toFixed(2)}`;
    }
}

// Load and display patients in the table
function loadPatients() {
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const tbody = document.querySelector('.patients-table tbody');
    
    if (patients.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align: center; padding: 40px; color: #666; font-style: italic;">
                    No patients registered yet. Click "Add New Patient" to get started.
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = patients.map(patient => `
            <tr>
                <td>${patient.id}</td>
                <td>${patient.name}</td>
                <td>${patient.age}</td>
                <td>${patient.gender}</td>
                <td>${patient.phone}</td>
                <td>${patient.requestingDoctor || 'N/A'}</td>
                <td>${patient.diagnosis || 'N/A'}</td>
                <td>N/A</td>
                <td>$${(patient.totalCost || 0).toFixed(2)}</td>
                <td>
                    <button class="action-btn view-btn" onclick="viewPatient('${patient.id}')">View</button>
                    <button class="action-btn edit-btn" onclick="editPatient('${patient.id}')">Edit</button>
                    <button class="action-btn delete-btn" onclick="deletePatient('${patient.id}')">Delete</button>
                    <button class="action-btn invoice-btn" onclick="generateInvoice('${patient.id}')">Invoice</button>
                </td>
            </tr>
        `).join('');
    }
    
    // Also update the search system
    allPatients = patients;
    filteredPatients = [...patients];
}

// View patient details
function viewPatient(patientId) {
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const patient = patients.find(p => p.id === patientId);
    
    if (patient) {
        const testNames = patient.selectedTests ? patient.selectedTests.map(test => test.name).join(', ') : 'No tests';
        // Payment information removed
        
        alert(`
Patient Details:
ID: ${patient.id}
Name: ${patient.name}
Age: ${patient.age}
Gender: ${patient.gender}
Contact: ${patient.phone}
Email: ${patient.email || 'N/A'}
Address: ${patient.address || 'N/A'}

Emergency Contact:
Name: ${patient.emergencyContact?.name || 'N/A'}
Relationship: ${patient.emergencyContact?.relationship || 'N/A'}
Phone: ${patient.emergencyContact?.phone || 'N/A'}

Insurance Information:
Provider: ${patient.insuranceProvider || 'N/A'}
Policy Number: ${patient.insuranceNumber || 'N/A'}

Patient Type: ${patient.patientType === 'doctor-referral' ? 'Doctor Referral' : 'Walk-in Patient'}

${patient.patientType === 'doctor-referral' ? 
`Medical Information:
Requesting Doctor: ${patient.requestingDoctor || 'N/A'}
Diagnosis: ${patient.diagnosis || 'N/A'}` : 
`Facility Information:
Facility Type: ${patient.facilityType || 'N/A'}
Diagnosis: ${patient.diagnosis || 'N/A'}`}

Tests: ${testNames}

Billing Information:
Subtotal: $${(patient.totalCost || 0).toFixed(2)}
Discount: $${(patient.discountAmount || 0).toFixed(2)} (${patient.discountType || 'None'})
Total Amount: $${(patient.totalCost || 0).toFixed(2)}
Payment information removed - will be implemented later

Registration Date: ${new Date(patient.registrationDate).toLocaleDateString()}
        `);
    }
}

// Edit patient (placeholder for future implementation)
function editPatient(patientId) {
    alert('Edit functionality will be implemented in the next phase.');
}

// Delete patient
function deletePatient(patientId) {
    if (confirm('Are you sure you want to delete this patient?')) {
        let patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
        patients = patients.filter(p => p.id !== patientId);
        localStorage.setItem('limsPatients', JSON.stringify(patients));
        loadPatients(); // Refresh the table
        alert('Patient deleted successfully!');
    }
}

// Generate invoice for patient
function generateInvoice(patientId) {
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const patient = patients.find(p => p.id === patientId);
    
    if (patient) {
        const testNames = patient.selectedTests ? patient.selectedTests.map(test => test.name).join(', ') : 'No tests';
        // Payment information removed
        
        const invoiceContent = `
=== LABORATORY INVOICE ===

Invoice Date: ${new Date().toLocaleDateString()}
Patient ID: ${patient.id}

PATIENT INFORMATION:
Name: ${patient.name}
Age: ${patient.age}
Gender: ${patient.gender}
Contact: ${patient.phone}
Email: ${patient.email || 'N/A'}

EMERGENCY CONTACT:
Name: ${patient.emergencyContact?.name || 'N/A'}
Relationship: ${patient.emergencyContact?.relationship || 'N/A'}
Phone: ${patient.emergencyContact?.phone || 'N/A'}

INSURANCE INFORMATION:
Provider: ${patient.insuranceProvider || 'N/A'}
Policy Number: ${patient.insuranceNumber || 'N/A'}

PATIENT TYPE:
Type: ${patient.patientType === 'doctor-referral' ? 'Doctor Referral' : 'Walk-in Patient'}

${patient.patientType === 'doctor-referral' ? 
`MEDICAL INFORMATION:
Requesting Doctor: ${patient.requestingDoctor || 'N/A'}
Diagnosis: ${patient.diagnosis || 'N/A'}` : 
`FACILITY INFORMATION:
Facility Type: ${patient.facilityType || 'N/A'}
Diagnosis: ${patient.diagnosis || 'N/A'}`}

TESTS PERFORMED:
${patient.selectedTests ? patient.selectedTests.map(test => `- ${test.name}: $${test.price}`).join('\n') : 'No tests'}

BILLING SUMMARY:
Subtotal: $${(patient.totalCost || 0).toFixed(2)}
Discount: $${(patient.discountAmount || 0).toFixed(2)} (${patient.discountType || 'None'})
Total Amount: $${(patient.totalCost || 0).toFixed(2)}
Payment information removed - will be implemented later

Registration Date: ${new Date(patient.registrationDate).toLocaleDateString()}

Thank you for choosing our laboratory!
        `;
        
        // Create a new window with the invoice content
        const invoiceWindow = window.open('', '_blank', 'width=600,height=800');
        invoiceWindow.document.write(`
            <html>
                <head>
                    <title>Invoice - ${patient.name}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        .invoice-header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                        .section { margin: 15px 0; }
                        .section h3 { color: #0077b6; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
                        .billing-summary { background: #f8f9fa; padding: 15px; border-radius: 5px; }
                        .total { font-weight: bold; font-size: 1.2em; color: #0077b6; }
                        @media print { body { margin: 0; } }
                    </style>
                </head>
                <body>
                    <div class="invoice-header">
                        <h1>LABORATORY INVOICE</h1>
                        <p>Date: ${new Date().toLocaleDateString()}</p>
                        <p>Patient ID: ${patient.id}</p>
                    </div>
                    
                    <div class="section">
                        <h3>PATIENT INFORMATION</h3>
                        <p><strong>Name:</strong> ${patient.name}</p>
                        <p><strong>Age:</strong> ${patient.age}</p>
                        <p><strong>Gender:</strong> ${patient.gender}</p>
                        <p><strong>Contact:</strong> ${patient.phone}</p>
                        <p><strong>Email:</strong> ${patient.email || 'N/A'}</p>
                    </div>
                    
                    <div class="section">
                        <h3>EMERGENCY CONTACT</h3>
                        <p><strong>Name:</strong> ${patient.emergencyContact?.name || 'N/A'}</p>
                        <p><strong>Relationship:</strong> ${patient.emergencyContact?.relationship || 'N/A'}</p>
                        <p><strong>Phone:</strong> ${patient.emergencyContact?.phone || 'N/A'}</p>
                    </div>
                    
                    <div class="section">
                        <h3>INSURANCE INFORMATION</h3>
                        <p><strong>Provider:</strong> ${patient.insuranceProvider || 'N/A'}</p>
                        <p><strong>Policy Number:</strong> ${patient.insuranceNumber || 'N/A'}</p>
                    </div>
                    
                    <div class="section">
                        <h3>PATIENT TYPE</h3>
                        <p><strong>Type:</strong> ${patient.patientType === 'doctor-referral' ? 'Doctor Referral' : 'Walk-in Patient'}</p>
                    </div>
                    
                    <div class="section">
                        <h3>${patient.patientType === 'doctor-referral' ? 'MEDICAL INFORMATION' : 'FACILITY INFORMATION'}</h3>
                        ${patient.patientType === 'doctor-referral' ? 
                            `<p><strong>Requesting Doctor:</strong> ${patient.requestingDoctor || 'N/A'}</p>` : 
                            `<p><strong>Facility Type:</strong> ${patient.facilityType || 'N/A'}</p>`
                        }
                        <p><strong>Diagnosis:</strong> ${patient.diagnosis || 'N/A'}</p>
                    </div>
                    
                    <div class="section">
                        <h3>TESTS PERFORMED</h3>
                        ${patient.selectedTests ? patient.selectedTests.map(test => `<p>- ${test.name}: $${test.price}</p>`).join('') : 'No tests'}
                    </div>
                    
                    <div class="section billing-summary">
                        <h3>BILLING SUMMARY</h3>
                        <p><strong>Subtotal:</strong> $${(patient.totalCost || 0).toFixed(2)}</p>
                        <p><strong>Discount:</strong> $${(patient.discountAmount || 0).toFixed(2)} (${patient.discountType || 'None'})</p>
                        <p class="total"><strong>Total Amount:</strong> $${(patient.totalCost || 0).toFixed(2)}</p>
                        <p><strong>Payment information removed - will be implemented later</strong></p>
                    </div>
                    
                    <div class="section">
                        <p><strong>Registration Date:</strong> ${new Date(patient.registrationDate).toLocaleDateString()}</p>
                        <p style="text-align: center; margin-top: 30px; font-style: italic;">Thank you for choosing our laboratory!</p>
                    </div>
                    
                    <script>
                        window.onload = function() {
                            window.print();
                        }
                    </script>
                </body>
            </html>
        `);
        invoiceWindow.document.close();
    }
}

// Payment status display function removed - will be implemented later

// Payment collection function removed - will be implemented later

/*
// Payment collection function removed - will be implemented later
function collectPayment(patientId) {
    // Payment functionality removed
    console.log('Payment collection disabled - will be implemented later');
}
*/

/*
// Payment confirmation function removed - will be implemented later
function showPaymentConfirmation(patient, paymentRecord, paymentStatus) {
    // Create confirmation modal if it doesn't exist
    let confirmationModal = document.getElementById('paymentConfirmationModal');
    if (!confirmationModal) {
        confirmationModal = document.createElement('div');
        confirmationModal.className = 'modal fade payment-confirmation-modal';
        confirmationModal.id = 'paymentConfirmationModal';
        confirmationModal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Payment Confirmation</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <!-- Content will be dynamically inserted -->
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-primary" onclick="printReceipt()">Print Receipt</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(confirmationModal);
    }

    // Determine confirmation icon and message
    let iconClass = 'success';
    let statusMessage = 'Payment Successful!';
    let statusDescription = 'The payment has been processed successfully.';

    if (paymentStatus === 'partial') {
        iconClass = 'partial';
        statusMessage = 'Partial Payment Received';
        statusDescription = 'A partial payment has been recorded.';
    } else if (paymentStatus === 'overpaid') {
        statusMessage = 'Payment Complete (Overpaid)';
        statusDescription = 'Payment received with excess amount.';
    }

    // Calculate remaining balance
    const remainingBalance = Math.max(0, (patient.totalCost || 0) - (patient.amountPaid || 0));

    // Update modal content
    const modalBody = confirmationModal.querySelector('.modal-body');
    modalBody.innerHTML = `
        <div class="text-center">
            <div class="payment-confirmation-icon ${iconClass}">
                ${paymentStatus === 'paid' || paymentStatus === 'overpaid' ? '✅' : '⚠️'}
            </div>
            <h4 class="mb-3">${statusMessage}</h4>
            <p class="text-muted">${statusDescription}</p>
        </div>

        <div class="payment-confirmation-details">
            <div class="confirmation-row">
                <span>Patient Name:</span>
                <span><strong>${patient.name}</strong></span>
            </div>
            <div class="confirmation-row">
                <span>Patient ID:</span>
                <span>${patient.id}</span>
            </div>
            <div class="confirmation-row">
                <span>Payment Amount:</span>
                <span><strong>$${paymentRecord.amount.toFixed(2)}</strong></span>
            </div>
            <div class="confirmation-row">
                <span>Payment Method:</span>
                <span>${paymentRecord.method}</span>
            </div>
            <div class="confirmation-row">
                <span>Receipt Number:</span>
                <span>${paymentRecord.receiptNumber}</span>
            </div>
            <div class="confirmation-row">
                <span>Collected By:</span>
                <span>${paymentRecord.collectedBy}</span>
            </div>
            <div class="confirmation-row">
                <span>Date & Time:</span>
                <span>${new Date(paymentRecord.date).toLocaleString()}</span>
            </div>
            ${paymentRecord.notes ? `
            <div class="confirmation-row">
                <span>Notes:</span>
                <span>${paymentRecord.notes}</span>
            </div>
            ` : ''}
            <div class="confirmation-row">
                <span>Total Amount Paid:</span>
                <span><strong>$${(patient.amountPaid || 0).toFixed(2)}</strong></span>
            </div>
            <div class="confirmation-row">
                <span>Total Cost:</span>
                <span>$${(patient.totalCost || 0).toFixed(2)}</span>
            </div>
            <div class="confirmation-row">
                <span>Remaining Balance:</span>
                <span><strong>$${remainingBalance.toFixed(2)}</strong></span>
            </div>
            <div class="confirmation-row">
                <span>Payment Status:</span>
                <span><strong>${getPaymentStatusDisplay(paymentStatus)}</strong></span>
            </div>
        </div>

        <div class="alert alert-info mt-3">
            <strong>Payment Reference:</strong> ${paymentRecord.reference}<br>
            <small>Keep this reference for any future inquiries.</small>
        </div>
    `;

    // Show confirmation modal
    const modal = new bootstrap.Modal(confirmationModal);
    modal.show();
}

// Function to generate payment reference
function generatePaymentReference() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `PAY-${timestamp}-${random}`.toUpperCase();
}

// Function to print receipt (placeholder)
function printReceipt() {
    // This would integrate with a receipt printing system
    alert('Receipt printing functionality would be implemented here.');
    // In a real system, this would open a print dialog or send to a receipt printer
}

// Function to validate payment amount
function validatePaymentAmount(paymentAmount, currentAmountPaid, totalCost) {
    if (paymentAmount <= 0) {
        return { valid: false, message: 'Payment amount must be greater than 0' };
    }
    
    const remainingBalance = totalCost - currentAmountPaid;
    
    if (paymentAmount > remainingBalance * 2) {
        return { 
            valid: false, 
            message: `Payment amount ($${paymentAmount.toFixed(2)}) is more than double the remaining balance ($${remainingBalance.toFixed(2)}). Please verify the amount.` 
        };
    }
    
    return { valid: true };
}

// Helper function to close payment modal
function closePaymentModal(modal, paymentModal) {
    try {
        if (modal) {
            modal.hide();
        } else {
            // Fallback close
            paymentModal.style.display = 'none';
            paymentModal.classList.remove('show');
            document.body.classList.remove('modal-open');
            const backdrop = document.querySelector('.modal-backdrop');
            if (backdrop) backdrop.remove();
        }
    } catch (error) {
        console.error('Error closing payment modal:', error);
        // Fallback to basic modal hide
        paymentModal.style.display = 'none';
        paymentModal.classList.remove('show');
        document.body.classList.remove('modal-open');
        const backdrop = document.querySelector('.modal-backdrop');
        if (backdrop) backdrop.remove();
    }
}

// Function to set up payment verification handlers
function setupPaymentVerificationHandlers(patient) {
    // Patient Paid Checkbox
    const patientPaidCheckbox = document.getElementById('patientPaidCheckbox');
    if (patientPaidCheckbox) {
        patientPaidCheckbox.addEventListener('change', function() {
            console.log('Payment checkbox changed:', this.checked);
            updatePatientPaymentStatus(patient.id, this.checked);
        });
    }
    
    // Check Payment Status button
    const checkPaymentStatusBtn = document.getElementById('checkPaymentStatus');
    if (checkPaymentStatusBtn) {
        checkPaymentStatusBtn.addEventListener('click', function() {
            console.log('Checking payment status for patient:', patient.id);
            checkPatientPaymentStatus(patient.id);
        });
    }
    
    // Refresh Payment Info button
    const refreshPaymentInfoBtn = document.getElementById('refreshPaymentInfo');
    if (refreshPaymentInfoBtn) {
        refreshPaymentInfoBtn.addEventListener('click', function() {
            console.log('Refreshing payment info for patient:', patient.id);
            refreshPatientPaymentInfo(patient.id);
        });
    }
}

// Function to update patient payment status based on checkbox
function updatePatientPaymentStatus(patientId, hasPaid) {
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const patientIndex = patients.findIndex(p => p.id === patientId);
    
    if (patientIndex === -1) {
        console.error('Patient not found');
        return;
    }
    
    // Update payment status
    patients[patientIndex].paymentStatus = hasPaid ? 'Paid' : 'Pending';
    
    // If marking as paid and no payment method specified, set a default
    if (hasPaid && !patients[patientIndex].paymentMethod) {
        patients[patientIndex].paymentMethod = 'Cash'; // Default method
    }
    
    // If marking as not paid, clear payment method
    if (!hasPaid) {
        patients[patientIndex].paymentMethod = null;
    }
    
    // Save updated patient data
    localStorage.setItem('limsPatients', JSON.stringify(patients));
    
    // Update the display
    updatePaymentStatusDisplay(patients[patientIndex]);
    updatePaymentSummary(patients[patientIndex]);
    
    console.log(`Patient ${patientId} payment status updated to: ${hasPaid ? 'Paid' : 'Pending'}`);
}

// Function to check patient payment status
function checkPatientPaymentStatus(patientId) {
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const patient = patients.find(p => p.id === patientId);
    
    if (!patient) {
        alert('Patient not found');
        return;
    }
    
    // Show payment status display
    const paymentStatusDisplay = document.getElementById('paymentStatusDisplay');
    if (paymentStatusDisplay) {
        paymentStatusDisplay.style.display = 'block';
        
        // Update status information
        updatePaymentStatusDisplay(patient);
        
        // Show success message
        const checkBtn = document.getElementById('checkPaymentStatus');
        if (checkBtn) {
            const originalText = checkBtn.innerHTML;
            checkBtn.innerHTML = '<i class="icon">✅</i> Status Checked';
            checkBtn.classList.remove('btn-info');
            checkBtn.classList.add('btn-success');
            
            // Reset button after 2 seconds
            setTimeout(() => {
                checkBtn.innerHTML = originalText;
                checkBtn.classList.remove('btn-success');
                checkBtn.classList.add('btn-info');
            }, 2000);
        }
    }
}

// Function to refresh patient payment info
function refreshPatientPaymentInfo(patientId) {
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const patient = patients.find(p => p.id === patientId);
    
    if (!patient) {
        alert('Patient not found');
        return;
    }
    
    // Update payment status display
    updatePaymentStatusDisplay(patient);
    
    // Update payment summary
    updatePaymentSummary(patient);
    
    // Show success message
    const refreshBtn = document.getElementById('refreshPaymentInfo');
    if (refreshBtn) {
        const originalText = refreshBtn.innerHTML;
        refreshBtn.innerHTML = '<i class="icon">✅</i> Info Refreshed';
        refreshBtn.classList.remove('btn-secondary');
        refreshBtn.classList.add('btn-success');
        
        // Reset button after 2 seconds
        setTimeout(() => {
            refreshBtn.innerHTML = originalText;
            refreshBtn.classList.remove('btn-success');
            refreshBtn.classList.add('btn-secondary');
        }, 2000);
    }
}

// Function to update payment status display
function updatePaymentStatusDisplay(patient) {
    const currentPaymentStatus = document.getElementById('currentPaymentStatus');
    const currentPaymentMethod = document.getElementById('currentPaymentMethod');
    const lastPaymentDate = document.getElementById('lastPaymentDate');
    const lastReceiptNumber = document.getElementById('lastReceiptNumber');
    const lastCollectedBy = document.getElementById('lastCollectedBy');
    
    if (currentPaymentStatus) {
        currentPaymentStatus.innerHTML = getPaymentStatusDisplay(patient.paymentStatus || 'Pending');
    }
    
    if (currentPaymentMethod) {
        currentPaymentMethod.innerHTML = patient.paymentMethod || 'Not specified';
    }
    
    if (lastPaymentDate) {
        if (patient.paymentHistory && patient.paymentHistory.length > 0) {
            const lastPayment = patient.paymentHistory[patient.paymentHistory.length - 1];
            lastPaymentDate.innerHTML = new Date(lastPayment.date).toLocaleDateString();
        } else {
            lastPaymentDate.innerHTML = 'No payments recorded';
        }
    }
    
    if (lastReceiptNumber) {
        if (patient.paymentHistory && patient.paymentHistory.length > 0) {
            const lastPayment = patient.paymentHistory[patient.paymentHistory.length - 1];
            lastReceiptNumber.innerHTML = lastPayment.receiptNumber || 'N/A';
        } else {
            lastReceiptNumber.innerHTML = 'N/A';
        }
    }
    
    if (lastCollectedBy) {
        if (patient.paymentHistory && patient.paymentHistory.length > 0) {
            const lastPayment = patient.paymentHistory[patient.paymentHistory.length - 1];
            lastCollectedBy.innerHTML = lastPayment.collectedBy || 'N/A';
        } else {
            lastCollectedBy.innerHTML = 'N/A';
        }
    }
}

// Function to update payment summary
function updatePaymentSummary(patient) {
    const totalCost = patient.totalCost || 0;
    const amountPaid = patient.amountPaid || 0;
    const balance = totalCost - amountPaid;
    
    // Update balance in payment amount field
    const paymentAmountField = document.getElementById('paymentAmount');
    if (paymentAmountField) {
        paymentAmountField.value = balance.toFixed(2);
    }
    
    // Update payment summary display
    const balanceElement = document.querySelector('.payment-row.total .amount');
    if (balanceElement) {
        balanceElement.innerHTML = `$${balance.toFixed(2)}`;
    }
}
*/

// Test function to create a sample patient for testing
// function createTestPatient() {
//     const testPatient = {
//         id: 'P0001',
//         name: 'John Doe',
//         age: '30',
//         gender: 'Male',
//         phone: '+233-20-123-4567',
//         email: 'john.doe@email.com',
//         address: '123 Test Street, Accra',
//         emergencyContact: {
//             name: 'Jane Doe',
//             relationship: 'Spouse',
//             phone: '+233-24-234-5678'
//         },
//         insuranceProvider: 'NHIS',
//         insuranceNumber: 'NHIS123456',
//         patientType: 'doctor-referral',
//         requestingDoctor: 'Dr. Smith',
//         diagnosis: 'Routine checkup',
//         selectedTests: [
//             { id: 'cbc', name: 'Complete Blood Count (CBC)', price: 50 },
//             { id: 'blood-sugar', name: 'Blood Sugar Test', price: 30 }
//         ],
//         totalCost: 80,
//         registrationDate: new Date().toISOString(),
//         paymentStatus: 'pending',
//         amountPaid: 0,
//         paymentHistory: []
//     };
    
//     let patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
//     patients.push(testPatient);
//     localStorage.setItem('limsPatients', JSON.stringify(patients));
    
//     console.log('Test patient created:', testPatient);
//     loadPatients(); // Refresh the table
// }

// // Make test functions globally accessible
// window.createTestPatient = createTestPatient;
// window.testPaymentModal = testPaymentModal;
// window.addTestButton = addTestButton;

// // Test function to verify payment modal functionality
// function testPaymentModal() {
//     console.log('Testing payment modal functionality...');
    
//     try {
//         // Create a test patient
//         const testPatient = {
//             id: 'TEST001',
//             name: 'Test Patient',
//             totalCost: 150.00,
//             amountPaid: 50.00,
//             paymentStatus: 'partial'
//         };
        
//         // Call the payment collection function
//         collectPayment('TEST001');
        
//         // After a short delay, check if form fields are editable
//         setTimeout(() => {
//             const paymentAmount = document.getElementById('paymentAmount');
//             const paymentMethod = document.getElementById('paymentMethod');
//             const receiptNumber = document.getElementById('receiptNumber');
//             const paymentNotes = document.getElementById('paymentNotes');
//             const collectedBy = document.getElementById('collectedBy');
            
//             console.log('=== Payment Modal Field Analysis ===');
//             console.log('Payment Amount field:', paymentAmount);
//             console.log('Payment Method field:', paymentMethod);
//             console.log('Receipt Number field:', receiptNumber);
//             console.log('Payment Notes field:', paymentNotes);
//             console.log('Collected By field:', collectedBy);
            
//             if (paymentAmount) {
//                 console.log('✅ Payment Amount is editable:', !paymentAmount.readOnly && !paymentAmount.disabled);
//                 console.log('Payment Amount value:', paymentAmount.value);
//             } else {
//                 console.error('❌ Payment Amount field not found');
//             }
            
//             if (paymentMethod) {
//                 console.log('✅ Payment Method is editable:', !paymentMethod.disabled);
//             } else {
//                 console.error('❌ Payment Method field not found');
//             }
            
//             if (receiptNumber) {
//                 console.log('✅ Receipt Number is editable:', !receiptNumber.readOnly && !receiptNumber.disabled);
//             } else {
//                 console.error('❌ Receipt Number field not found');
//             }
            
//             if (paymentNotes) {
//                 console.log('✅ Payment Notes is editable:', !paymentNotes.readOnly && !paymentNotes.disabled);
//             } else {
//                 console.error('❌ Payment Notes field not found');
//             }
            
//             if (collectedBy) {
//                 console.log('✅ Collected By is editable:', !collectedBy.readOnly && !collectedBy.disabled);
//             } else {
//                 console.error('❌ Collected By field not found');
//             }
            
//             console.log('=== End Analysis ===');
//         }, 1000);
        
//     } catch (error) {
//         console.error('❌ Error in testPaymentModal:', error);
//         alert('Error testing payment modal: ' + error.message);
//     }
// }

// // Add test button to the page
// function addTestButton() {
//     const testButton = document.createElement('button');
//     testButton.textContent = 'Test Payment Modal';
//     testButton.className = 'btn btn-warning';
//     testButton.style.position = 'fixed';
//     testButton.style.top = '10px';
//     testButton.style.right = '10px';
//     testButton.style.zIndex = '9999';
//     testButton.onclick = testPaymentModal;
//     document.body.appendChild(testButton);
    
//     // Add system check button
//     const systemCheckButton = document.createElement('button');
//     systemCheckButton.textContent = 'System Check';
//     systemCheckButton.className = 'btn btn-info';
//     systemCheckButton.style.position = 'fixed';
//     systemCheckButton.style.top = '50px';
//     systemCheckButton.style.right = '10px';
//     systemCheckButton.style.zIndex = '9999';
//     systemCheckButton.onclick = performSystemCheck;
//     document.body.appendChild(systemCheckButton);
    
//     // Add billing verification button
//     const billingButton = document.createElement('button');
//     billingButton.textContent = 'Check Billing';
//     billingButton.className = 'btn btn-success';
//     billingButton.style.position = 'fixed';
//     billingButton.style.top = '90px';
//     billingButton.style.right = '10px';
//     billingButton.style.zIndex = '9999';
//     billingButton.onclick = verifyBillingAccuracy;
//     document.body.appendChild(billingButton);
// }

// // Comprehensive error checking function
// function performSystemCheck() {
//     console.log('🔍 Performing comprehensive system check...');
    
//     const errors = [];
//     const warnings = [];
//     const success = [];
    
//     // Check required HTML elements
//     const requiredElements = [
//         'add-patient-modal',
//         'patient-form',
//         'add-patient-btn',
//         'paymentCollectionModal',
//         'paymentConfirmationModal',
//         'user-info',
//         'patient-search',
//         'search-field',
//         'test-search',
//         'test-dropdown',
//         'selected-tests-container',
//         'doctor-search',
//         'doctor-dropdown',
//         'selected-doctor-display'
//     ];
    
//     requiredElements.forEach(elementId => {
//         const element = document.getElementById(elementId);
//         if (element) {
//             success.push(`✅ ${elementId} found`);
//         } else {
//             errors.push(`❌ ${elementId} missing`);
//         }
//     });
    
//     // Check Bootstrap availability
//     if (typeof bootstrap !== 'undefined') {
//         success.push('✅ Bootstrap JS loaded');
//     } else {
//         warnings.push('⚠️ Bootstrap JS not detected');
//     }
    
//     // Check localStorage availability
//     try {
//         localStorage.setItem('test', 'test');
//         localStorage.removeItem('test');
//         success.push('✅ localStorage available');
//     } catch (error) {
//         errors.push('❌ localStorage not available');
//     }
    
//     // Check current user
//     const currentUser = JSON.parse(localStorage.getItem('limsUser') || 'null');
//     if (currentUser) {
//         success.push('✅ User logged in');
//     } else {
//         warnings.push('⚠️ No user logged in');
//     }
    
//     // Check for patients data
//     const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
//     if (patients.length > 0) {
//         success.push(`✅ ${patients.length} patients found in database`);
//     } else {
//         warnings.push('⚠️ No patients in database');
//     }
    
//     // Check for available tests
//     if (typeof availableTests !== 'undefined' && availableTests.length > 0) {
//         success.push(`✅ ${availableTests.length} tests available`);
//     } else {
//         warnings.push('⚠️ No tests available');
//     }
    
//     // Check for available doctors
//     if (typeof availableDoctors !== 'undefined' && availableDoctors.length > 0) {
//         success.push(`✅ ${availableDoctors.length} doctors available`);
//     } else {
//         warnings.push('⚠️ No doctors available');
//     }
    
//     // Display results
//     console.log('=== SYSTEM CHECK RESULTS ===');
//     console.log('✅ SUCCESS:', success.length, 'items');
//     success.forEach(item => console.log(item));
    
//     if (warnings.length > 0) {
//         console.log('⚠️ WARNINGS:', warnings.length, 'items');
//         warnings.forEach(item => console.log(item));
//     }
    
//     if (errors.length > 0) {
//         console.log('❌ ERRORS:', errors.length, 'items');
//         errors.forEach(item => console.log(item));
//     }
    
//     console.log('=== END SYSTEM CHECK ===');
    
//     // Return summary
//     return {
//         success: success.length,
//         warnings: warnings.length,
//         errors: errors.length,
//         total: success.length + warnings.length + errors.length
//     };
// }

// // Make system check globally accessible
// window.performSystemCheck = performSystemCheck;

// // Function to verify billing accuracy
// function verifyBillingAccuracy() {
//     console.log('=== Billing Accuracy Verification ===');
    
//     const subtotal = calculateTotal(selectedTests);
//     const billingSummaryTotal = document.getElementById('total-amount')?.textContent?.replace('$', '') || '0';
//     const billingSummarySubtotal = document.getElementById('subtotal-amount')?.textContent?.replace('$', '') || '0';
    
//     console.log('Selected Tests:', selectedTests);
//     console.log('Calculated Subtotal:', subtotal);
//     console.log('Billing Summary Subtotal:', billingSummarySubtotal);
//     console.log('Billing Summary Total:', billingSummaryTotal);
//     console.log('Tests count:', selectedTests.length);
    
//     const isAccurate = Math.abs(subtotal - parseFloat(billingSummaryTotal)) < 0.01;
//     console.log('Billing Accuracy:', isAccurate ? '✅ ACCURATE' : '❌ INACCURATE');
    
//     return {
//         isAccurate,
//         calculatedTotal: subtotal,
//         displayedTotal: parseFloat(billingSummaryTotal),
//         selectedTests: selectedTests
//     };
// }

// // Make system check globally accessible
// window.performSystemCheck = performSystemCheck;
// window.verifyBillingAccuracy = verifyBillingAccuracy;