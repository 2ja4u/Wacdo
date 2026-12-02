let menuEnCours = {};
let etape = 0;

// ACCUEIL

let modeCommande = "";
let numeroCommande = 326;
let numeroTable = "";

function afficherMenu() {
    document.getElementById("ecran-accueil").style.display = "none";
    document.getElementById("ecran-menu").style.display = "flex";
}

document.getElementById("choix-sur-place").addEventListener("click", function () {

    modeCommande = "Sur place";
    document.getElementById("mode-commande").textContent = modeCommande;
    document.getElementById("modal-chevalet").style.display = "flex";
});

document.getElementById("choix-emporter").addEventListener("click", function () {

    modeCommande = "À emporter";
    document.getElementById("mode-commande").textContent = modeCommande;
    document.getElementById("numero-table").textContent = "";
    afficherMenu();
});


// CATEGORIES

let listeCategories = document.getElementById("liste-categories");

fetch("images+json+maquette/JSON/categories.json")
    .then(reponse => reponse.json())
    .then(categories => {

        for (let i = 0; i < categories.length; i++) {

            listeCategories.insertAdjacentHTML("beforeend", `
                <button class="categorie">
                    <img src="images+json+maquette/wacdo${categories[i].image}" alt="">
                    <span>${categories[i].title}</span>
                </button>
            `);

            let nouvelleCategorie = listeCategories.lastElementChild;

            nouvelleCategorie.addEventListener("click", function () {

                document.querySelectorAll(".categorie").forEach(cat => cat.classList.remove("active"));
                nouvelleCategorie.classList.add("active");

                document.getElementById("titre-categorie").textContent = "Nos " + categories[i].title;

                if (categories[i].title === "menus") {
                    document.getElementById("sous-titre-categorie").textContent = "Un sandwich, une friture ou une salade et une boisson";
                } else {
                    document.getElementById("sous-titre-categorie").textContent = "";
                }

                afficherProduits(categories[i].title);
            });
        }

        listeCategories.firstElementChild.classList.add("active");
    })
    .catch(erreur => console.log("Impossible de charger les catégories", erreur));

document.getElementById("fleche-gauche").addEventListener("click", function () {
    listeCategories.scrollBy(-300, 0);
});

document.getElementById("fleche-droite").addEventListener("click", function () {
    listeCategories.scrollBy(300, 0);
});


// PRODUITS

let produitsData = null;

let panier = [];

fetch("images+json+maquette/JSON/produits.json")
    .then(reponse => reponse.json())
    .then(data => {
        produitsData = data;
        afficherProduits("menus");
    })
    .catch(erreur => console.log("Impossible de charger les produits", erreur));

function afficherProduits(nomCategorie) {

    let grilleProduits = document.getElementById("grille-produits");
    grilleProduits.innerHTML = "";

    let produits = produitsData[nomCategorie];

    for (let i = 0; i < produits.length; i++) {

        grilleProduits.insertAdjacentHTML("beforeend", `
            <button class="carte-produit">
                <img src="images+json+maquette/wacdo${produits[i].image}" alt="">
                <span>${produits[i].nom}</span>
                <span>${produits[i].prix.toFixed(2)}€</span>
            </button>
        `);

        let nouveauProduit = grilleProduits.lastElementChild;

        nouveauProduit.addEventListener("click", function () {

            if (nomCategorie === "menus") {
                ouvrirModalMenu(produits[i]);
            } else if (nomCategorie === "boissons") {
                ouvrirModalBoisson(produits[i]);
            } else {
                ajouterAuPanier({
                    nom: produits[i].nom,
                    prix: produits[i].prix,
                    image: produits[i].image,
                    quantite: 1
                });
            }
        });
    }
}


// PANIER

function ajouterAuPanier(nouvelArticle) {

    let articleExistant = panier.find(article => !article.menu && article.nom === nouvelArticle.nom);

    if (articleExistant) {
        articleExistant.quantite += nouvelArticle.quantite;
    } else {
        panier.push(nouvelArticle);
    }

    afficherPanier();
}

function afficherPanier() {

    let listePanier = document.getElementById("articles-panier");
    let total = 0;

    listePanier.innerHTML = "";

    for (let i = 0; i < panier.length; i++) {

        let article = panier[i];

        if (article.menu) {

            let prixMenu = article.menu.prix + (article.supplement || 0);

            listePanier.insertAdjacentHTML("beforeend", `
                <li data-index="${i}">
                    <div class="article">
                        <span>${article.menu.nom} - ${prixMenu.toFixed(2)}€</span>
                        <button class="bouton-supprimer" aria-label="Supprimer ${article.menu.nom}">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                    <ul class="sous-articles">
                        <li>↳ ${article.frite.nom}</li>
                        <li>↳ ${article.boisson.nom}</li>
                    </ul>
                </li>
            `);

            total += prixMenu;

        } else {

            listePanier.insertAdjacentHTML("beforeend", `
                <li data-index="${i}">
                    <div class="article">
                        <span>${article.nom} x ${article.quantite} - ${(article.prix * article.quantite).toFixed(2)}€</span>
                        <button class="bouton-supprimer" aria-label="Supprimer ${article.nom}">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </li>
            `);

            total += article.prix * article.quantite;
        }
    }

    document.getElementById("prix-total").textContent = total.toFixed(2) + " €";
}

