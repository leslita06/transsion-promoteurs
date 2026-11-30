# Terrain : l'application des promoteurs en boutique

Application web pour le réseau de promoteurs TECNO, Infinix et itel en Côte d'Ivoire : le promoteur fait son rapport du soir sur son téléphone, le superviseur voit le réseau sur une carte avec les alertes.

- Accueil : `index.html`
- Application : `app.html` (`#rapport`, `#carte`, `#alertes`, `#ventes`, `#classement`)
- Données : `assets/data.js` (156 points de vente, 150 promoteurs, rapports du 16 au 29/11/2026)

## Ce que fait chaque vue

- **Mon rapport (promoteur, téléphone)** : ventes par modèle avec boutons + et -, ruptures en un geste, prix vus chez Samsung, Xiaomi et Honor (écart au prix habituel affiché), photo du linéaire, PLV oui/non. Variante « Par WhatsApp » : un message libre et une photo deviennent une fiche structurée.
- **Carte (superviseur)** : points de vente d'Abidjan par commune et de l'intérieur (Bouaké, Yamoussoukro, Korhogo, Daloa, Man, Gagnoa, San-Pédro, Abengourou), colorés selon l'état du soir.
- **Alertes** : ruptures (avec la valeur des ventes en jeu par jour), points sans rapport depuis 2 jours ou plus, prix concurrent en baisse par commune, PLV absente.
- **Ventes** : par jour, par marque, par modèle, par secteur.
- **Classement** : promoteurs notés sur des critères connus de tous.

## Les 3 chiffres de l'accueil : méthode

Tous sont recalculés dans le navigateur à partir de `data.js` (fonction `impact()` de `assets/calc.js`), sur 14 jours.

1. **Ventes perdues en rupture (32,2 M FCFA)** : pour chaque point et chaque modèle, moyenne vendue les jours sans rupture × nombre de jours où le promoteur a signalé la rupture × prix public. Soit environ 500 téléphones sur 13 700 vendus.
2. **Jours d'avance sur une baisse de prix concurrent (5 jours)** : une baisse est retenue quand le prix moyen relevé dans une commune sur les 3 derniers jours est au moins 5 % sous celui des 7 premiers. L'alerte part le soir du premier relevé ; on compare au fichier Excel consolidé le lundi suivant. Moyenne sur les 6 baisses repérées.
3. **Rapports reçus chaque soir (91 %)** : rapports reçus / (156 points × 14 jours).

Score du classement : 45 % assiduité des rapports, 20 % photos jointes, 15 % PLV en place, 20 % évolution des ventes sur 7 jours.

## Sources de la gamme et des prix

- Gamme TECNO : site officiel TECNO Côte d'Ivoire (tecno-mobile.com/ci), relevé du 30/11/2026.
- Gamme et prix Infinix : site officiel Infinix Côte d'Ivoire (ci.infinixmobility.com), prix affichés en FCFA, relevé du 30/11/2026.
- Gamme itel : site officiel itel (itel-life.com) ; pas de page Côte d'Ivoire en ligne.
- Prix TECNO, itel et concurrents : ordres de grandeur relevés chez les revendeurs ivoiriens en ligne ; les prix marqués « indicatif » dans `data.js` sont à remplacer par la grille de la filiale.

## Limites

- Les rapports, ruptures et relevés de prix sont un jeu construit pour l'exemple : les 3 chiffres montrent la méthode, pas la situation réelle de la filiale. Ils se recalculent seuls dès que de vrais rapports remplacent `data.js`.
- Noms de points de vente génériques, prénoms de promoteurs et de superviseurs inventés.
- La transformation du message WhatsApp en fiche est simulée ; en production, elle passe par l'API WhatsApp Business et un modèle de lecture des messages.
- Pas de connexion ni d'enregistrement serveur : le rapport envoyé reste dans le navigateur.
- Photo du linéaire : photo d'illustration (Pexels).
- Fond de carte © contributeurs OpenStreetMap.
