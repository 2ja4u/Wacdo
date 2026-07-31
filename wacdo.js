let clientOrder = {};
let etape = 0;
// PAGE D'ACCUEIL

// SUR PLACE 

fetch('images+json+maquette/JSON/categories.json')
    .then(response => response.json())
    .then(data => {
        console.log(data);

        for (let i = 0; i < data.length; i++) {

            let categoriesList = document.getElementById('categories-list');
            categoriesList.insertAdjacentHTML('beforeend', `<div class="category-item">
<img src="images+json+maquette/wacdo${data[i].image}" alt="${data[i].title}">    <p>${data[i].title}</p>
</div>`);
            let nouvelleCategorie = categoriesList.lastElementChild;

            nouvelleCategorie.addEventListener('click', function () {

                document.querySelectorAll('.category-item').forEach(cat => cat.classList.remove('active'));
                nouvelleCategorie.classList.add('active');

                afficherProduits(data[i].title);
            });
        }

        // Active "Menus" par défaut au chargement
        let premiereCategorie = document.querySelector('.categories-list .category-item');
        if (premiereCategorie) {
            premiereCategorie.classList.add('active');
        }
    })

let wmi1 = document.getElementById('wmi-1');

wmi1.addEventListener('click', function () {

    let homescreen = document.getElementById('home-screen');
    homescreen.style.display = 'none';

    let screenmenu = document.getElementById('screen-menu');
    screenmenu.style.display = 'flex';

});

// A EMPORTER

let wmi2 = document.getElementById('wmi-2');

wmi2.addEventListener('click', function () {

    let homescreen = document.getElementById('home-screen');
    homescreen.style.display = 'none';

    let screenmenu = document.getElementById('screen-menu');
    screenmenu.style.display = 'flex';


})

// MENU LISTE

let produitsData = null;

let panier = [];

fetch('images+json+maquette/JSON/produits.json')
    .then(response => response.json())
    .then(data => {
        produitsData = data;
        afficherProduits('menus');
    })

function afficherProduits(nomCategorie) {

    let productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';

    let produits = produitsData[nomCategorie];

    for (let i = 0; i < produits.length; i++) {

        productsGrid.innerHTML += `<div class="product-card">
    <img src="images+json+maquette/wacdo${produits[i].image}" alt="${produits[i].nom}">
    <p>${produits[i].nom}</p>
    <p>${produits[i].prix}€</p>
</div>`

    }
}


// PANIER 


function afficherProduits(nomCategorie) {

    let productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';

    let produits = produitsData[nomCategorie];

    for (let i = 0; i < produits.length; i++) {

        productsGrid.insertAdjacentHTML('beforeend', `<div class="product-card">
    <img src="images+json+maquette/wacdo${produits[i].image}" alt="${produits[i].nom}">
    <p>${produits[i].nom}</p>
    <p>${produits[i].prix}€</p>
</div>`);

        let nouveauProduit = productsGrid.lastElementChild;
        nouveauProduit.addEventListener('click', function () {

            if (nomCategorie === "menus") {
                ouvrirModalMenu(produits[i]);
            } else if (nomCategorie === "boissons") {
                ouvrirModalBoisson(produits[i]);
            } else {
                panier.push(produits[i]);
                afficherPanier();
            }

        });

    }
}


function afficherPanier() {

    let cartItems = document.getElementById("cart-items");
    let total = 0;

    cartItems.innerHTML = "";

    for (let i = 0; i < panier.length; i++) {

        let item = panier[i];

        if (item.menu) {

            let prixMenu = item.menu.prix + (item.supplement || 0);

            cartItems.insertAdjacentHTML(
                "beforeend",
                `<li data-index="${i}">
                    <div class="cart-item">
                        <span>${item.menu.nom} - ${prixMenu.toFixed(2)}€</span>
                        <div class="trash-icon"><i class="fa-solid fa-trash-can"></i></div>
                    </div>
                    <ul class="cart-sub-items">
                        <li>↳ ${item.frite.nom}</li>
                        <li>↳ ${item.boisson.nom}</li>
                    </ul>
                </li>`
            );

            total += prixMenu;

        } else {

            cartItems.insertAdjacentHTML(
                "beforeend",
                `<li data-index="${i}">
                    <div class="cart-item">
                        <span>${item.nom} - ${item.prix.toFixed(2)}€</span>
                        <div class="trash-icon"><i class="fa-solid fa-trash-can"></i></div>
                    </div>
                </li>`
            );

            total += item.prix;
        }
    }

    document.getElementById("cart-total-price").textContent =
        total.toFixed(2) + " €";
}

let cartOrderInfo = document.getElementById("cart-order-info");
console.log(cartOrderInfo)



document.getElementById("cart-items").addEventListener("click", function (event) {

    // On vérifie si on a cliqué sur l'icône ou son conteneur
    let trashIcon = event.target.closest(".trash-icon");

    if (trashIcon) {

        let ligne = trashIcon.closest("li");
        let index = parseInt(ligne.dataset.index);

        panier.splice(index, 1);
        afficherPanier();
    }

});

// MENU SECLETIONN 

function ouvrirChoixMenu(menu) {

    clientOrder = {
        menu: menu,
        frite: null,
        boisson: null
    };

}

function ouvrirModalMenu(menu) {

    clientOrder = {
        menu: menu,
        frite: null,
        boisson: null
    };

    etape = 1;
    afficherFrites();
    document.getElementById("menu-modal").style.display = "flex";

}

