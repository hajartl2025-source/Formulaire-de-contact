<?php
require_once 'config.php';
header('Content-Type: application/json');
function cleanInput($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data);
    return $data;
}
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}
function validatePhone($phone) {
    if (empty($phone)) return true; 
    $phone = preg_replace('/\s+/', '', $phone);
    return preg_match('/^(\+212|0)[5-7][0-9]{8}$/', $phone);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée'
    ]);
    exit;
}
$nom = cleanInput($_POST['nom'] ?? '');
$email = cleanInput($_POST['email'] ?? '');
$telephone = cleanInput($_POST['telephone'] ?? '');
$sujet = cleanInput($_POST['sujet'] ?? '');
$message = cleanInput($_POST['message'] ?? '');
$accepte = isset($_POST['accepte']) ? 1 : 0;
$errors = [];
if (empty($nom)) {
    $errors[] = 'Le nom est obligatoire';
} elseif (strlen($nom) < 2) {
    $errors[] = 'Le nom doit contenir au moins 2 caractères';
}

if (empty($email)) {
    $errors[] = 'L\'email est obligatoire';
} elseif (!validateEmail($email)) {
    $errors[] = 'L\'email n\'est pas valide';
}

if (!empty($telephone) && !validatePhone($telephone)) {
    $errors[] = 'Le numéro de téléphone n\'est pas valide';
}

if (empty($sujet)) {
    $errors[] = 'Le sujet est obligatoire';
}

if (empty($message)) {
    $errors[] = 'Le message est obligatoire';
} elseif (strlen($message) < 10) {
    $errors[] = 'Le message doit contenir au moins 10 caractères';
}

if (!$accepte) {
    $errors[] = 'Vous devez accepter les conditions';
}
if (!empty($errors)) {
    echo json_encode([
        'success' => false,
        'message' => implode(', ', $errors)
    ]);
    exit;
}

try {
    $conn = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $sql = "INSERT INTO contacts (nom, email, telephone, sujet, message, accepte, date_creation) 
            VALUES (:nom, :email, :telephone, :sujet, :message, :accepte, NOW())";
    
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':nom', $nom);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':telephone', $telephone);
    $stmt->bindParam(':sujet', $sujet);
    $stmt->bindParam(':message', $message);
    $stmt->bindParam(':accepte', $accepte, PDO::PARAM_INT);
    if ($stmt->execute())
        
        echo json_encode([
            'success' => true,
            'message' => 'Votre message a été envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Une erreur est survenue lors de l\'enregistrement'
        ]);
    }
    
} catch(PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erreur de connexion à la base de données : ' . $e->getMessage()
    ]);
} finally {
  
    $conn = null;
}


function sendConfirmationEmail($to, $nom) {
    $subject = "Confirmation de réception de votre message";
    $message = "Bonjour $nom,\n\nNous avons bien reçu votre message et nous vous répondrons dans les plus brefs délais.\n\nCordialement,\nL'équipe Support";
    $headers = "From: noreply@votresite.com\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    
    mail($to, $subject, $message, $headers);
}
?>