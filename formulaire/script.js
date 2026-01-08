
const form = document.getElementById('contactForm');
const responseMessage = document.getElementById('response-message');
const btnSubmit = form.querySelector('.btn-submit');
const btnText = btnSubmit.querySelector('.btn-text');
const btnLoader = btnSubmit.querySelector('.btn-loader');
function showError(inputId, message) {
    const errorSpan = document.getElementById(`error-${inputId}`);
    const input = document.getElementById(inputId);
    
    if (errorSpan && input) {
        errorSpan.textContent = message;
        input.classList.add('error');
    }
}

function clearError(inputId) {
    const errorSpan = document.getElementById(`error-${inputId}`);
    const input = document.getElementById(inputId);
    
    if (errorSpan && input) {
        errorSpan.textContent = '';
        input.classList.remove('error');
    }
}
function clearAllErrors() {
    const errorSpans = document.querySelectorAll('.error-message');
    const inputs = document.querySelectorAll('.error');
    
    errorSpans.forEach(span => span.textContent = '');
    inputs.forEach(input => input.classList.remove('error'));
}
function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validatePhone(phone) {
    if (phone === '') return true; 
    const regex = /^(\+212|0)[5-7][0-9]{8}$/;
    return regex.test(phone.replace(/\s/g, ''));
}

function validateForm() {
    let isValid = true;
    clearAllErrors();
    const nom = document.getElementById('nom').value.trim();
    if (nom === '') {
        showError('nom', 'Le nom est obligatoire');
        isValid = false;
    } else if (nom.length < 2) {
        showError('nom', 'Le nom doit contenir au moins 2 caractères');
        isValid = false;
    }
    const email = document.getElementById('email').value.trim();
    if (email === '') {
        showError('email', "L'email est obligatoire");
        isValid = false;
    } else if (!validateEmail(email)) {
        showError('email', "L'email n'est pas valide");
        isValid = false;
    }

    // Validation du téléphone
    const telephone = document.getElementById('telephone').value.trim();
    if (telephone !== '' && !validatePhone(telephone)) {
        showError('telephone', 'Le numéro de téléphone n\'est pas valide (ex: +212 6XX XXX XXX)');
        isValid = false;
    }

    // Validation du sujet
    const sujet = document.getElementById('sujet').value;
    if (sujet === '') {
        showError('sujet', 'Veuillez choisir un sujet');
        isValid = false;
    }

    // Validation du message
    const message = document.getElementById('message').value.trim();
    if (message === '') {
        showError('message', 'Le message est obligatoire');
        isValid = false;
    } else if (message.length < 10) {
        showError('message', 'Le message doit contenir au moins 10 caractères');
        isValid = false;
    }

    // Validation de la checkbox
    const accepte = document.getElementById('accepte').checked;
    if (!accepte) {
        showError('accepte', 'Vous devez accepter les conditions');
        isValid = false;
    }

    return isValid;
}

// Afficher le message de réponse
function displayMessage(message, type) {
    responseMessage.textContent = message;
    responseMessage.className = `response-message ${type}`;
    responseMessage.style.display = 'block';
    
    // Scroll vers le message
    responseMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Masquer le message après 5 secondes
    setTimeout(() => {
        responseMessage.style.display = 'none';
    }, 5000);
}

// Gestion de l'état de chargement du bouton
function setLoadingState(isLoading) {
    if (isLoading) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline-block';
        btnSubmit.disabled = true;
    } else {
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
        btnSubmit.disabled = false;
    }
}

// Validation en temps réel
document.getElementById('nom').addEventListener('blur', function() {
    const nom = this.value.trim();
    if (nom === '') {
        showError('nom', 'Le nom est obligatoire');
    } else if (nom.length < 2) {
        showError('nom', 'Le nom doit contenir au moins 2 caractères');
    } else {
        clearError('nom');
    }
});

document.getElementById('email').addEventListener('blur', function() {
    const email = this.value.trim();
    if (email === '') {
        showError('email', "L'email est obligatoire");
    } else if (!validateEmail(email)) {
        showError('email', "L'email n'est pas valide");
    } else {
        clearError('email');
    }
});

document.getElementById('telephone').addEventListener('blur', function() {
    const telephone = this.value.trim();
    if (telephone !== '' && !validatePhone(telephone)) {
        showError('telephone', 'Le numéro de téléphone n\'est pas valide');
    } else {
        clearError('telephone');
    }
});

document.getElementById('message').addEventListener('blur', function() {
    const message = this.value.trim();
    if (message === '') {
        showError('message', 'Le message est obligatoire');
    } else if (message.length < 10) {
        showError('message', 'Le message doit contenir au moins 10 caractères');
    } else {
        clearError('message');
    }
});

// Soumission du formulaire
form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Valider le formulaire
    if (!validateForm()) {
        displayMessage('Veuillez corriger les erreurs dans le formulaire', 'error');
        return;
    }
    
    // Activer l'état de chargement
    setLoadingState(true);
    
    // Créer un objet FormData
    const formData = new FormData(form);
    
    // Envoyer les données via AJAX
    fetch('traitement.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        setLoadingState(false);
        
        if (data.success) {
            displayMessage(data.message, 'success');
            form.reset(); // Réinitialiser le formulaire
            clearAllErrors();
        } else {
            displayMessage(data.message, 'error');
        }
    })
    .catch(error => {
        setLoadingState(false);
        console.error('Erreur:', error);
        displayMessage('Une erreur est survenue lors de l\'envoi du formulaire', 'error');
    });
});

// Effacer le message de réponse lors de la modification du formulaire
form.addEventListener('input', function() {
    if (responseMessage.style.display === 'block') {
        responseMessage.style.display = 'none';
    }
});