function afficherFrites() {

    let zone = document.getElementById("modal-products");

    document.getElementById("modal-title").textContent = "Choisissez votre frite";

    zone.innerHTML = "";

    produitsData.frites.forEach(frite => {

        zone.insertAdjacentHTML("beforeend", `
            <div class="modal-card">
                <img src="images+json+maquette/wacdo${frite.image}">
                <p>${frite.nom}</p>
            </div>
        `);

    });

    let cartes = document.querySelectorAll(".modal-card");

    cartes.forEach((carte, index) => {

        carte.addEventListener("click", function () {

            document.querySelectorAll(".modal-card").forEach(c => c.classList.remove("active"));

            carte.classList.add("active");

            clientOrder.frite = produitsData.frites[index];

        });

    });

}

function afficherBoissons() {

    let zone = document.getElementById("modal-products");

    document.getElementById("modal-title").textContent = "Choisissez votre boisson";

    zone.innerHTML = "";

    produitsData.boissons.forEach(boisson => {

        zone.insertAdjacentHTML("beforeend", `
            <div class="modal-card">
                <img src="images+json+maquette/wacdo${boisson.image}">
                <p>${boisson.nom}</p>
            </div>
        `);

    });

    let cartes = document.querySelectorAll(".modal-card");

    cartes.forEach((carte, index) => {
        carte.addEventListener("click", function () {

            document.querySelectorAll(".modal-card").forEach(c => c.classList.remove("active"));

            carte.classList.add("active");
            clientOrder.boisson = produitsData.boissons[index];

        });

    });

}

function ouvrirModalGrosseFaim() {

    document.getElementById("formule-img-maxi").src = `images+json+maquette/wacdo${clientOrder.menu.image}`;
    document.getElementById("formule-img-normal").src = `images+json+maquette/wacdo${clientOrder.menu.image}`;

    document.getElementById("formule-nom-maxi").textContent = `Menu Maxi ${clientOrder.menu.nom.replace("Menu ", "")}`;
    document.getElementById("formule-nom-normal").textContent = clientOrder.menu.nom;

    document.querySelectorAll(".formule-card").forEach(c => c.classList.remove("active"));
    document.querySelector('.formule-card[data-formule="maxi"]').classList.add("active");

    clientOrder.supplement = 2;

    document.getElementById("faim-modal").style.display = "flex";
}

document.querySelectorAll(".formule-card").forEach(card => {
    card.addEventListener("click", function () {

        document.querySelectorAll(".formule-card").forEach(c => c.classList.remove("active"));
        card.classList.add("active");

        clientOrder.supplement = parseFloat(card.dataset.supplement);
    });
});

document.getElementById("btn-next-faim").addEventListener("click", function () {

    panier.push(clientOrder);
    afficherPanier();

    document.getElementById("faim-modal").style.display = "none";
    etape = 0;

});

document.getElementById("close-faim-modal").addEventListener("click", function () {
    document.getElementById("faim-modal").style.display = "none";
});

document.getElementById("btn-next").addEventListener("click", function () {

    if (etape === 1) {

        etape = 2;
        afficherBoissons();

    } else if (etape === 2) {

        etape = 3;
        document.getElementById("menu-modal").style.display = "none";
        ouvrirModalGrosseFaim();

    }

});

document.getElementById("close-modal").addEventListener("click", function () {
    document.getElementById("menu-modal").style.display = "none";

});

/* MODAL SIZE COLD DRINKS  */

let boissonSelectionnee = null;
let tailleChoisie = { taille: 30, supplement: 0 };
let quantite = 1;

function ouvrirModalBoisson(boisson) {

    boissonSelectionnee = boisson;
    tailleChoisie = { taille: 30, supplement: 0 };
    quantite = 1;

    document.getElementById("qte-valeur").textContent = quantite;

    document.getElementById("boisson-modal-img-30").src = `images+json+maquette/wacdo${boisson.image}`;
    document.getElementById("boisson-modal-img-50").src = `images+json+maquette/wacdo${boisson.image}`;

    document.querySelectorAll(".taille-card").forEach(card => card.classList.remove("active"));
    document.querySelector('.taille-card[data-taille="30"]').classList.add("active");

    document.getElementById("boisson-modal").style.display = "flex";
}

document.querySelectorAll(".taille-card").forEach(card => {
    card.addEventListener("click", function () {

        document.querySelectorAll(".taille-card").forEach(c => c.classList.remove("active"));
        card.classList.add("active");

        tailleChoisie = {
            taille: parseInt(card.dataset.taille),
            supplement: parseFloat(card.dataset.supplement)
        };
    });
});

document.getElementById("qte-moins").addEventListener("click", function () {
    if (quantite > 1) {
        quantite--;
        document.getElementById("qte-valeur").textContent = quantite;
    }
});

document.getElementById("qte-plus").addEventListener("click", function () {
    quantite++;
    document.getElementById("qte-valeur").textContent = quantite;
});

document.getElementById("close-boisson-modal").addEventListener("click", function () {
    document.getElementById("boisson-modal").style.display = "none";
});

document.getElementById("btn-annuler-boisson").addEventListener("click", function () {
    document.getElementById("boisson-modal").style.display = "none";
});

document.getElementById("btn-ajouter-boisson").addEventListener("click", function () {

    let prixUnitaire = boissonSelectionnee.prix + tailleChoisie.supplement;

    let itemPanier = {
        nom: `${boissonSelectionnee.nom} (${tailleChoisie.taille}Cl)`,
        prix: prixUnitaire * quantite,
        image: boissonSelectionnee.image
    };

    panier.push(itemPanier);
    afficherPanier();

    document.getElementById("boisson-modal").style.display = "none";
});

