MBOA FLIX  •  V2  /  ÉTAPE 01
Compatibilité Expo 58, React Native et TypeScript
Dépôt MBOAFLIXMOBILE  •  develop/v2-integration  •  Référence 1edcefa

DÉMARRAGE RAPIDE

1. Enregistre ton travail et arrête Expo avec Ctrl+C. Vérifie que le dépôt
   mobile est ouvert sur develop/v2-integration. Git et Node.js doivent
   être disponibles dans Windows. Aucune élévation de droits nécessaire.

2. Dans l’Explorateur Windows, fais « Extraire tout » dans Téléchargements
   ou à la racine de MBOAFLIXMOBILE. Garde les six fichiers ensemble.
   Si le dossier est placé dans le dépôt, laisse-le hors des commits.

3. Double-clique sur INSTALL.bat. En dehors du dépôt, colle le chemin
   du projet si demandé, par exemple C:\Projets\MBOAFLIXMOBILE.
   Tu peux aussi glisser le dossier du projet sur INSTALL.bat.
   L’outil détecte la racine Git et refuse toute autre branche.

4. Après le message [OK], double-clique sur VERIFIER.bat. Ce contrôle
   utilise le compilateur TypeScript local de l’application mobile.
   Si les dépendances sont absentes, ouvre PowerShell à la racine du
   projet, lance la commande suivante et relance VERIFIER.bat.

   pnpm install --frozen-lockfile

5. Depuis la racine du projet mobile, démarre Expo.

   pnpm dev

   Garde tes réglages Wi-Fi habituels. Cette étape ne modifie ni les
   variables d’environnement ni Django. Vérifie sur le téléphone la
   barre d’état de l’accueil et d’un film, les superpositions d’Explorer
   et de Nkap, puis les images Culture, Cuisine et Documentaires.

EN CAS DE PROBLÈME

Ferme Expo puis lance ROLLBACK.bat sur la même branche pour revenir à
l’état précédant la dernière installation. La restauration conserve les
fichiers déjà corrigés avant cette installation. Elle s’arrête si un
fichier concerné a changé depuis, y compris dans l’index Git.

Si un message [ARRÊT] apparaît, garde une capture de la fenêtre avec le
message complet. Évite de forcer un remplacement ou de réinitialiser ton
dépôt. Si une coupure a laissé un verrou « en-cours », confirme d’abord
qu’aucune opération ne tourne encore. Conserve les sauvegardes et demande
une vérification avant de retirer le verrou vide.

POUR COMPRENDRE LES MODIFICATIONS

• Remplacement de StyleSheet.absoluteFillObject dans huit fichiers.
• Adaptation des barres d’état de l’accueil et de la fiche film.
• Retrait de baseUrl dans le tsconfig mobile en conservant l’alias @/*.
• Types des images du catalogue adaptés aux ressources locales et URL.

Le script etape01.cjs lit les modifications de modifications.json.
L’installation se fait hors ligne, sans ajout de dépendance. Les versions
d’origine et corrigées sont reconnues par leur contenu. Les fins de ligne
LF et CRLF sont prises en charge. Un conflit détecté avant l’écriture
annule tout le lot. Les autres fichiers du projet restent en place.

Le dossier de sauvegarde mboaflix-etape-01 se trouve dans le répertoire
Git local indiqué pendant l’installation. Chaque lot contient les copies
.bak et leur correspondance dans etat.json. Ne supprime pas ce dossier
si tu souhaites utiliser ROLLBACK.bat. Le script ne lance ni commit, ni
push, ni mise en ligne. Il n’y a aucune migration de base de données.

VALIDATION

Tests du moteur Node.js sous Linux sur une copie du dépôt. Vérification
TypeScript et export Expo Android. Les lanceurs Windows et l’affichage
sur appareil physique restent à valider sur ton équipement.
