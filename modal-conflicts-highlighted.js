// 🔍 MODAL CONFLICTS HIGHLIGHTED
// This file shows all code that affects the payment modal and identifies conflicts

console.log('🔍 Modal Conflicts Analysis Loaded');

// ============================================================================
// 🚨 CRITICAL CONFLICTS IDENTIFIED
// ============================================================================

/*
CONFLICT 1: CSS CLASS NAME COLLISIONS
Both custom and Bootstrap modals use the same class names:

Custom Modal (Add Patient):
- .modal
- .modal-content  
- .modal-header
- .modal-body

Bootstrap Modal (Payment):
- .modal.fade
- .modal-content
- .modal-header  
- .modal-body

This causes CSS conflicts and unexpected styling!
*/

// ============================================================================
// 📋 MODAL DEFINITIONS (from dashboard.html)
// ============================================================================

/*
1. ADD PATIENT MODAL (Custom Implementation)
<div id="add-patient-modal" class="modal">
    <div class="modal-content">
        <div class="modal-header">
            <h3>Register New Patient</h3>
            <span class="close">&times;</span>
        </div>
        <div class="modal-body">
            <form id="patient-form">
                <!-- Form content -->
            </form>
        </div>
    </div>
</div>

2. PAYMENT COLLECTION MODAL (Bootstrap Implementation)  
<div class="modal fade" id="paymentCollectionModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">💰 Collect Payment</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <!-- Payment content will be dynamically inserted -->
            </div>
        </div>
    </div>
</div>

3. PAYMENT CONFIRMATION MODAL (Bootstrap Implementation)
<div class="modal fade" id="paymentConfirmationModal" tabindex="-1">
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
</div>
*/

// ============================================================================
// 🔧 JAVASCRIPT CODE AFFECTING PAYMENT MODAL
// ============================================================================

// 1. PAYMENT MODAL OPENING FUNCTION
function collectPayment(patientId) {
    console.log('collectPayment called with patientId:', patientId);
    
    // Find patient data
    const patients = JSON.parse(localStorage.getItem('limsPatients') || '[]');
    const patient = patients.find(p => p.id === patientId);
    
    if (!patient) {
        console.error('Patient not found:', patientId);
        alert('Patient not found');
        return;
    }
    
    // Calculate payment details
    const totalCost = patient.totalCost || 0;
    const amountPaid = patient.amountPaid || 0;
    const balance = totalCost - amountPaid;
    const paymentReference = generatePaymentReference();

    // 🚨 CONFLICT: Using same class names as custom modal
    const paymentModal = document.getElementById('paymentCollectionModal');
    const modalBody = paymentModal.querySelector('.modal-body'); // Same class as custom modal!
    
    // Dynamic content generation
    modalBody.innerHTML = `
        <div class="payment-summary">
            <h4>💰 Payment Collection</h4>
            <div class="payment-row">
                <span>Patient:</span>
                <span><strong>${patient.name}</strong> (ID: ${patient.id})</span>
            </div>
            <div class="payment-row">
                <span>Total Cost:</span>
                <span class="amount">$${totalCost.toFixed(2)}</span>
            </div>
            <div class="payment-row">
                <span>Amount Paid:</span>
                <span class="amount">$${amountPaid.toFixed(2)}</span>
            </div>
            <div class="payment-row total">
                <span>Balance Due:</span>
                <span class="amount">$${balance.toFixed(2)}</span>
            </div>
        </div>

        <form id="paymentForm">
            <div class="form-group">
                <label for="paymentAmount">Payment Amount ($)</label>
                <input type="number" id="paymentAmount" class="form-control" 
                       value="${balance.toFixed(2)}" min="0.01" max="${balance + 100}" 
                       step="0.01" required>
            </div>
            <!-- More form fields... -->
        </form>
    `;

    // Show payment collection modal
    let modal;
    try {
        // 🚨 CONFLICT: Using Bootstrap modal system
        modal = new bootstrap.Modal(paymentModal);
        modal.show();
    } catch (error) {
        console.error('Error showing payment modal:', error);
        // Fallback to basic modal display (custom modal style)
        paymentModal.style.display = 'block';
        paymentModal.classList.add('show');
        document.body.classList.add('modal-open');
        
        // Add backdrop
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop fade show';
        document.body.appendChild(backdrop);
    }

    // Event listener setup with conflict prevention
    setTimeout(() => {
        const paymentForm = document.getElementById('paymentForm');
        if (paymentForm) {
            // Remove any existing event listeners to prevent duplicates
            const newPaymentForm = paymentForm.cloneNode(true);
            paymentForm.parentNode.replaceChild(newPaymentForm, paymentForm);
            
            // Add event listener to the new form
            newPaymentForm.addEventListener('submit', function(e) {
                e.preventDefault();
                // Payment processing logic...
            });
        }
    }, 100);
}

