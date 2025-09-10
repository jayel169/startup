// Payment Modal Debugging Script
// This script helps debug payment modal issues

console.log('🔍 Payment Modal Debug Script Loaded');

// Debug output function
function debugLog(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️';
    const logMessage = `[${timestamp}] ${prefix} ${message}`;
    
    console.log(logMessage);
    
    // Also output to debug panel
    const debugOutput = document.getElementById('debug-output');
    if (debugOutput) {
        const div = document.createElement('div');
        div.style.color = type === 'error' ? 'red' : type === 'success' ? 'green' : type === 'warning' ? 'orange' : 'black';
        div.textContent = logMessage;
        debugOutput.appendChild(div);
        debugOutput.scrollTop = debugOutput.scrollHeight;
    }
}

// Debug function to test payment modal
function debugPaymentModal() {
    // Clear previous debug output
    const debugOutput = document.getElementById('debug-output');
    if (debugOutput) debugOutput.innerHTML = '';
    
    debugLog('=== PAYMENT MODAL DEBUG START ===');
    
    // 1. Check if Bootstrap is loaded
    debugLog('1. Checking Bootstrap availability...');
    if (typeof bootstrap !== 'undefined') {
        debugLog('Bootstrap is loaded', 'success');
    } else {
        debugLog('Bootstrap is NOT loaded - this will cause modal issues', 'error');
    }
    
    // 2. Check if payment modal exists in DOM
    debugLog('2. Checking payment modal in DOM...');
    const paymentModal = document.getElementById('paymentCollectionModal');
    if (paymentModal) {
        debugLog('Payment modal found in DOM', 'success');
        debugLog(`Modal classes: ${paymentModal.className}`);
        debugLog(`Modal style display: ${paymentModal.style.display}`);
    } else {
        debugLog('Payment modal NOT found in DOM', 'error');
    }
    
    // 3. Check if collectPayment function exists
    debugLog('3. Checking collectPayment function...');
    if (typeof collectPayment === 'function') {
        debugLog('collectPayment function exists', 'success');
    } else {
        debugLog('collectPayment function does NOT exist', 'error');
    }
    
    // 4. Check localStorage for patients
    debugLog('4. Checking patients in localStorage...');
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    debugLog(`Found ${patients.length} patients in localStorage`);
    if (patients.length > 0) {
        debugLog(`Sample patient: ${patients[0].name} (${patients[0].id})`);
    }
    
    // 5. Check current user
    debugLog('5. Checking current user...');
    const currentUser = JSON.parse(localStorage.getItem('limsUser') || 'null');
    if (currentUser) {
        debugLog(`User logged in: ${currentUser.username} (${currentUser.role})`, 'success');
    } else {
        debugLog('No user logged in', 'error');
    }
    
    // 6. Test modal opening with sample data
    debugLog('6. Testing modal opening...');
    if (patients.length > 0) {
        debugLog(`Testing with first patient: ${patients[0].id}`);
        try {
            collectPayment(patients[0].id);
            debugLog('collectPayment called successfully', 'success');
        } catch (error) {
            debugLog(`Error calling collectPayment: ${error.message}`, 'error');
        }
    } else {
        debugLog('No patients available for testing', 'warning');
    }
    
    debugLog('=== PAYMENT MODAL DEBUG END ===');
}

// Function to create a test patient for debugging
function createTestPatientForDebug() {
    debugLog('Creating test patient for debugging...');
    
    const testPatient = {
        id: 'DEBUG001',
        name: 'Debug Test Patient',
        age: '30',
        gender: 'Male',
        phone: '+233-20-123-4567',
        email: 'debug@test.com',
        address: '123 Debug Street',
        emergencyContact: {
            name: 'Debug Emergency',
            relationship: 'Friend',
            phone: '+233-24-234-5678'
        },
        insuranceProvider: 'Test Insurance',
        insuranceNumber: 'TEST123456',
        patientType: 'doctor-referral',
        requestingDoctor: 'Dr. Debug',
        diagnosis: 'Debug testing',
        selectedTests: [
            { id: 'cbc', name: 'Complete Blood Count (CBC)', price: 50 },
            { id: 'blood-sugar', name: 'Blood Sugar Test', price: 30 }
        ],
        totalCost: 80,
        registrationDate: new Date().toISOString(),
        paymentStatus: 'pending',
        amountPaid: 0,
        paymentHistory: []
    };
    
    let patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    patients.push(testPatient);
    localStorage.setItem('limsPatients', JSON.stringify(patients));
    
    debugLog(`Test patient created: ${testPatient.name} (${testPatient.id})`, 'success');
    return testPatient;
}