document.getElementById("articles-panier").addEventListener("click", function (event) {

    let boutonSupprimer = event.target.closest(".bouton-supprimer");

    if (boutonSupprimer) {

        let ligne = boutonSupprimer.closest("li");
        let index = parseInt(ligne.dataset.index);

        panier.splice(index, 1);
        afficherPanier();
    }
});

function recommencer() {

    panier = [];
    afficherPanier();

    document.getElementById("modal-fin").style.display = "none";
    document.getElementById("ecran-menu").style.display = "none";
    document.getElementById("ecran-accueil").style.display = "flex";
    document.getElementById("numero-table").textContent = "";

    document.querySelectorAll(".chiffre-chevalet").forEach(champ => {
        champ.value = "";
    });
}

document.getElementById("bouton-abandon").addEventListener("click", recommencer);


// MENU

function ouvrirModalMenu(menu) {

    menuEnCours = {
        menu: menu,
        frite: null,
        boisson: null,
        supplement: 0
    };

    etape = 1;
    document.getElementById("message-erreur").textContent = "";
    afficherFrites();
    document.getElementById("modal-menu").style.display = "flex";
}

function afficherFrites() {

    let zone = document.getElementById("zone-choix");

    document.getElementById("titre-modal-menu").textContent = "Choisissez votre frite";

    zone.innerHTML = "";

    produitsData.frites.forEach(frite => {

        zone.insertAdjacentHTML("beforeend", `
            <button class="carte-choix">
                <img src="images+json+maquette/wacdo${frite.image}" alt="">
                <span>${frite.nom}</span>
            </button>
        `);
    });

    let cartes = document.querySelectorAll(".carte-choix");

    cartes.forEach((carte, index) => {

        carte.addEventListener("click", function () {

            cartes.forEach(c => c.classList.remove("active"));
            carte.classList.add("active");

            menuEnCours.frite = produitsData.frites[index];
        });
    });
}

function afficherBoissons() {

    let zone = document.getElementById("zone-choix");

    document.getElementById("titre-modal-menu").textContent = "Choisissez votre boisson";

    zone.innerHTML = "";

    produitsData.boissons.forEach(boisson => {

        zone.insertAdjacentHTML("beforeend", `
            <button class="carte-choix">
                <img src="images+json+maquette/wacdo${boisson.image}" alt="">
                <span>${boisson.nom}</span>
            </button>
        `);
    });

    let cartes = document.querySelectorAll(".carte-choix");

    cartes.forEach((carte, index) => {

        carte.addEventListener("click", function () {

            cartes.forEach(c => c.classList.remove("active"));
            carte.classList.add("active");

            menuEnCours.boisson = produitsData.boissons[index];
        });
    });
}

document.getElementById("bouton-suivant").addEventListener("click", function () {

    let messageErreur = document.getElementById("message-erreur");

    if (etape === 1) {

        if (menuEnCours.frite === null) {
            messageErreur.textContent = "Veuillez choisir une frite pour continuer.";
            return;
        }

        messageErreur.textContent = "";
        etape = 2;
        afficherBoissons();

    } else if (etape === 2) {

        if (menuEnCours.boisson === null) {
            messageErreur.textContent = "Veuillez choisir une boisson pour continuer.";
            return;
        }

        etape = 3;
        document.getElementById("modal-menu").style.display = "none";
        ouvrirModalFormule();
    }
});

document.getElementById("fermer-modal-menu").addEventListener("click", function () {
    document.getElementById("modal-menu").style.display = "none";
    etape = 0;
});


// FORMULE

function ouvrirModalFormule() {

    document.getElementById("image-formule-maxi").src = `images+json+maquette/wacdo${menuEnCours.menu.image}`;
    document.getElementById("image-formule-normal").src = `images+json+maquette/wacdo${menuEnCours.menu.image}`;

    document.getElementById("nom-formule-maxi").textContent = `Menu Maxi ${menuEnCours.menu.nom.replace("Menu ", "")}`;
    document.getElementById("nom-formule-normal").textContent = menuEnCours.menu.nom;

    document.querySelectorAll(".carte-formule").forEach(c => c.classList.remove("active"));
    document.querySelector('.carte-formule[data-formule="maxi"]').classList.add("active");

    menuEnCours.supplement = 2;

    document.getElementById("modal-formule").style.display = "flex";
}

