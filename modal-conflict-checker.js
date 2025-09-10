// Modal Conflict Checker
// This script checks for conflicts that might interfere with payment modal

console.log('🔍 Modal Conflict Checker Loaded');

function checkModalConflicts() {
    console.log('=== CHECKING FOR MODAL CONFLICTS ===');
    
    const conflicts = [];
    const warnings = [];
    const success = [];
    
    // 1. Check for multiple modals with same ID
    const modalIds = ['add-patient-modal', 'paymentCollectionModal', 'paymentConfirmationModal'];
    modalIds.forEach(id => {
        const elements = document.querySelectorAll(`#${id}`);
        if (elements.length > 1) {
            conflicts.push(`❌ Multiple elements with ID "${id}" found (${elements.length})`);
        } else if (elements.length === 1) {
            success.push(`✅ Element with ID "${id}" found once`);
        } else {
            warnings.push(`⚠️ Element with ID "${id}" not found`);
        }
    });
    
    // 2. Check for conflicting event listeners
    const paymentModal = document.getElementById('paymentCollectionModal');
    if (paymentModal) {
        // Check if modal has conflicting styles
        const computedStyle = window.getComputedStyle(paymentModal);
        const issues = [];
        
        if (computedStyle.pointerEvents === 'none') {
            issues.push('pointer-events: none');
        }
        if (computedStyle.opacity === '0') {
            issues.push('opacity: 0');
        }
        if (computedStyle.display === 'none') {
            issues.push('display: none');
        }
        if (computedStyle.visibility === 'hidden') {
            issues.push('visibility: hidden');
        }
        
        if (issues.length > 0) {
            conflicts.push(`❌ Payment modal has conflicting styles: ${issues.join(', ')}`);
        } else {
            success.push('✅ Payment modal styles look good');
        }
    }
    
    // 3. Check for form field conflicts
    const formFields = ['paymentAmount', 'paymentMethod', 'receiptNumber', 'paymentNotes', 'collectedBy'];
    formFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            const computedStyle = window.getComputedStyle(field);
            const issues = [];
            
            if (field.disabled) {
                issues.push('disabled attribute');
            }
            if (field.readOnly) {
                issues.push('readOnly attribute');
            }
            if (computedStyle.pointerEvents === 'none') {
                issues.push('pointer-events: none');
            }
            if (computedStyle.opacity === '0') {
                issues.push('opacity: 0');
            }
            if (computedStyle.display === 'none') {
                issues.push('display: none');
            }
            
            if (issues.length > 0) {
                conflicts.push(`❌ Field "${fieldId}" has issues: ${issues.join(', ')}`);
            } else {
                success.push(`✅ Field "${fieldId}" looks good`);
            }
        } else {
            warnings.push(`⚠️ Field "${fieldId}" not found`);
        }
    });
    
    // 4. Check for Bootstrap conflicts
    if (typeof bootstrap !== 'undefined') {
        success.push('✅ Bootstrap is loaded');
        
        // Check for multiple Bootstrap instances
        const bootstrapElements = document.querySelectorAll('[data-bs-toggle="modal"]');
        if (bootstrapElements.length > 0) {
            success.push(`✅ Found ${bootstrapElements.length} Bootstrap modal triggers`);
        }
    } else {
        conflicts.push('❌ Bootstrap not loaded');
    }
    
    // 5. Check for z-index conflicts
    const modals = document.querySelectorAll('.modal');
    const zIndexes = [];
    modals.forEach(modal => {
        const zIndex = window.getComputedStyle(modal).zIndex;
        if (zIndex !== 'auto') {
            zIndexes.push({ id: modal.id, zIndex: parseInt(zIndex) });
        }
    });
    
    if (zIndexes.length > 1) {
        zIndexes.sort((a, b) => a.zIndex - b.zIndex);
        success.push(`✅ Modal z-indexes: ${zIndexes.map(m => `${m.id}:${m.zIndex}`).join(', ')}`);
    }
    
    // 6. Check for event listener conflicts
    const windowClickListeners = getEventListeners ? getEventListeners(window) : null;
    if (windowClickListeners && windowClickListeners.click) {
        warnings.push(`⚠️ Found ${windowClickListeners.click.length} window click listeners`);
    }
    
    // 7. Check for CSS conflicts
    const conflictingSelectors = [
        '.modal input[disabled]',
        '.modal input[readonly]',
        '.modal * { pointer-events: none; }',
        '.modal * { opacity: 0; }'
    ];
    
    conflictingSelectors.forEach(selector => {
        try {
            const elements = document.querySelectorAll(selector);
            if (elements.length > 0) {
                conflicts.push(`❌ Found elements matching conflicting selector: ${selector}`);
            }
        } catch (e) {
            // Invalid selector, ignore
        }
    });
    
    // Display results
    console.log('=== CONFLICT CHECK RESULTS ===');
    console.log('✅ SUCCESS:', success.length, 'items');
    success.forEach(item => console.log(item));
    
    if (warnings.length > 0) {
        console.log('⚠️ WARNINGS:', warnings.length, 'items');
        warnings.forEach(item => console.log(item));
    }
    
    if (conflicts.length > 0) {
        console.log('❌ CONFLICTS:', conflicts.length, 'items');
        conflicts.forEach(item => console.log(item));
    }
    
    console.log('=== END CONFLICT CHECK ===');
    
    return {
        success: success.length,
        warnings: warnings.length,
        conflicts: conflicts.length,
        total: success.length + warnings.length + conflicts.length
    };
}