// Function to check modal form fields
function checkModalFormFields() {
    debugLog('=== CHECKING MODAL FORM FIELDS ===');
    
    const fields = [
        'paymentAmount',
        'paymentMethod', 
        'receiptNumber',
        'paymentNotes',
        'collectedBy'
    ];
    
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            const isEditable = !field.readOnly && !field.disabled;
            const isVisible = field.offsetParent !== null;
            debugLog(`${fieldId}: Found, type: ${field.type || field.tagName}, value: "${field.value}", editable: ${isEditable}, visible: ${isVisible}`, 'success');
            
            // Test if field is actually editable
            if (field.type === 'text' || field.type === 'number' || field.type === 'email') {
                const originalValue = field.value;
                field.value = 'TEST';
                const canEdit = field.value === 'TEST';
                field.value = originalValue;
                debugLog(`${fieldId}: Can edit test: ${canEdit}`);
            }
        } else {
            debugLog(`${fieldId}: NOT FOUND`, 'error');
        }
    });
    
    // Check if form exists
    const form = document.getElementById('paymentForm');
    if (form) {
        debugLog('Payment form found', 'success');
        debugLog(`Form action: ${form.action || 'none'}`);
        debugLog(`Form method: ${form.method || 'none'}`);
    } else {
        debugLog('Payment form NOT FOUND', 'error');
    }
}

// Function to test payment form submission
function testPaymentFormSubmission() {
    debugLog('=== TESTING PAYMENT FORM SUBMISSION ===');
    
    const form = document.getElementById('paymentForm');
    if (form) {
        debugLog('Payment form found', 'success');
        
        // Fill form with test data
        const paymentAmount = document.getElementById('paymentAmount');
        const paymentMethod = document.getElementById('paymentMethod');
        const receiptNumber = document.getElementById('receiptNumber');
        const collectedBy = document.getElementById('collectedBy');
        
        if (paymentAmount) paymentAmount.value = '50.00';
        if (paymentMethod) paymentMethod.value = 'cash';
        if (receiptNumber) receiptNumber.value = 'TEST-RECEIPT-001';
        if (collectedBy) collectedBy.value = 'Debug User';
        
        debugLog('Form filled with test data', 'success');
        
        // Trigger form submission
        const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
        form.dispatchEvent(submitEvent);
        
    } else {
        debugLog('Payment form not found', 'error');
    }
}

// Function to check for common issues
function checkCommonIssues() {
    debugLog('=== CHECKING FOR COMMON ISSUES ===');
    
    // Check for duplicate event listeners
    const paymentModal = document.getElementById('paymentCollectionModal');
    if (paymentModal) {
        const listeners = getEventListeners ? getEventListeners(paymentModal) : 'Event listeners not accessible';
        debugLog(`Modal event listeners: ${listeners}`);
    }
    
    // Check for CSS issues
    const modalBackdrop = document.querySelector('.modal-backdrop');
    if (modalBackdrop) {
        debugLog('Modal backdrop found - might indicate modal not closed properly', 'warning');
    }
    
    // Check for z-index issues
    if (paymentModal) {
        const computedStyle = window.getComputedStyle(paymentModal);
        debugLog(`Modal z-index: ${computedStyle.zIndex}`);
        debugLog(`Modal position: ${computedStyle.position}`);
    }
}

// Enhanced collectPayment function with debugging
function debugCollectPayment(patientId) {
    debugLog(`DEBUG: collectPayment called with patientId: ${patientId}`);
    
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const patient = patients.find(p => p.id === patientId);
    
    if (!patient) {
        debugLog(`Patient not found: ${patientId}`, 'error');
        debugLog(`Available patients: ${patients.map(p => p.id).join(', ')}`);
        return;
    }
    
    debugLog(`Patient found: ${patient.name} (${patient.id})`, 'success');
    
    // Calculate payment details
    const totalCost = patient.totalCost || 0;
    const amountPaid = patient.amountPaid || 0;
    const balance = totalCost - amountPaid;
    
    debugLog(`Payment details - Total: $${totalCost}, Paid: $${amountPaid}, Balance: $${balance}`);
    
    // Check modal
    const paymentModal = document.getElementById('paymentCollectionModal');
    if (!paymentModal) {
        debugLog('Payment modal not found', 'error');
        return;
    }
    
    debugLog('Payment modal found', 'success');
    
    // Show modal with debugging
    try {
        const modal = new bootstrap.Modal(paymentModal);
        modal.show();
        debugLog('Modal shown successfully', 'success');
        
        // Check form fields after a short delay
        setTimeout(() => {
            checkModalFormFields();
        }, 500);
        
    } catch (error) {
        debugLog(`Error showing modal: ${error.message}`, 'error');
    }
}