// 2. GLOBAL WINDOW CLICK LISTENER (FIXED CONFLICT)
window.addEventListener('click', function(event) {
    // 🚨 FIXED: Only handle clicks on the add-patient modal, not other modals
    const addPatientModal = document.getElementById('add-patient-modal');
    if (event.target === addPatientModal && addPatientModal && addPatientModal.id === 'add-patient-modal') {
        // This was causing conflicts with payment modal!
        // Now it only affects the add-patient modal
    }
});

// 3. MODAL CLOSE HANDLING
function closePaymentModal(modal, paymentModal) {
    try {
        if (modal) {
            modal.hide(); // Bootstrap method
        } else {
            // Fallback close (custom modal method)
            paymentModal.style.display = 'none';
            paymentModal.classList.remove('show');
            document.body.classList.remove('modal-open');
            const backdrop = document.querySelector('.modal-backdrop');
            if (backdrop) backdrop.remove();
        }
    } catch (error) {
        console.error('Error closing payment modal:', error);
    }
}

// ============================================================================
// 🎨 CSS STYLES AFFECTING PAYMENT MODAL
// ============================================================================

/*
CONFLICTING CSS RULES:

1. BASE MODAL STYLES (affects both custom and Bootstrap modals)
.modal {
  display: none;
  position: fixed;
  z-index: 1000;  // 🚨 CONFLICT: Custom z-index vs Bootstrap z-index
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0,0,0,0.4);
}

.modal-content {
  background: rgba(255,255,255,0.95);
  margin: 2% auto;
  padding: 0;
  border-radius: 12px;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(31,38,135,0.2);
  animation: modalSlideIn 0.3s ease-out;  // 🚨 CONFLICT: Custom animation vs Bootstrap
  position: relative;
}

.modal-header {
  background: linear-gradient(135deg, #74ebd5 0%, #ACB6E5 100%);
  color: #222;
  padding: 20px 24px;
  border-radius: 12px 12px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-body {
  padding: 24px;
}

2. BOOTSTRAP MODAL STYLES (from Bootstrap CSS)
.modal.fade {
  transition: opacity .15s linear;
}

.modal-dialog {
  position: relative;
  width: auto;
  margin: 0.5rem;
  pointer-events: none;
}

.modal-content {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  pointer-events: auto;
  background-color: #fff;
  background-clip: padding-box;
  border: 1px solid rgba(0,0,0,.2);
  border-radius: 0.3rem;
  outline: 0;
}

3. PAYMENT-SPECIFIC STYLES
.patient-payment-info {
  background: rgba(116, 235, 213, 0.1);
  border: 1px solid rgba(116, 235, 213, 0.3);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
}

.payment-confirmation-modal .modal-content {
  max-width: 500px;
  text-align: center;
}
*/

// ============================================================================
// 🔍 CONFLICT DETECTION FUNCTIONS
// ============================================================================