document.querySelectorAll(".carte-formule").forEach(carte => {

    carte.addEventListener("click", function () {

        document.querySelectorAll(".carte-formule").forEach(c => c.classList.remove("active"));
        carte.classList.add("active");

        menuEnCours.supplement = parseFloat(carte.dataset.supplement);
    });
});

document.getElementById("bouton-suivant-formule").addEventListener("click", function () {

    panier.push(menuEnCours);
    afficherPanier();

    document.getElementById("modal-formule").style.display = "none";
    etape = 0;
});

document.getElementById("fermer-modal-formule").addEventListener("click", function () {
    document.getElementById("modal-formule").style.display = "none";
    etape = 0;
});


// BOISSON

let boissonSelectionnee = null;
let tailleChoisie = { taille: 30, supplement: 0 };
let quantite = 1;

function ouvrirModalBoisson(boisson) {

    boissonSelectionnee = boisson;
    tailleChoisie = { taille: 30, supplement: 0 };
    quantite = 1;

    document.getElementById("valeur-quantite").textContent = quantite;

    document.getElementById("image-boisson-30").src = `images+json+maquette/wacdo${boisson.image}`;
    document.getElementById("image-boisson-50").src = `images+json+maquette/wacdo${boisson.image}`;

    document.querySelectorAll(".carte-taille").forEach(carte => carte.classList.remove("active"));
    document.querySelector('.carte-taille[data-taille="30"]').classList.add("active");

    document.getElementById("modal-boisson").style.display = "flex";
}

document.querySelectorAll(".carte-taille").forEach(carte => {

    carte.addEventListener("click", function () {

        document.querySelectorAll(".carte-taille").forEach(c => c.classList.remove("active"));
        carte.classList.add("active");

        tailleChoisie = {
            taille: parseInt(carte.dataset.taille),
            supplement: parseFloat(carte.dataset.supplement)
        };
    });
});

document.getElementById("bouton-moins").addEventListener("click", function () {

    if (quantite > 1) {
        quantite--;
        document.getElementById("valeur-quantite").textContent = quantite;
    }
});

document.getElementById("bouton-plus").addEventListener("click", function () {

    quantite++;
    document.getElementById("valeur-quantite").textContent = quantite;
});

document.getElementById("fermer-modal-boisson").addEventListener("click", function () {
    document.getElementById("modal-boisson").style.display = "none";
});

document.getElementById("bouton-annuler-boisson").addEventListener("click", function () {
    document.getElementById("modal-boisson").style.display = "none";
});

document.getElementById("bouton-ajouter-boisson").addEventListener("click", function () {

    let prixUnitaire = boissonSelectionnee.prix + tailleChoisie.supplement;

    ajouterAuPanier({
        nom: `${boissonSelectionnee.nom} (${tailleChoisie.taille}Cl)`,
        prix: prixUnitaire,
        image: boissonSelectionnee.image,
        quantite: quantite
    });

    document.getElementById("modal-boisson").style.display = "none";
});


// CHEVALET

let chiffres = document.querySelectorAll(".chiffre-chevalet");

chiffres.forEach((champ, index) => {

    champ.addEventListener("input", function () {

        champ.value = champ.value.replace(/[^0-9]/g, "");

        if (champ.value !== "" && index < chiffres.length - 1) {
            chiffres[index + 1].focus();
        }
    });
});

document.getElementById("bouton-enregistrer-numero").addEventListener("click", function () {

    let numero = "";

    chiffres.forEach(champ => {
        numero += champ.value;
    });

    let messageErreur = document.getElementById("message-erreur-chevalet");

    if (/^[0-9]{3}$/.test(numero)) {

        numeroTable = numero;
        messageErreur.textContent = "";

        document.getElementById("numero-table").textContent = "Chevalet n° " + numeroTable;
        document.getElementById("modal-chevalet").style.display = "none";
        afficherMenu();

    } else {
        messageErreur.textContent = "Veuillez saisir les 3 chiffres du chevalet.";
    }
});

document.getElementById("fermer-modal-chevalet").addEventListener("click", function () {
    document.getElementById("modal-chevalet").style.display = "none";
});


// FIN DE COMMANDE

document.getElementById("bouton-payer").addEventListener("click", function () {

    if (panier.length === 0) {
        alert("Votre panier est vide.");
        return;
    }

    document.getElementById("texte-fin").textContent =
        "Votre commande n° " + numeroCommande + " est enregistrée. Total : " + document.getElementById("prix-total").textContent;

    document.getElementById("modal-fin").style.display = "flex";
});

document.getElementById("bouton-nouvelle-commande").addEventListener("click", function () {

    numeroCommande++;
    document.getElementById("numero-commande").textContent = numeroCommande;
    recommencer();
});