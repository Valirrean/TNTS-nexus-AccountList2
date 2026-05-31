let currentRole = 'student'; 

function switchView(viewName, selectedRole) {
    if (selectedRole) {
        currentRole = selectedRole;
    }

    const listContainer = document.getElementById('view-list');
    const profileContainer = document.getElementById('view-profile');
    
    // 1. Safely handle role classes without wiping out other layout classes
    ['student', 'teacher'].forEach(role => {
        listContainer.classList.remove('role-' + role);
        profileContainer.classList.remove('role-' + role);
    });
    listContainer.classList.add('role-' + currentRole);
    profileContainer.classList.add('role-' + currentRole);

    // 2. Dynamic text updating based on current role
    if (currentRole === 'teacher') {
        document.getElementById('list-title-text').innerText = "Teacher Records";
        document.getElementById('profile-title-text').innerText = "Teacher Profile";
    } else {
        document.getElementById('list-title-text').innerText = "Student Records";
        document.getElementById('profile-title-text').innerText = "Student Profile";
    }

    // 3. Strict view toggling: Hide all panels, then reveal the target panel
    document.querySelectorAll('.view').forEach(el => el.classList.add('hidden'));
    
    const targetView = document.getElementById('view-' + viewName);
    if (targetView) {
        targetView.classList.remove('hidden');
    }

    // 4. Main Page Header display logic
    const pageHeader = document.getElementById('main-page-header');
    if (viewName === 'blank') {
        pageHeader.classList.add('hidden');
    } else {
        pageHeader.classList.remove('hidden');
    }

    // 5. Sidebar Navigation highlight tracking
    if (viewName !== 'blank') {
        document.querySelectorAll('.sidebar-list li').forEach(li => li.classList.remove('active'));
        
        // Keeps the main account list tab active when digging into details
        const navTab = document.getElementById('nav-account-list');
        if (navTab) navTab.classList.add('active'); 
    }

    // 6. Reset profile settings when moving back to lists or selection screens
    if (viewName === 'selection' || viewName === 'list') {
        if (typeof resetAllGeneralSettings === "function") {
            resetAllGeneralSettings();
        }
    }
}

function handleSidebarClick(element, targetView) {
    document.querySelectorAll('.sidebar-list li').forEach(li => li.classList.remove('active'));
    element.classList.add('active');
    switchView(targetView, 'student'); 
}

function handleModalTrackChange(trackValue) {
    const sectionSelect = document.getElementById('modal-input-section');
    if (trackValue === 'TVL') {
        sectionSelect.disabled = false;
        sectionSelect.className = "section-enabled";
    } else {
        sectionSelect.disabled = true;
        sectionSelect.className = "section-disabled";
    }
}

function openModal(modalType) {
    if(modalType === 'edit' && document.getElementById('btn-edit-details').classList.contains('cooldown-active')) return;
    if(modalType === 'password' && document.getElementById('btn-reset-password').classList.contains('cooldown-active')) return;
    if(modalType === 'deactivate' && document.getElementById('btn-deactivate').classList.contains('cooldown-active')) return;

    document.getElementById('modal-container').classList.remove('hidden');
    document.getElementById('modal-edit-student').classList.add('hidden');
    document.getElementById('modal-edit-teacher').classList.add('hidden');
    document.getElementById('modal-password').classList.add('hidden');
    document.getElementById('modal-deactivate').classList.add('hidden');

    if (modalType === 'edit') {
        if (currentRole === 'teacher') {
            document.getElementById('modal-edit-teacher').classList.remove('hidden');
        } else {
            document.getElementById('modal-edit-student').classList.remove('hidden');
        }
    } else {
        document.getElementById('modal-' + modalType).classList.remove('hidden');
    }
}

function closeModal() {
    document.getElementById('modal-container').classList.add('hidden');
}

function confirmAction(actionType) {
    closeModal();

    if(actionType === 'password') {
        setButtonCooldown('btn-reset-password', 'cooldown-password');
    } else if(actionType === 'deactivate') {
        setButtonCooldown('btn-deactivate', 'cooldown-deactivate');
    }
}

function setButtonCooldown(buttonId, cooldownTextId) {
    const btn = document.getElementById(buttonId);
    const txt = document.getElementById(cooldownTextId);

    btn.classList.add('cooldown-active');
    txt.classList.remove('hidden');
}

function resetAllGeneralSettings() {
    const btnEdit = document.getElementById('btn-edit-details');
    if (btnEdit) btnEdit.classList.remove('cooldown-active');
    const cdEdit = document.getElementById('cooldown-edit');
    if (cdEdit) cdEdit.classList.add('hidden');

    const btnPass = document.getElementById('btn-reset-password');
    if (btnPass) btnPass.classList.remove('cooldown-active');
    const cdPass = document.getElementById('cooldown-password');
    if (cdPass) cdPass.classList.add('hidden');

    const btnDeact = document.getElementById('btn-deactivate');
    if (btnDeact) btnDeact.classList.remove('cooldown-active');
    const cdDeact = document.getElementById('cooldown-deactivate');
    if (cdDeact) cdDeact.classList.add('hidden');

    const sectionSelect = document.getElementById('modal-input-section');
    if (sectionSelect) {
        document.getElementById('modal-input-track').value = "Academics";
        sectionSelect.value = "Lmao";
        sectionSelect.disabled = true;
        sectionSelect.className = "section-disabled";
    }
}
// Global event listener - works no matter when or how views switch!
document.addEventListener('input', (event) => {
    // Only run if the user is typing inside a search input
    if (!event.target.classList.contains('search-input')) return;

    executeMockSearch();
});

// Also trigger the mock search if they explicitly click the magnifying glass button
document.addEventListener('click', (event) => {
    if (event.target.closest('.search-icon-btn')) {
        executeMockSearch();
    }
});

// The core filtering engine
function executeMockSearch() {
    const titleElement = document.getElementById('list-title-text');
    if (!titleElement) return; // Safety exit if title doesn't exist yet

    // 1. Identify if we are currently looking at Student or Teacher Records
    const titleText = titleElement.textContent.toLowerCase();
    const isStudentMode = titleText.includes('student');
    
    // 2. Target only the rows that belong to the active mode
    const targetClass = isStudentMode ? '.student-row' : '.teacher-row';
    const dataRows = document.querySelectorAll(targetClass);

    // 3. Check if any of the search bars have text typed into them
    const searchInputs = document.querySelectorAll('.search-input');
    const textIsEntered = Array.from(searchInputs).some(input => input.value.trim().length > 0);

    // 4. Toggle visibility of the placeholder boxes
    if (textIsEntered) {
        // Hide all rows of the current mode except the very first one
        dataRows.forEach((row, index) => {
            row.style.display = (index === 0) ? 'flex' : 'none';
        });
    } else {
        // If all search bars are empty, bring all 4 rows back
        dataRows.forEach(row => {
            row.style.display = 'flex';
        });
    }
}