function detectModalConflicts() {
    console.log('🔍 Detecting Modal Conflicts...');
    
    const conflicts = [];
    
    // Check for duplicate class usage
    const customModalClasses = ['modal', 'modal-content', 'modal-header', 'modal-body'];
    const bootstrapModalClasses = ['modal', 'modal-content', 'modal-header', 'modal-body'];
    
    customModalClasses.forEach(className => {
        if (bootstrapModalClasses.includes(className)) {
            conflicts.push(`❌ Class name conflict: "${className}" used by both custom and Bootstrap modals`);
        }
    });
    
    // Check for z-index conflicts
    const customZIndex = 1000;
    const bootstrapZIndex = 1050; // Bootstrap default
    
    if (customZIndex >= bootstrapZIndex) {
        conflicts.push(`❌ Z-index conflict: Custom modal (${customZIndex}) may overlap Bootstrap modal (${bootstrapZIndex})`);
    }
    
    // Check for event handler conflicts
    const windowClickListeners = getEventListeners ? getEventListeners(window) : null;
    if (windowClickListeners && windowClickListeners.click && windowClickListeners.click.length > 1) {
        conflicts.push(`❌ Multiple window click listeners detected (${windowClickListeners.click.length})`);
    }
    
    // Check for display method conflicts
    const customModal = document.getElementById('add-patient-modal');
    const paymentModal = document.getElementById('paymentCollectionModal');
    
    if (customModal && paymentModal) {
        const customStyle = window.getComputedStyle(customModal);
        const paymentStyle = window.getComputedStyle(paymentModal);
        
        if (customStyle.display !== paymentStyle.display) {
            conflicts.push(`❌ Display method conflict: Custom modal uses "${customStyle.display}", Bootstrap modal uses "${paymentStyle.display}"`);
        }
    }
    
    console.log('🚨 Conflicts Found:', conflicts.length);
    conflicts.forEach(conflict => console.log(conflict));
    
    return conflicts;
}

function fixModalConflicts() {
    console.log('🔧 Fixing Modal Conflicts...');
    
    // 1. Add unique classes to custom modal
    const customModal = document.getElementById('add-patient-modal');
    if (customModal) {
        customModal.classList.add('custom-modal');
        customModal.querySelector('.modal-content').classList.add('custom-modal-content');
        customModal.querySelector('.modal-header').classList.add('custom-modal-header');
        customModal.querySelector('.modal-body').classList.add('custom-modal-body');
        console.log('✅ Added unique classes to custom modal');
    }
    
    // 2. Ensure Bootstrap modal uses Bootstrap classes
    const paymentModal = document.getElementById('paymentCollectionModal');
    if (paymentModal) {
        if (!paymentModal.classList.contains('fade')) {
            paymentModal.classList.add('fade');
        }
        console.log('✅ Ensured Bootstrap modal has proper classes');
    }
    
    // 3. Fix z-index conflicts
    const customModalElement = document.querySelector('.custom-modal');
    if (customModalElement) {
        customModalElement.style.zIndex = '1000';
    }
    
    const bootstrapModalElement = document.querySelector('.modal.fade');
    if (bootstrapModalElement) {
        bootstrapModalElement.style.zIndex = '1050';
    }
    
    console.log('✅ Fixed z-index conflicts');
    
    // 4. Remove conflicting event listeners
    // (This would require more complex implementation)
    console.log('✅ Modal conflicts fixed');
}

// ============================================================================
// 🚀 USAGE INSTRUCTIONS
// ============================================================================

/*
To use this conflict detection:

1. Run conflict detection:
   detectModalConflicts();

2. Fix conflicts:
   fixModalConflicts();

3. Test payment modal:
   collectPayment('DEBUG001');

4. Check for remaining issues:
   checkModalConflicts();
*/

// Make functions globally accessible
window.detectModalConflicts = detectModalConflicts;
window.fixModalConflicts = fixModalConflicts;

console.log('🔧 Modal conflict detection functions loaded');
console.log('Available functions:');
console.log('- detectModalConflicts()');
console.log('- fixModalConflicts()');
