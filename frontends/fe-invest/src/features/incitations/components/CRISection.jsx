import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import Heading from './Heading';
import Section from './Section';
import SimulateurNavButton from './SimulateurNavButton';
import PrimeTerritoriale from './PrimeTerritoriale';
import { DARK, G } from './IncitationsStyles';
import { ROUTES } from '../../../config/paths';

// Tableau critères d'éligibilité TPME : Secteur | Branche d'activité | Régions concernées (libellés conformes aux documents officiels)
const ELIGIBILITE_ROWS = [
  // Agriculture, sylviculture et pêche
  { secteur: "Agriculture, sylviculture et pêche", branche: "Aquaculture en mer et en zone littorale.", regions: "Tanger - Tétouan - Al Hoceima, L'Oriental, Rabat - Salé - Kénitra, Casablanca - Settat, Marrakech - Safi, Souss - Massa, Guelmim - Oued Noun, Laâyoune - Sakia Al Hamra, Dakhla - Oued Ed-Dahab" },
  { secteur: "Agriculture, sylviculture et pêche", branche: "Aquaculture en eau douce.", regions: "Toutes les régions" },
  { secteur: "Agriculture, sylviculture et pêche", branche: "Traitement et valorisation des produits aquacoles.", regions: "Toutes les régions" },
  // Industries extractives
  { secteur: "Industries extractives", branche: "Extraction de minerais métalliques.", regions: "L'Oriental, Fès-Meknès, Beni Mellal - Khénifra, Drâa - Tafilalet, Marrakech - Safi, Souss - Massa, Guelmim - Oued Noun, Laâyoune - Sakia Al Hamra, Dakhla - Oued Ed-Dahab" },
  { secteur: "Industries extractives", branche: "Services de soutien aux industries extractives.", regions: "L'Oriental, Fès-Meknès, Beni Mellal - Khénifra, Drâa - Tafilalet, Marrakech - Safi, Souss - Massa, Guelmim - Oued Noun, Laâyoune - Sakia Al Hamra, Dakhla - Oued Ed-Dahab" },
  { secteur: "Industries extractives", branche: "Valorisation et transformation des produits miniers.", regions: "L'Oriental, Fès-Meknès, Beni Mellal - Khénifra, Drâa - Tafilalet, Marrakech - Safi, Souss - Massa, Guelmim - Oued Noun, Laâyoune - Sakia Al Hamra, Dakhla - Oued Ed-Dahab" },
  // Industrie manufacturière
  { secteur: "Industrie manufacturière", branche: "Industries alimentaires.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de boissons.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits à base de tabac.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de textiles.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Industrie de l'habillement.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Industrie du cuir et de la chaussure.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Travail du bois et fabrication d'articles en bois, liège, vannerie ou sparterie.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Industrie du papier et du carton.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Imprimerie et reproduction d'enregistrements.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Industrie chimique.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Industrie pharmaceutique.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Industrie de fabrication de dispositifs médicaux et de matériel biomédical.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits en caoutchouc et en plastique.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication d'autres produits minéraux non métalliques.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Métallurgie.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits métalliques, à l'exception des machines et équipements.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits informatiques, électroniques et optiques.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits et d'équipements électriques.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de machines et équipements non classés ailleurs.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Industrie automobile.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication d'autres matériels de transport.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Fabrication de meubles.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Réparation et installation de machines et d'équipements.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Industrie des énergies renouvelables.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Ingénierie et prestations techniques liées à l'industrie.", regions: "Toutes les régions" },
  { secteur: "Industrie manufacturière", branche: "Services de soutien aux activités industrielles.", regions: "Toutes les régions" },
  // Production et distribution électricité, gaz...
  { secteur: "Production et distribution d'électricité, de gaz, de vapeur et d'air conditionné", branche: "Production d'électricité à base d'énergie renouvelable.", regions: "Toutes les régions" },
  // Eau, assainissement, déchets
  { secteur: "Production et distribution d'eau, assainissement, gestion des déchets et dépollution", branche: "Recyclage, transformation et valorisation des déchets autres qu'importés.", regions: "Toutes les régions" },
  { secteur: "Production et distribution d'eau, assainissement, gestion des déchets et dépollution", branche: "Collecte, traitement et élimination des déchets dangereux.", regions: "Toutes les régions" },
  { secteur: "Production et distribution d'eau, assainissement, gestion des déchets et dépollution", branche: "Dépollution et autres services de gestion des déchets non ménagers.", regions: "Toutes les régions" },
  // Transports
  { secteur: "Transports et entreposage", branche: "Entreposage et services auxiliaires des transports.", regions: "Toutes les régions" },
  { secteur: "Transports et entreposage", branche: "Activités de poste et de courrier.", regions: "Toutes les régions" },
  // Hébergement et restauration
  { secteur: "Hébergement et restauration", branche: "Établissements d'hébergement touristique classés à l'exception des résidences immobilières adossées à un établissement immobilieres de promotion touristique.", regions: "Toutes les régions" },
  { secteur: "Hébergement et restauration", branche: "Restauration touristique.", regions: "Toutes les régions" },
  // Artisanat
  { secteur: "Artisanat", branche: "Artisanat de production d'art et utilitaire.", regions: "Toutes les régions" },
  // Information et communication
  { secteur: "Information et communication", branche: "Édition.", regions: "Toutes les régions" },
  { secteur: "Information et communication", branche: "Production de films cinématographiques, de vidéo et de programmes de télévision et enregistrement sonore et édition musicale.", regions: "Toutes les régions" },
  { secteur: "Information et communication", branche: "Programmation et diffusion.", regions: "Toutes les régions" },
  { secteur: "Information et communication", branche: "Installation des infrastructures de télécommunications.", regions: "Toutes les régions" },
  { secteur: "Information et communication", branche: "Programmation, conseil et autres activités informatiques.", regions: "Toutes les régions" },
  { secteur: "Information et communication", branche: "Services de l'information : outsourcing, centres d'appels, IA, traitement des données, hébergement, activités connexes, datacenters.", regions: "Toutes les régions" },
  // Activités spécialisées
  { secteur: "Activités spécialisées, scientifiques et techniques", branche: "Activités de contrôle et d'analyse technique.", regions: "L'Oriental, Beni Mellal - Khénifra, Drâa - Tafilalet, Guelmim - Oued Noun, Laâyoune - Sakia Al Hamra, Dakhla - Oued Ed-Dahab" },
  // Enseignement
  { secteur: "Enseignement", branche: "Formation professionnelle.", regions: "L'Oriental, Beni Mellal - Khénifra, Drâa - Tafilalet, Guelmim - Oued Noun, Laâyoune - Sakia Al Hamra, Dakhla - Oued Ed-Dahab" },
  // Santé
  { secteur: "Santé humaine et action sociale", branche: "Activités pour la santé humaine.", regions: "L'Oriental, Beni Mellal - Khénifra, Drâa - Tafilalet, Guelmim - Oued Noun, Laâyoune - Sakia Al Hamra, Dakhla - Oued Ed-Dahab" },
    // Arts et spectacles
  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités créatives, artistiques et de spectacle.", regions: "Toutes les régions" },

  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités récréatives et de loisirs.", regions: "Toutes les régions" },
  // Autres activités
  { secteur: "Autres activités de service", branche: "Réparation d'ordinateurs, d'équipements et de biens personnels et domestiques.", regions: "L'Oriental, Beni Mellal - Khénifra, Drâa - Tafilalet, Guelmim - Oued Noun, Laâyoune - Sakia Al Hamra, Dakhla - Oued Ed-Dahab" },
];

