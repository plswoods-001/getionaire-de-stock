// Déclarations des données et des compteurs
let produits = [];
let journalMouvements = [];
let nextProductId = 1; // Compteur pour attribuer automatiquement un ID unique

// Références aux éléments HTML
const productForm = document.getElementById('productForm');
const movementForm = document.getElementById('movementForm');
const productSelect = document.getElementById('productSelect');
const stockBody = document.getElementById('stockBody');
const moveButton = document.querySelector('.move-btn');


/**
* 1. Gère l'ajout d'un nouveau produit par l'utilisateur.
*/
function handleProductSubmit(event) {
    event.preventDefault();

    const nameInput = document.getElementById('productName');
    const stockInput = document.getElementById('initialStock');
   
    const nom = nameInput.value.trim();
    const stockInitial = parseInt(stockInput.value);

    if (nom === "" || stockInitial < 0) {
        alert("Veuillez entrer un nom et un stock initial valide.");
        return;
    }

    // Créer le nouvel objet produit
    const nouveauProduit = {
        id: nextProductId++, // Assigner l'ID et l'incrémenter
        nom: nom,
        stockInitial: stockInitial
    };
   
    produits.push(nouveauProduit);
   
    // Mettre à jour l'interface (appel de la fonction dans la partie 2)
    updateUI();
   
    // Vider le formulaire produit
    productForm.reset();
}


/**
* 2. Gère l'ajout d'un nouveau mouvement (entrée ou sortie).
*/
function handleMovementSubmit(event) {
    event.preventDefault();
   
    const produitId = parseInt(productSelect.value);
    const quantite = parseInt(document.getElementById('quantityInput').value);
    const typeMouvement = document.querySelector('input[name="movementType"]:checked').value;

    if (isNaN(produitId) || quantite <= 0) {
        alert("Veuillez sélectionner un produit et entrer une quantité valide.");
        return;
    }

    // Créer l'objet mouvement
    const nouveauMouvement = {
        produitId: produitId,
        type: typeMouvement,
        quantite: quantite
    };
   
    journalMouvements.push(nouveauMouvement);
   
    // Mettre à jour l'affichage (appel de la fonction dans la partie 2)
    afficherStock();
   
    // Réinitialiser le formulaire de mouvement (sauf la sélection)
    document.getElementById('quantityInput').value = 1;
}


/**
* 3. Calcule les totaux d'entrées et sorties.
*/
function calculerMouvements() {
    const totaux = {};
    produits.forEach(p => {
        // La clé de l'objet totaux est l'ID du produit
        totaux[p.id] = { entrees: 0, sorties: 0 };
    });

    journalMouvements.forEach(mouvement => {
        const id = mouvement.produitId;
        const qte = mouvement.quantite;
       
        // S'assurer que le produit existe toujours dans la liste
        if (totaux[id]) {
            if (mouvement.type === 'entree') {
                totaux[id].entrees += qte;
            } else if (mouvement.type === 'sortie') {
                totaux[id].sorties += qte;
            }
        }
    });
    return totaux;
}

// SUITE DU CODE DANS LA PARTIE 2 CI-DESSOUS// SUITE DU CODE DEPUIS LA PARTIE 1

/**
* 4. Met à jour le tableau d'état des stocks.
*/
function afficherStock() {
    const totauxMouvements = calculerMouvements();
    stockBody.innerHTML = ''; // Nettoyer le tableau

    if (produits.length === 0) {
        stockBody.innerHTML = '<tr><td colspan="6">Aucun produit n\'a encore été ajouté.</td></tr>';
        return;
    }

    produits.forEach(produit => {
        const id = produit.id;
        const stockInitial = produit.stockInitial;
        const totalEntrees = totauxMouvements[id].entrees;
        const totalSorties = totauxMouvements[id].sorties;
       
        // --- FORMULE CLÉ DE STOCK (comme dans Excel) ---
        // Stock Actuel = Stock Initial + Total Entrées - Total Sorties
        const stockActuel = stockInitial + totalEntrees - totalSorties;
        // ---------------------------

        const row = stockBody.insertRow();
       
        row.insertCell().textContent = id;
        row.insertCell().textContent = produit.nom;
        row.insertCell().textContent = stockInitial;
        row.insertCell().textContent = totalEntrees;
        row.insertCell().textContent = totalSorties;

        const actualStockCell = row.insertCell();
        actualStockCell.textContent = stockActuel;

        // Stock Alerte : Mettre en évidence les stocks faibles (< 10)
        if (stockActuel > 10) {
            actualStockCell.classList.add('stock-ok');
        } else if (stockActuel >= 0) {
             actualStockCell.style.backgroundColor = '#f8d7da'; // Fond rouge pâle
        } else {
             actualStockCell.style.backgroundColor = '#6c757d'; // Stock négatif (Erreur?)
             actualStockCell.style.color = 'white';
        }
    });
}


/**
* 5. Met à jour la liste déroulante des produits pour le formulaire de mouvement.
*/
function remplirSelectProduits() {
    productSelect.innerHTML = ''; // Nettoyer la liste
   
    if (produits.length === 0) {
        productSelect.innerHTML = '<option value="" disabled selected>Ajoutez d\'abord des produits ci-dessus...</option>';
        productSelect.disabled = true;
        moveButton.disabled = true;
        return;
    }
   
    productSelect.disabled = false;
    moveButton.disabled = false;

    // Ajouter l'option par défaut
    const defaultOption = document.createElement('option');
    defaultOption.value = "";
    defaultOption.textContent = "Sélectionnez un produit...";
    defaultOption.disabled = true;
    defaultOption.selected = true;
    productSelect.appendChild(defaultOption);

    // Ajouter tous les produits créés par l'utilisateur
    produits.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = `[${p.id}] ${p.nom}`;
        productSelect.appendChild(option);
    });
}

/**
* 6. Fonction principale pour mettre à jour l'interface complète (UI).
*/
function updateUI() {
    remplirSelectProduits();
    afficherStock();
}


// --- Écouteurs d'événements à l'initialisation ---
document.addEventListener('DOMContentLoaded', () => {
    // Écouteur pour le formulaire de CRÉATION de produit
    productForm.addEventListener('submit', handleProductSubmit);
   
    // Écouteur pour le formulaire d'ENREGISTREMENT de mouvement
    movementForm.addEventListener('submit', handleMovementSubmit);
   
    // Afficher l'état initial
    updateUI();
});