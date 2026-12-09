MBOA FLIX V2 — Étape 06
Mboa Shop, Smart Diary et Taste Cameroon

PRÉREQUIS
Les étapes 01 à 05 doivent déjà être installées.
Ce patch ne remplace pas package.json, app.json, eas.json, Metro,
pnpm-workspace.yaml ni le lockfile. Il ne nécessite aucun nouveau package.
Il fonctionne avec les bibliothèques déjà présentes dans le projet.

INSTALLATION (Windows PowerShell)
1. Décompresser le ZIP, par exemple dans Téléchargements/MBOAFLIX-V2-etape-06.
2. Ouvrir PowerShell à la racine du dépôt.
3. Adapter le chemin du patch si nécessaire :

   cd "C:\Users\dell\Documents\My Projects\MBOAFLIXMOBILE"
   $patch = "$env:USERPROFILE\Downloads\MBOAFLIX-V2-etape-06\MBOAFLIX-etape-06.patch"
   git apply --check $patch
   git apply $patch
   cd artifacts/mobile
   npx expo start

Si git apply --check signale une erreur, arrêter avant git apply et
communiquer le message d'erreur. Ne pas faire de reset ni de réinstallation.

NOUVEAUTÉS
- Shop depuis Home, Trip et Profile : Explorer Kit, Smart Diary, Mboa Bracelet.
- Photos conceptuelles extraites du guide, compressées en WebP.
- Huit pages du carnet avec navigation, carte illustrative et liens internes.
- Sélection d'une région parmi les dix variantes du bracelet.
- Panier local : ajout, quantité de 1 à 9, retrait, vidage.
- Sélection du mode de livraison : expédition, retrait, cadeau.
- Six tampons locaux : Yaoundé, Douala, Foumban, Kribi, Buea et Bafut.
  Activer la simulation, choisir les villes ; le profil lit les mêmes tampons.
- Photo d'une page via caméra (mobile) ou galerie et aperçu temporaire.
- Note du carnet sauvegardée sur l'appareil, consultable dans Trip Journal.
  Pour effacer la note, vider le champ puis sauvegarder.
- Carte Taste Cameroon redessinée selon la capture ; bouton vers /food.
- Interface français/anglais.

LIMITES DU FRONTEND
Les tampons, le badge, le panier et la livraison sont des démonstrations,
non des visites vérifiées, commandes ou avantages réels. Aucun prix ou stock
inventé. Aucun paiement, QR permanent, scan NFC, OCR, envoi de photo ni
synchronisation serveur. Les QR imprimés devront être produits après
configuration du domaine définitif et testés sur plusieurs téléphones.
La note locale est stockée sur l'appareil courant, pas dans un compte distant.
Les photos conceptuelles sont des références de design, pas des photos de stock
commercial confirmé. Aucun motif artisanal définitif n'est attribué à une région.

VÉRIFICATIONS
- Patch complet appliqué avec succès sur une reconstruction des étapes 01 à 05.
- Analyse syntaxique des fichiers TypeScript/TSX et vérification des imports locaux.
- Tests de logique du panier et des tampons : 1 632 assertions, plus données et
  cohérence des traductions.
- Test d'exécution Expo/Android et typecheck complet à réaliser sur ton PC :
  l'environnement de préparation ne contient pas les dépendances Expo SDK 58.

TESTS SUR LE TÉLÉPHONE
1. Ouvrir Shop depuis Home, Trip et Profile, puis tester Retour.
2. Feuilleter les 8 pages en français et anglais.
3. Ajouter le coffret, le carnet et deux bracelets de régions différentes.
4. Changer les quantités et le mode de livraison, quitter puis rouvrir.
5. Activer la simulation, collecter 6 tampons ; vérifier Profile.
6. Réinitialiser les tampons, vérifier la mise à jour du Profile.
7. Choisir une image via galerie ou caméra, écrire et sauvegarder une note.
8. Ouvrir Trip Journal, vérifier la note. Tester la suppression en sauvegardant
   le champ vide et l'absence de paiement dans le panier.
9. Dans Culture, vérifier Taste Cameroon, puis See the dishes / Voir les plats.

SUITE
Étape 07 : interface Nkap et préparation de ses interactions frontend.
Le backend Django et l'intégration réelle seront réalisés après les écrans.