// Tableau Prime liée aux activités prioritaires : Secteur | Branche d'activité | Activités prioritaires
const ACTIVITES_PRIORITAIRES = [
  { secteur: "Agriculture, sylviculture et pêche", branche: "Aquaculture en mer et en zone littorale", activite: "Aquaculture en mer et en zone littorale." },
  { secteur: "Agriculture, sylviculture et pêche", branche: "Aquaculture en eau douce", activite: "Aquaculture en eau douce." },
  { secteur: "Agriculture, sylviculture et pêche", branche: "Traitement et valorisation des produits aquacoles", activite: "Transformation, préparation et conservation des produits de l'aquaculture." },
  { secteur: "Industrie manufacturière", branche: "Industries alimentaires", activite: "Transformation des produits d'origine végétale." },
  { secteur: "Industrie manufacturière", branche: "Industries alimentaires", activite: "Transformation des produits d'origine animale et production d'aliments pour animaux." },
  { secteur: "Industrie manufacturière", branche: "Industries alimentaires", activite: "Activités de biscuiterie, chocolaterie, confiserie, pâtisserie-boulangerie industrielle, snacking." },
  { secteur: "Industrie manufacturière", branche: "Industries alimentaires", activite: "Fabrication d'aliments diététiques, compléments alimentaires et aliments pour enfants." },
  { secteur: "Industrie manufacturière", branche: "Industries alimentaires", activite: "Transformation, préparation et conservation des produits de la mer." },
  { secteur: "Industrie manufacturière", branche: "Industries alimentaires", activite: "Production de co-produits des produits de la mer et de l'aquaculture (alginate, oméga3, spiruline, collagène)." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de boissons", activite: "Production de boissons, de café, de thé et d'infusions." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de textiles", activite: "Tissage / Bonneterie." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de textiles", activite: "Teinture." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de textiles", activite: "Finissage." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de textiles", activite: "Impression." },
  { secteur: "Industrie manufacturière", branche: "Industrie de l'habillement", activite: "Fabrication de l'habillement cuir." },
  { secteur: "Industrie manufacturière", branche: "Industrie de l'habillement", activite: "Fabrication de l'habillement textile." },
  { secteur: "Industrie manufacturière", branche: "Industrie du cuir et de la chaussure (à l'exception de l'habillement en cuir)", activite: "Tannerie." },
  { secteur: "Industrie manufacturière", branche: "Industrie du cuir et de la chaussure (à l'exception de l'habillement en cuir)", activite: "Production de chaussures de ville et de sport." },
  { secteur: "Industrie manufacturière", branche: "Industrie du cuir et de la chaussure (à l'exception de l'habillement en cuir)", activite: "Maroquinerie." },
  { secteur: "Industrie manufacturière", branche: "Travail du bois et fabrication d'articles en bois et en liège, à l'exception des meubles; fabrication d'articles en vannerie et sparterie", activite: "Sciage, rabotage et imprégnation du bois." },
  { secteur: "Industrie manufacturière", branche: "Travail du bois et fabrication d'articles en bois et en liège, à l'exception des meubles; fabrication d'articles en vannerie et sparterie", activite: "Fabrication de panneaux de bois." },
  { secteur: "Industrie manufacturière", branche: "Travail du bois et fabrication d'articles en bois et en liège, à l'exception des meubles; fabrication d'articles en vannerie et sparterie", activite: "Fabrication de charpentes et de menuiseries." },
  { secteur: "Industrie manufacturière", branche: "Travail du bois et fabrication d'articles en bois et en liège, à l'exception des meubles; fabrication d'articles en vannerie et sparterie", activite: "Fabrication d'emballages en bois." },
  { secteur: "Industrie manufacturière", branche: "Travail du bois et fabrication d'articles en bois et en liège, à l'exception des meubles; fabrication d'articles en vannerie et sparterie", activite: "Menuiserie industrielle." },
  { secteur: "Industrie manufacturière", branche: "Industrie du papier et du carton", activite: "Fabrication de papier ou de carton et des articles en papier ou en carton." },
  { secteur: "Industrie manufacturière", branche: "Industrie du papier et du carton", activite: "Fabrication d'articles de papeterie." },
  { secteur: "Industrie manufacturière", branche: "Industrie du papier et du carton", activite: "Fabrication d'emballages en papier ou en carton." },
  { secteur: "Industrie manufacturière", branche: "Imprimerie et reproduction d'enregistrements", activite: "Imprimerie industrielle." },
  { secteur: "Industrie manufacturière", branche: "Industrie chimique", activite: "Fabrication de produits agro-chimiques." },
  { secteur: "Industrie manufacturière", branche: "Industrie chimique", activite: "Fabrication de peinture et vernis." },
  { secteur: "Industrie manufacturière", branche: "Industrie chimique", activite: "Fabrication de savons, de parfums et de produits d'entretien et d'hygiène." },
  { secteur: "Industrie manufacturière", branche: "Industrie chimique", activite: "Fabrication de produits cosmétiques." },
  { secteur: "Industrie manufacturière", branche: "Industrie chimique", activite: "Fabrication de produits pharmaceutiques de base." },
  { secteur: "Industrie manufacturière", branche: "Industrie pharmaceutique", activite: "Fabrication de produits pharmaceutiques de base." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits en caoutchouc et en plastique", activite: "Fabrication de produits et articles en caoutchouc." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits en caoutchouc et en plastique", activite: "Fabrication de plaques, feuilles, tubes, profilés et emballages en matières plastiques." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits en caoutchouc et en plastique", activite: "Fabrication d'éléments en matières plastiques pour la construction." },
  { secteur: "Industrie manufacturière", branche: "Fabrication d'autres produits minéraux non métalliques", activite: "Fabrication de verre et d'articles en verre." },
  { secteur: "Industrie manufacturière", branche: "Fabrication d'autres produits minéraux non métalliques", activite: "Fabrication de préfabriqués en béton, produits en céramique et plâtres." },
  { secteur: "Industrie manufacturière", branche: "Métallurgie", activite: "Sidérurgie." },
  { secteur: "Industrie manufacturière", branche: "Métallurgie", activite: "Fonderie." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits métalliques, à l'exception des machines et des équipements", activite: "Fabrication de tubes, tuyaux, profilés creux et accessoires métalliques." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits métalliques, à l'exception des machines et des équipements", activite: "Fabrication d'emballages en métal." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits métalliques, à l'exception des machines et des équipements", activite: "Fabrication de produits de première transformation des métaux." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits informatiques, électroniques et optiques", activite: "Fabrication de produits informatiques, électroniques (composants électroniques, cartes électroniques), horlogerie, instruments de mesure et d'équipements de communication." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de produits informatiques, électroniques et optiques", activite: "Fabrication d'appareils électroménagers et de produits électroniques grand public." },
  { secteur: "Industrie manufacturière", branche: "Fabrication des équipements électriques", activite: "Fabrication de moteurs, génératrices, onduleurs, transformateurs électriques et de matériels de distribution et de commande électrique." },
  { secteur: "Industrie manufacturière", branche: "Fabrication des équipements électriques", activite: "Fabrication des piles et d'accumulateurs électriques." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de machines et équipements non classés ailleurs", activite: "Fabrication de machines, équipements et matériels à usage agricole." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de machines et équipements non classés ailleurs", activite: "Fabrication de machines, équipements et matériels destinés à l'industrie de dessalement de l'eau de mer et au recyclage de l'eau." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de machines et équipements non classés ailleurs", activite: "Fabrication de machines, équipement et matériels à usage industriel." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de machines et équipements non classés ailleurs", activite: "Fabrication d'articles ménagers en métal ou en céramique." },
  { secteur: "Industrie manufacturière", branche: "Industrie automobile", activite: "Activités liées à la mobilité électrique." },
  { secteur: "Industrie manufacturière", branche: "Industrie automobile", activite: "Industrie de la micromobilité incluant les 2 et 3 roues." },
  { secteur: "Industrie manufacturière", branche: "Industrie automobile", activite: "Fabrication des poids lourds et matériels roulants de transport." },
  { secteur: "Industrie manufacturière", branche: "Industrie automobile", activite: "Fabrication de batterie électrique et technologies et infrastructures de recharge." },
  { secteur: "Industrie manufacturière", branche: "Industrie automobile", activite: "Fabrication de machines-outils." },
  { secteur: "Industrie manufacturière", branche: "Fabrication de meubles", activite: "Fabrication de meubles." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Traitements spéciaux des pièces aéronautiques." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Fabrication d'outillages aéronautiques." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Maintenance, Réparation, Opérations et modification d'avions." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Fabrication d'éléments de cabines / de l'intérieur d'avions." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Fabrication des drones." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Fabrication et assemblage de sous-composants ferroviaires." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Peinture, revêtement anticorrosion et traitement de surfaces de sous-composants ferroviaires." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Construction, maintenance et réparation de navires et de structures flottantes." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Développement et assemblage de systèmes navals (ingénierie électrique et électronique, ingénierie mécanique et propulsion, architecture et ingénierie navale)." },
  { secteur: "Industrie manufacturière", branche: "Autres industries manufacturières", activite: "Fabrication de composants dédiés aux navires (tuyauterie, coques, peinture et aménagement intérieur)." },
  { secteur: "Industrie manufacturière", branche: "Industrie des énergies renouvelables", activite: "Fabrication de chauffe-eau solaires." },
  { secteur: "Industrie manufacturière", branche: "Industrie des énergies renouvelables", activite: "Fabrication de composants de la chaîne de valeur solaire et éolienne." },
  { secteur: "Industrie manufacturière", branche: "Industrie des énergies renouvelables", activite: "Fabrication d'équipements et dispositifs de stockage d'énergie." },
  { secteur: "Production et distribution d'eau, assainissement, gestion des déchets et dépollution", branche: "Recyclage, transformation et valorisation des déchets autres qu'importés", activite: "Recyclage, transformation et valorisation de tous déchets autres qu'importés." },
  { secteur: "Transports et entreposage", branche: "Entreposage et services auxiliaires des transports", activite: "Entreposage et stockage frigorifique." },
  { secteur: "Transports et entreposage", branche: "Entreposage et services auxiliaires des transports", activite: "Création d'unités logistiques aux ports." },
  { secteur: "Hébergement et restauration", branche: "Établissements d'hébergement touristique classés (à l'exception des résidences immobilières adossées et des résidences immobilières de promotion touristique)", activite: "Établissements d'hébergement touristique classés à l'exception des résidences immobilières adossées et des résidences immobilières de promotion touristique." },
  { secteur: "Hébergement et restauration", branche: "Restauration touristique", activite: "Restaurants touristiques." },
  { secteur: "Artisanat", branche: "Artisanat de production d'art et utilitaire", activite: "Production de produits artisanaux à base de matières d'origine végétale ou animale, de terre, de pierre, de bois, de cuir, de matières textiles ou de métaux." },
  { secteur: "Information et communication", branche: "Services de l'information : Outsourcing, centres d'appels, Intelligence artificielle, traitement des données, hébergement et activités connexes, datacenters", activite: "Activités liées au cloud computing, à la cybersécurité, au big data, à l'intelligence artificielle, au commerce électronique, au blockchain." },
  { secteur: "Information et communication", branche: "Services de l'information : Outsourcing, centres d'appels, Intelligence artificielle, traitement des données, hébergement et activités connexes, datacenters", activite: "Conception web." },
  { secteur: "Information et communication", branche: "Services de l'information : Outsourcing, centres d'appels, Intelligence artificielle, traitement des données, hébergement et activités connexes, datacenters", activite: "Développement et tests de logiciels et d'applications mobiles." },
  { secteur: "Information et communication", branche: "Services de l'information : Outsourcing, centres d'appels, Intelligence artificielle, traitement des données, hébergement et activités connexes, datacenters", activite: "Fabrication d'objets connectés." },
  { secteur: "Information et communication", branche: "Services de l'information : Outsourcing, centres d'appels, Intelligence artificielle, traitement des données, hébergement et activités connexes, datacenters", activite: "Centres d'appels et services de réponse." },
  { secteur: "Enseignement", branche: "Formation professionnelle", activite: "Création d'établissements de formation professionnelle." },
  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités créatives, artistiques et de spectacle", activite: "Restauration de monuments historiques." },
  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités créatives, artistiques et de spectacle", activite: "Création et gestion de musée." },
  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités créatives, artistiques et de spectacle", activite: "Création de salles de cinéma." },
  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités créatives, artistiques et de spectacle", activite: "Création de salles de théâtre." },
  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités créatives, artistiques et de spectacle", activite: "Industrie des jeux vidéo." },
  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités récréatives et de loisirs", activite: "Animation propre au tourisme de nature." },
  { secteur: "Arts, spectacles et activités récréatives", branche: "Activités récréatives et de loisirs", activite: "Animations touristiques autour de la gastronomie." },
];

const CRI_FAQ = [
  { id: 'c1', title: 'Quel est le rôle des Centres Régionaux d\'Investissement (CRI) ?', desc: 'Les CRI sont des guichets uniques qui accompagnent les investisseurs à chaque étape : information sur les dispositifs, aide au montage du dossier, convention d\'investissement et suivi post-réalisation. Ils facilitent les démarches et le dialogue avec les administrations concernées.' },
  { id: 'c2', title: 'Comment prendre contact avec un CRI ?', desc: 'Chaque région dispose d\'un CRI. Vous pouvez les contacter via le site officiel ou les coordonnées publiées pour votre région. Le CRI vous oriente selon la nature de votre projet (Charte d\'investissement, prime TPME, zones industrielles, etc.).' },
  { id: 'c3', title: 'Qu\'est-ce que la convention d\'investissement ?', desc: 'La convention d\'investissement est un accord bilatéral entre l\'investisseur et l\'État qui formalise les engagements (montant, emplois, calendrier) et les avantages accordés. Elle est signée après instruction du dossier par le CRI et les services compétents.' },
  { id: 'c4', title: 'Le CRI assure-t-il un suivi après la réalisation du projet ?', desc: 'Oui. Les CRI assurent un suivi post-réalisation pour vérifier la mise en œuvre des engagements (investissement, emplois) et accompagner l\'investisseur en cas de difficultés. Ce suivi fait partie intégrante de l\'accompagnement offert.' },
];

function getSectorRowSpan(rows, index) {
  const secteur = rows[index].secteur;
  let span = 1;
  for (let i = index + 1; i < rows.length && rows[i].secteur === secteur; i++) span++;
  return span;
}

function getBrancheRowSpan(rows, index) {
  const s = rows[index].secteur;
  const b = rows[index].branche;
  let span = 1;
  for (let i = index + 1; i < rows.length && rows[i].secteur === s && rows[i].branche === b; i++) span++;
  return span;
}

export default function CRISection({ sectionRef, inV }) {
  const [openElig, setOpenElig] = useState(false);
  const [openPrimes, setOpenPrimes] = useState(false);
  const [openTerritoriale, setOpenTerritoriale] = useState(false);
  const [openActivites, setOpenActivites] = useState(false);

  return (
    <Section id="s5" tint>
      <div ref={sectionRef}>
        <Heading
          kicker="Charte d'investissement"
          title="Le dispositif de soutien spécifique dédié aux très petites, petites et moyennes entreprises"
          green=""
          inV={inV}
        />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4 }}
          style={{ width: '100%' }}
        >
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14.5, fontWeight: 400, lineHeight: 1.82, color: 'rgba(15,23,42,0.9)', margin: '0 0 14px', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
            Dans le cadre de la mise en œuvre de la loi-cadre n° 03-22 formant Charte de l'investissement, promulguée par le Dahir n° 1-22-76 du 14 Joumada I 1444 (9 décembre 2022), plusieurs mécanismes de soutien à l'investissement ont été instaurés. Parmi eux figure le dispositif de soutien spécifique destiné aux Très petites, Petites et Moyennes Entreprises (TPME), établi par le décret n° 2-25-342.
          </p>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14.5, fontWeight: 400, lineHeight: 1.82, color: 'rgba(15,23,42,0.9)', margin: 0, textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
            Ce dispositif vise à soutenir les projets d'investissement éligibles, la création d'emplois stables, et la réduction des disparités territoriales en matière d'investissement et à dynamiser les secteurs d'activité prioritaires.
          </p>
        </motion.div>

        {/* Dropdown 1 : 1. Critères d'éligibilité */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4 }}
          className={`ip-primes-acc${openElig ? ' open' : ''}`}
          style={{ marginTop: 24, marginBottom: 12 }}
        >
          <button
            type="button"
            className="ip-primes-acc-btn"
            onClick={() => setOpenElig(!openElig)}
            aria-expanded={openElig}
          >
            <span className="ip-primes-acc-num">1</span>
            <span
              style={{
                flex: 1,
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(15px,1.2vw,16px)',
                fontWeight: 600,
                color: '#0d5c5c',
                lineHeight: 1.3,
                textAlign: 'left',
              }}
            >
              Critères d'éligibilité
            </span>
            <motion.span animate={{ rotate: openElig ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={20} style={{ color: G, flexShrink: 0 }} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openElig && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ padding: '20px 24px 28px', borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                  
                  <div style={{ width: '100%', overflowX: 'auto' }}>
                    <table
                      style={{
                        width: '100%',
                        minWidth: 560,
                        borderCollapse: 'collapse',
                        fontFamily: "'DM Sans',sans-serif",
                        fontSize: 13,
                      }}
                    >
                      <thead>
                        <tr style={{ background: 'rgba(13,92,92,0.08)', borderBottom: '2px solid #0d5c5c' }}>
                          <th style={{ padding: '12px 14px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em' }}>Secteur</th>
                          <th style={{ padding: '12px 14px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em' }}>Branche d'activité</th>
                          <th style={{ padding: '12px 14px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em' }}>Régions concernées</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ELIGIBILITE_ROWS.map((row, i) => {
                          const showSector = i === 0 || ELIGIBILITE_ROWS[i - 1].secteur !== row.secteur;
                          const rowSpan = showSector ? getSectorRowSpan(ELIGIBILITE_ROWS, i) : null;
                          return (
                            <tr
                              key={i}
                              style={{
                                background: i % 2 === 0 ? '#fff' : 'rgba(15,23,42,0.02)',
                                borderBottom: '1px solid rgba(15,23,42,0.06)',
                              }}
                            >
                              {showSector && (
                                <td
                                  rowSpan={rowSpan}
                                  style={{
                                    padding: '10px 14px',
                                    fontWeight: 600,
                                    color: DARK,
                                    verticalAlign: 'top',
                                    borderRight: '1px solid rgba(15,23,42,0.06)',
                                    width: '22%',
                                  }}
                                >
                                  {row.secteur}
                                </td>
                              )}
                              <td style={{ padding: '10px 14px', color: DARK, lineHeight: 1.45, width: '38%' }}>{row.branche}</td>
                              <td style={{ padding: '10px 14px', color: DARK, lineHeight: 1.45, fontSize: 12.5, width: '40%' }}>{row.regions}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Dropdown 2 : 2. Primes accordées */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className={`ip-primes-acc${openPrimes ? ' open' : ''}`}
          style={{ marginTop: 12, marginBottom: 12 }}
        >
          <button
            type="button"
            className="ip-primes-acc-btn"
            onClick={() => setOpenPrimes(!openPrimes)}
            aria-expanded={openPrimes}
          >
            <span className="ip-primes-acc-num">2</span>
            <span
              style={{
                flex: 1,
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(15px,1.2vw,16px)',
                fontWeight: 600,
                color: '#0d5c5c',
                lineHeight: 1.3,
                textAlign: 'left',
              }}
            >
              Primes accordées
            </span>
            <motion.span animate={{ rotate: openPrimes ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={20} style={{ color: G, flexShrink: 0 }} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openPrimes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ padding: '20px 24px 28px', borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                  
                  
                  <div style={{ width: '100%', overflowX: 'auto' }}>
                    <table
                      style={{
                        width: '100%',
                        minWidth: 520,
                        borderCollapse: 'collapse',
                        fontFamily: "'DM Sans',sans-serif",
                        fontSize: 13,
                      }}
                    >
                      <thead>
                        <tr style={{ background: 'rgba(13,92,92,0.08)', borderBottom: '2px solid #0d5c5c' }}>
                          <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em', width: '34%' }}>Critères</th>
                          <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em', width: '36%' }}>Méthode de calcul</th>
                          <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em', width: '30%' }}>Taux</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ background: 'rgba(15,23,42,0.03)', borderBottom: '1px solid rgba(15,23,42,0.06)' }}>
                          <td colSpan={3} style={{ padding: '8px 12px', fontWeight: 700, fontSize: 12, color: DARK, letterSpacing: '0.03em' }}>
                            Prime à la création d'emplois stables
                          </td>
                        </tr>
                        <tr style={{ background: '#fff', borderBottom: '1px solid rgba(15,23,42,0.06)' }}>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>
                            Ratio d'emplois stables* supérieur ou égal à 2 et inférieur ou égal à 5
                          </td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>(le nombre d'emplois stables créés / le montant d'investissement total*) × 1.000.000</td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>5% du montant d'investissement primable.</td>
                        </tr>
                        <tr style={{ background: 'rgba(15,23,42,0.02)', borderBottom: '1px solid rgba(15,23,42,0.06)' }}>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>
                            Ratio d'emplois stables supérieur à 5 et inférieur ou égal à 10
                          </td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top', fontSize: 12.5 }}>
                            (le nombre d'emplois stables créés / le montant d'investissement total*) × 1.000.000
                          </td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>7% du montant d'investissement primable**.</td>
                        </tr>
                        <tr style={{ background: '#fff', borderBottom: '1px solid rgba(15,23,42,0.06)' }}>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>
                            Ratio d'emplois stables supérieur à 10
                          </td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>(le nombre d'emplois stables créés / le montant d'investissement total*) × 1.000.000</td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>10% du montant d'investissement primable.</td>
                        </tr>
                        <tr style={{ background: 'rgba(15,23,42,0.03)', borderBottom: '1px solid rgba(15,23,42,0.06)' }}>
                          <td colSpan={3} style={{ padding: '8px 12px', fontWeight: 700, fontSize: 12, color: DARK, letterSpacing: '0.03em' }}>
                            Prime territoriale
                          </td>
                        </tr>
                        <tr style={{ background: '#fff', borderBottom: '1px solid rgba(15,23,42,0.06)' }}>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>
                            Provinces ou préfectures relevant de la catégorie A)
                          </td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top', fontSize: 12.5 }}>
                            Définies par arrêté du chef du gouvernement (Liste ci-après (1))
                          </td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>10% du montant d'investissement primable.</td>
                        </tr>
                        <tr style={{ background: 'rgba(15,23,42,0.02)', borderBottom: '1px solid rgba(15,23,42,0.06)' }}>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>
                            Provinces ou préfectures relevant de la catégorie B)
                          </td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top', fontSize: 12.5 }}>
                            Définies par arrêté du chef du gouvernement (Liste ci-après (1))
                          </td>
                          <td style={{ padding: '10px 12px', color: DARK, lineHeight: 1.5, verticalAlign: 'top' }}>15% du montant d'investissement primable.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Dropdown 3 : Prime territoriale (même contenu que section principale) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className={`ip-primes-acc${openTerritoriale ? ' open' : ''}`}
          style={{ marginTop: 12, marginBottom: 12 }}
        >
          <button
            type="button"
            className="ip-primes-acc-btn"
            onClick={() => setOpenTerritoriale(!openTerritoriale)}
            aria-expanded={openTerritoriale}
          >
            <span className="ip-primes-acc-num">3</span>
            <span
              style={{
                flex: 1,
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(15px,1.2vw,16px)',
                fontWeight: 600,
                color: DARK,
                lineHeight: 1.3,
                textAlign: 'left',
              }}
            >
              Prime territoriale
            </span>
            <motion.span animate={{ rotate: openTerritoriale ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={20} style={{ color: G, flexShrink: 0 }} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openTerritoriale && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <PrimeTerritoriale />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Dropdown 4 : Prime liée aux activités prioritaires */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, delay: 0.12 }}
          className={`ip-primes-acc${openActivites ? ' open' : ''}`}
          style={{ marginTop: 12, marginBottom: 12 }}
        >
          <button
            type="button"
            className="ip-primes-acc-btn"
            onClick={() => setOpenActivites(!openActivites)}
            aria-expanded={openActivites}
          >
            <span className="ip-primes-acc-num">4</span>
            <span
              style={{
                flex: 1,
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(15px,1.2vw,16px)',
                fontWeight: 600,
                color: DARK,
                lineHeight: 1.3,
                textAlign: 'left',
              }}
            >
              Prime liée aux activités prioritaires
            </span>
            <motion.span animate={{ rotate: openActivites ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={20} style={{ color: G, flexShrink: 0 }} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openActivites && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ padding: '20px 24px 28px', borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                  
                  <div style={{ width: '100%', overflowX: 'auto', maxHeight: 420, overflowY: 'auto' }}>
                    <table
                      style={{
                        width: '100%',
                        minWidth: 560,
                        borderCollapse: 'collapse',
                        fontFamily: "'DM Sans',sans-serif",
                        fontSize: 12.5,
                      }}
                    >
                      <thead>
                        <tr style={{ background: 'rgba(13,92,92,0.08)', borderBottom: '2px solid #0d5c5c' }}>
                          <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em', width: '22%' }}>Secteur</th>
                          <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em', width: '30%' }}>Branche d'activité</th>
                          <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: DARK, letterSpacing: '0.02em', width: '48%' }}>Activités prioritaires</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ACTIVITES_PRIORITAIRES.map((row, i) => {
                          const showSecteur = i === 0 || ACTIVITES_PRIORITAIRES[i - 1].secteur !== row.secteur;
                          const showBranche = i === 0 || ACTIVITES_PRIORITAIRES[i - 1].secteur !== row.secteur || ACTIVITES_PRIORITAIRES[i - 1].branche !== row.branche;
                          const secteurSpan = showSecteur ? getSectorRowSpan(ACTIVITES_PRIORITAIRES, i) : null;
                          const brancheSpan = showBranche ? getBrancheRowSpan(ACTIVITES_PRIORITAIRES, i) : null;
                          return (
                            <tr
                              key={i}
                              style={{
                                background: i % 2 === 0 ? '#fff' : 'rgba(15,23,42,0.02)',
                                borderBottom: '1px solid rgba(15,23,42,0.06)',
                              }}
                            >
                              {showSecteur && (
                                <td
                                  rowSpan={secteurSpan}
                                  style={{
                                    padding: '8px 12px',
                                    fontWeight: 600,
                                    color: DARK,
                                    verticalAlign: 'top',
                                    borderRight: '1px solid rgba(15,23,42,0.06)',
                                    fontSize: 12,
                                  }}
                                >
                                  {row.secteur}
                                </td>
                              )}
                              {showBranche && (
                                <td
                                  rowSpan={brancheSpan}
                                  style={{
                                    padding: '8px 12px',
                                    fontWeight: 500,
                                    color: DARK,
                                    verticalAlign: 'top',
                                    borderRight: '1px solid rgba(15,23,42,0.06)',
                                    fontSize: 12,
                                  }}
                                >
                                  {row.branche}
                                </td>
                              )}
                              <td style={{ padding: '8px 12px', color: DARK, lineHeight: 1.45, verticalAlign: 'top' }}>{row.activite}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.35 }}
          style={{ marginTop: 28, display: 'flex', justifyContent: 'flex-end' }}
        >
          <SimulateurNavButton to={ROUTES.SIMULATEUR_TPME}>
            Simulateur Prime TPME
          </SimulateurNavButton>
        </motion.div>
      </div>
    </Section>
  );
}