// Function to test form field editing
function testFormFieldEditing() {
    debugLog('=== TESTING FORM FIELD EDITING ===');
    
    const fields = ['paymentAmount', 'paymentMethod', 'receiptNumber', 'paymentNotes', 'collectedBy'];
    
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            debugLog(`Testing ${fieldId}...`);
            
            // Test basic editing
            const originalValue = field.value;
            field.value = 'TEST_VALUE';
            
            if (field.value === 'TEST_VALUE') {
                debugLog(`${fieldId}: ✅ Can be edited`, 'success');
                field.value = originalValue; // Restore original value
            } else {
                debugLog(`${fieldId}: ❌ Cannot be edited`, 'error');
            }
            
            // Test focus
            try {
                field.focus();
                debugLog(`${fieldId}: ✅ Can be focused`);
            } catch (error) {
                debugLog(`${fieldId}: ❌ Cannot be focused - ${error.message}`, 'error');
            }
            
            // Test click
            try {
                field.click();
                debugLog(`${fieldId}: ✅ Can be clicked`);
            } catch (error) {
                debugLog(`${fieldId}: ❌ Cannot be clicked - ${error.message}`, 'error');
            }
            
        } else {
            debugLog(`${fieldId}: ❌ Field not found`, 'error');
        }
    });
}

// Function to force enable form fields
function forceEnableFormFields() {
    debugLog('=== FORCING FORM FIELDS ENABLED ===');
    
    const fields = ['paymentAmount', 'paymentMethod', 'receiptNumber', 'paymentNotes', 'collectedBy'];
    
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.readOnly = false;
            field.disabled = false;
            field.style.pointerEvents = 'auto';
            field.style.opacity = '1';
            field.style.zIndex = '10002';
            field.style.position = 'relative';
            debugLog(`${fieldId}: ✅ Forced enabled`, 'success');
        }
    });
}

// Function to test z-index and editability
function testPaymentModalZIndex() {
    debugLog('=== TESTING PAYMENT MODAL Z-INDEX AND EDITABILITY ===');
    
    const paymentModal = document.getElementById('paymentCollectionModal');
    if (!paymentModal) {
        debugLog('Payment modal not found', 'error');
        return;
    }
    
    // Check modal z-index
    const modalZIndex = window.getComputedStyle(paymentModal).zIndex;
    debugLog(`Modal z-index: ${modalZIndex}`);
    
    if (parseInt(modalZIndex) >= 9999) {
        debugLog('✅ Modal has high z-index', 'success');
    } else {
        debugLog('❌ Modal z-index too low', 'error');
    }
    
    // Check modal dialog z-index
    const modalDialog = paymentModal.querySelector('.modal-dialog');
    if (modalDialog) {
        const dialogZIndex = window.getComputedStyle(modalDialog).zIndex;
        debugLog(`Modal dialog z-index: ${dialogZIndex}`);
        
        if (parseInt(dialogZIndex) >= 10000) {
            debugLog('✅ Modal dialog has high z-index', 'success');
        } else {
            debugLog('❌ Modal dialog z-index too low', 'error');
        }
    }
    
    // Check form fields
    const fields = ['paymentAmount', 'paymentMethod', 'receiptNumber', 'paymentNotes', 'collectedBy'];
    fields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            const fieldZIndex = window.getComputedStyle(field).zIndex;
            const isEditable = !field.disabled && !field.readOnly;
            const isVisible = field.offsetParent !== null;
            
            debugLog(`${fieldId}: z-index=${fieldZIndex}, editable=${isEditable}, visible=${isVisible}`);
            
            if (isEditable && isVisible) {
                debugLog(`${fieldId}: ✅ Field is editable and visible`, 'success');
            } else {
                debugLog(`${fieldId}: ❌ Field has issues`, 'error');
            }
        } else {
            debugLog(`${fieldId}: ❌ Field not found`, 'error');
        }
    });
    
    // Test if modal is above other elements
    const allElements = document.querySelectorAll('*');
    let elementsAboveModal = 0;
    
    allElements.forEach(element => {
        const elementZIndex = window.getComputedStyle(element).zIndex;
        if (elementZIndex !== 'auto' && parseInt(elementZIndex) > parseInt(modalZIndex)) {
            elementsAboveModal++;
        }
    });
    
    if (elementsAboveModal === 0) {
        debugLog('✅ Modal is above all other elements', 'success');
    } else {
        debugLog(`⚠️ ${elementsAboveModal} elements are above the modal`, 'warning');
    }
}