// Function to fix common conflicts
function fixModalConflicts() {
    console.log('=== FIXING MODAL CONFLICTS ===');
    
    // Fix payment modal styles
    const paymentModal = document.getElementById('paymentCollectionModal');
    if (paymentModal) {
        paymentModal.style.pointerEvents = 'auto';
        paymentModal.style.opacity = '1';
        paymentModal.style.display = 'block';
        paymentModal.style.visibility = 'visible';
        console.log('✅ Fixed payment modal styles');
    }
    
    // Fix form field styles
    const formFields = ['paymentAmount', 'paymentMethod', 'receiptNumber', 'paymentNotes', 'collectedBy'];
    formFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.disabled = false;
            field.readOnly = false;
            field.style.pointerEvents = 'auto';
            field.style.opacity = '1';
            field.style.display = 'block';
            field.style.visibility = 'visible';
            console.log(`✅ Fixed field ${fieldId}`);
        }
    });
    
    // Remove any conflicting backdrops
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => {
        if (backdrop.parentNode) {
            backdrop.parentNode.removeChild(backdrop);
            console.log('✅ Removed conflicting backdrop');
        }
    });
    
    console.log('=== CONFLICTS FIXED ===');
}

// Function to test modal interaction
function testModalInteraction() {
    console.log('=== TESTING MODAL INTERACTION ===');
    
    const paymentModal = document.getElementById('paymentCollectionModal');
    if (!paymentModal) {
        console.log('❌ Payment modal not found');
        return;
    }
    
    // Test modal visibility
    const isVisible = paymentModal.offsetParent !== null;
    console.log(`Modal visible: ${isVisible}`);
    
    // Test form fields
    const formFields = ['paymentAmount', 'paymentMethod', 'receiptNumber', 'paymentNotes', 'collectedBy'];
    formFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            const canFocus = field.offsetParent !== null && !field.disabled && !field.readOnly;
            console.log(`Field ${fieldId} can focus: ${canFocus}`);
            
            if (canFocus) {
                try {
                    field.focus();
                    console.log(`✅ Field ${fieldId} focused successfully`);
                } catch (e) {
                    console.log(`❌ Field ${fieldId} focus failed: ${e.message}`);
                }
            }
        }
    });
}

// Make functions globally accessible
window.checkModalConflicts = checkModalConflicts;
window.fixModalConflicts = fixModalConflicts;
window.testModalInteraction = testModalInteraction;

console.log('🔧 Modal conflict checker functions available:');
console.log('- checkModalConflicts()');
console.log('- fixModalConflicts()');
console.log('- testModalInteraction()');