// Function to test payment verification features
function testPaymentVerification() {
    debugLog('=== TESTING PAYMENT VERIFICATION FEATURES ===');
    
    // Check if verification section exists
    const verificationSection = document.querySelector('.payment-verification-section');
    if (verificationSection) {
        debugLog('✅ Payment verification section found', 'success');
    } else {
        debugLog('❌ Payment verification section not found', 'error');
        return;
    }
    
    // Check if checkbox exists
    const checkbox = document.getElementById('patientPaidCheckbox');
    if (checkbox) {
        debugLog('✅ Patient Paid checkbox found', 'success');
        debugLog(`Checkbox checked: ${checkbox.checked}`, 'info');
    } else {
        debugLog('❌ Patient Paid checkbox not found', 'error');
    }
    
    // Check verification buttons
    const checkBtn = document.getElementById('checkPaymentStatus');
    const refreshBtn = document.getElementById('refreshPaymentInfo');
    
    if (checkBtn) {
        debugLog('✅ Check Payment Status button found', 'success');
    } else {
        debugLog('❌ Check Payment Status button not found', 'error');
    }
    
    if (refreshBtn) {
        debugLog('✅ Refresh Payment Info button found', 'success');
    } else {
        debugLog('❌ Refresh Payment Info button not found', 'error');
    }
    
    // Test checkbox functionality
    if (checkbox) {
        debugLog('Testing checkbox toggle...', 'info');
        const originalState = checkbox.checked;
        checkbox.checked = !checkbox.checked;
        checkbox.dispatchEvent(new Event('change'));
        debugLog(`Checkbox toggled from ${originalState} to ${checkbox.checked}`, 'info');
        
        // Toggle back after a delay
        setTimeout(() => {
            checkbox.checked = originalState;
            checkbox.dispatchEvent(new Event('change'));
            debugLog(`Checkbox restored to original state: ${originalState}`, 'info');
        }, 1000);
    }
    
    // Check status display elements
    const statusDisplay = document.getElementById('paymentStatusDisplay');
    const statusElements = [
        'currentPaymentStatus',
        'currentPaymentMethod', 
        'lastPaymentDate',
        'lastReceiptNumber',
        'lastCollectedBy'
    ];
    
    if (statusDisplay) {
        debugLog('✅ Payment status display found', 'success');
        
        statusElements.forEach(elementId => {
            const element = document.getElementById(elementId);
            if (element) {
                debugLog(`✅ ${elementId} element found`, 'success');
            } else {
                debugLog(`❌ ${elementId} element not found`, 'error');
            }
        });
    } else {
        debugLog('❌ Payment status display not found', 'error');
    }
    
    // Test verification functions
    if (typeof checkPatientPaymentStatus === 'function') {
        debugLog('✅ checkPatientPaymentStatus function available', 'success');
    } else {
        debugLog('❌ checkPatientPaymentStatus function not available', 'error');
    }
    
    if (typeof refreshPatientPaymentInfo === 'function') {
        debugLog('✅ refreshPatientPaymentInfo function available', 'success');
    } else {
        debugLog('❌ refreshPatientPaymentInfo function not available', 'error');
    }
    
    if (typeof updatePaymentStatusDisplay === 'function') {
        debugLog('✅ updatePaymentStatusDisplay function available', 'success');
    } else {
        debugLog('❌ updatePaymentStatusDisplay function not available', 'error');
    }
}

// Make functions globally accessible
window.debugPaymentModal = debugPaymentModal;
window.createTestPatientForDebug = createTestPatientForDebug;
window.checkModalFormFields = checkModalFormFields;
window.testPaymentFormSubmission = testPaymentFormSubmission;
window.checkCommonIssues = checkCommonIssues;
window.debugCollectPayment = debugCollectPayment;
window.testFormFieldEditing = testFormFieldEditing;
window.forceEnableFormFields = forceEnableFormFields;
window.testPaymentModalZIndex = testPaymentModalZIndex;
window.testPaymentVerification = testPaymentVerification;

console.log('🔧 Debug functions available:');
console.log('- debugPaymentModal()');
console.log('- createTestPatientForDebug()');
console.log('- checkModalFormFields()');
console.log('- testPaymentFormSubmission()');
console.log('- checkCommonIssues()');
console.log('- debugCollectPayment(patientId)');
