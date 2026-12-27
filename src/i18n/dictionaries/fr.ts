// Dictionnaire français = référence. Le dictionnaire anglais (en.ts) doit avoir la même structure :
// TypeScript signale tout texte manquant.
import { eventScreensFr } from "./event-screens";
import { agentScreenFr } from "./agent-screen";

export const fr = {
    meta: {
        homeTitle: "VELORA — Invitations numériques et contrôle d'accès pour événements privés",
        homeDescription:
            "Créez, personnalisez et partagez vos invitations numériques. Gérez vos invités et sécurisez chaque accès avec VELORA.",
        loginTitle: "Connexion — VELORA",
        forgotPasswordTitle: "Mot de passe oublié — VELORA",
        accessRequestTitle: "Demande d'accès — VELORA",
        confirmationTitle: "Confirmation de demande — VELORA",
    },

    language: { label: "Changer de langue", fr: "FR", en: "EN", frName: "Français", enName: "English" },

    nav: {
        main: "Navigation principale",
        mobile: "Navigation mobile",
        openMenu: "Ouvrir le menu de navigation",
        closeMenu: "Fermer le menu de navigation",
        items: {
            home: "Accueil",
            features: "Fonctionnalités",
            howItWorks: "Comment ça marche",
            packs: "Nos packs",
            faq: "FAQ",
            contact: "Contact",
        },
        login: "Connexion",
        accessRequest: "Demande d'accès",
    },

    footer: {
        description:
            "La plateforme technologique dédiée aux invitations numériques d'exception et au contrôle d'accès sécurisé pour vos événements privés.",
        navigation: "Navigation",
        usefulLinks: "Liens utiles",
        useful: {
            examples: "Exemples d'invitations",
            legal: "Mentions légales",
            privacy: "Politique de confidentialité",
            terms: "Conditions d'utilisation",
        },
        contact: "Contact",
        address: "Paris, France",
        copyright: "© 2026 VELORA. Tous droits réservés.",
        tagline: "Plateforme d'invitations numériques & contrôle d'accès.",
    },

    landing: {
        hero: {
            title: "Vos événements méritent une invitation exceptionnelle.",
            text: "Créez, personnalisez et partagez vos invitations numériques. Gérez vos invités et sécurisez chaque accès avec VELORA.",
            primary: "Créer mon événement",
            secondary: "Découvrir la plateforme",
            topBadge: "Accès vérifié en temps réel • 142 / 150 invités",
            bottomBadge: "Contrôle anti-duplication actif",
            imageAlt: "Réception de mariage élégante en soirée",
            tag: "Mariage",
            date: "14.06.2025",
            names: "Camille & Thomas",
            venue: "Domaine de Chantilly • 18h30",
            guestLabel: "Invitée",
            guestName: "Claire Moreau",
            status: "Confirmé",
            ticketLabel: "Billet personnel",
            ticketId: "#VL-8492-VIP",
            ticketValid: "Valide pour 2 personnes",
            qrAlt: "QR Code d'accès unique",
        },
        intro: {
            title: "Réinventez la manière d'inviter.",
            text: "Fini les envois dispersés et les listes papier approximatives. VELORA réunit la création d'invitations numériques raffinées, le suivi centralisé des confirmations et le contrôle d'accès sécurisé au sein d'une plateforme intuitive.",
            imageAlt: "Composition visuelle d'invitation numérique VELORA et billet QR",
            highlights: [
                {
                    title: "Diffusion instantanée",
                    text: "Partagez vos invitations par lien privé, SMS ou e-mail en un clic.",
                },
                {
                    title: "Accueil maîtrisé",
                    text: "Validez chaque entrée le jour J avec une précision immédiate.",
                },
            ],
        },
        features: {
            title: "Tout ce dont vous avez besoin pour votre événement.",
            description:
                "Cinq piliers technologiques pensés pour offrir une expérience irréprochable à vos invités dès la réception de leur carton numérique.",
            items: [
                {
                    title: "Invitations numériques",
                    text: "Créez et envoyez des invitations numériques élégantes, accessibles sur tous les smartphones sans téléchargement.",
                },
                {
                    title: "Personnalisation",
                    text: "Adaptez chaque invitation à l'identité visuelle de votre réception : visuels, programme, lieu et code vestimentaire.",
                },
                {
                    title: "Gestion des invités",
                    text: "Pilotez votre liste d'invités, gérez les accompagnants et suivez la distribution des invitations en un coup d'œil.",
                },
                {
                    title: "Billets et QR codes",
                    text: "Générez un QR code unique et nominatif pour chaque invitation, prêt à être présenté à l'accueil de votre événement.",
                },
                {
                    title: "Contrôle d'accès",
                    text: "Vérifiez les invitations en temps réel grâce au scan instantané et empêchez automatiquement toute entrée en double.",
                },
            ],
        },
        steps: {
            title: "Votre événement en quelques étapes.",
            description:
                "Un parcours fluide pour passer de l'idée à l'accueil de vos invités sans aucune friction technique.",
            items: [
                {
                    title: "Créez votre événement.",
                    text: "Définissez le titre, la date, le lieu et les informations essentielles de votre réception.",
                },
                {
                    title: "Choisissez votre pack.",
                    text: "Sélectionnez le quota d'invitations et les options adaptées à la taille de votre événement.",
                },
                {
                    title: "Ajoutez vos invités et personnalisez vos invitations.",
                    text: "Importez vos convives et façonnez un carton numérique fidèle à l'univers de votre soirée.",
                },
                {
                    title: "Partagez les invitations et contrôlez les accès le jour J.",
                    text: "Envoyez les billets individuels et scannez chaque QR code à l'entrée en toute sérénité.",
                },
            ],
        },
        showcase: {
            title: "Une invitation à votre image.",
            description:
                "Découvrez comment chaque format d'événement prend vie sur le smartphone de vos invités.",
            items: [
                {
                    badge: "Mariage",
                    title: "Camille & Thomas",
                    meta: "Samedi 14 juin • Chantilly",
                    pass: "PASS #M-042",
                    caption: "Invitation de mariage",
                    alt: "Aperçu d'invitation de mariage",
                },
                {
                    badge: "Anniversaire",
                    title: "Les 30 ans d'Élodie",
                    meta: "Vendredi 22 août • Rooftop Paris",
                    pass: "PASS #A-118",
                    caption: "Invitation d'anniversaire",
                    alt: "Aperçu d'invitation d'anniversaire",
                },
                {
                    badge: "Soirée privée",
                    title: "Nuit Velours",
                    meta: "Samedi 18 octobre • Le Marais",
                    pass: "PASS #SP-09",
                    caption: "Invitation de soirée privée",
                    alt: "Aperçu d'invitation de soirée privée",
                },
            ],
        },
        packs: {
            title: "Des solutions adaptées à vos événements.",
            description:
                "Des formules claires selon le nombre d'invités et le niveau d'accompagnement souhaité. Tarifs indicatifs personnalisables.",
            recommended: "Recommandé",
            price: "XX €",
            items: [
                {
                    name: "Pack Essentiel",
                    quota: "Jusqu'à 80 invitations numériques",
                    unit: "/ événement",
                    features: [
                        "Personnalisation complète de l'invitation",
                        "QR codes uniques pour chaque invité",
                        "Suivi des confirmations en direct",
                    ],
                    cta: "Choisir ce pack",
                },
                {
                    name: "Pack Signature",
                    quota: "Jusqu'à 250 invitations numériques",
                    unit: "/ événement",
                    features: [
                        "Tout le Pack Essentiel inclus",
                        "Contrôle d'accès multi-appareils",
                        "Protection anti-duplication instantanée",
                        "Statistiques d'entrées en temps réel",
                    ],
                    cta: "Choisir Signature",
                },
                {
                    name: "Pack Prestige",
                    quota: "600+ invitations ou volume sur mesure",
                    unit: "/ sur devis",
                    features: [
                        "Tout le Pack Signature inclus",
                        "Accès dédié pour vos propres agents",
                        "Accompagnement prioritaire le jour J",
                    ],
                    cta: "Choisir Prestige",
                },
            ],
        },
        advantages: {
            title: "Pourquoi choisir VELORA ?",
            description:
                "Une plateforme pensée pour allier l'élégance d'une maison de réception et la fiabilité d'un système d'accès moderne.",
            items: [
                {
                    title: "Simplicité d'utilisation",
                    text: "Prenez en main l'ensemble de votre événement depuis une interface claire et intuitive.",
                },
                {
                    title: "Invitations personnalisées",
                    text: "Chaque carton reflète votre style grâce à des visuels et informations sur mesure.",
                },
                {
                    title: "Sécurité des accès",
                    text: "Chaque billet numérique est protégé par un QR code individuel à usage contrôlé.",
                },
                {
                    title: "Suivi des entrées en temps réel",
                    text: "Visualisez instantanément le nombre d'invités arrivés et l'état de l'accueil.",
                },
            ],
        },
        faq: {
            title: "Questions fréquentes.",
            description:
                "Toutes les réponses essentielles pour préparer sereinement vos invitations et votre accueil.",
            items: [
                {
                    question: "Qu'est-ce que VELORA ?",
                    answer: "VELORA est une plateforme numérique dédiée aux événements privés (mariages, anniversaires, soirées privées, galas) permettant de créer des invitations personnalisées, de gérer la liste des invités et de sécuriser les entrées par QR code.",
                },
                {
                    question: "Comment créer un événement ?",
                    answer: "Il suffit de choisir votre pack, de renseigner les informations clés de votre événement (date, lieu, horaire) puis de personnaliser le modèle d'invitation avant d'ajouter vos convives.",
                },
                {
                    question: "Comment fonctionnent les invitations numériques ?",
                    answer: "Chaque invité reçoit un lien personnel consultable directement depuis le navigateur de son smartphone. Il y retrouve le programme, le lieu et son billet d'entrée individuel.",
                },
                {
                    question: "Chaque invité possède-t-il un QR code unique ?",
                    answer: "Oui. Chaque invitation génère un QR code chiffré et nominatif. Une fois validé à l'entrée, il ne peut plus être réutilisé par une autre personne.",
                },
                {
                    question: "Puis-je modifier ma liste d'invités ?",
                    answer: "À tout moment jusqu'au jour de l'événement, vous pouvez ajouter de nouveaux invités, mettre à jour les accompagnants ou révoquer une invitation si nécessaire.",
                },
                {
                    question: "Comment fonctionne le contrôle d'accès ?",
                    answer: "Le jour J, il suffit de scanner le QR code de l'invité depuis un smartphone autorisé. La validation est instantanée et synchronisée sur tous les points d'accueil.",
                },
                {
                    question: "Puis-je utiliser mes propres agents ?",
                    answer: "Oui. Vous pouvez attribuer des accès de contrôle dédiés à votre équipe d'accueil, à vos proches ou à vos agents de sécurité pour scanner les entrées simultanément.",
                },
            ],
        },
        finalCta: {
            title: "Prêt à donner une nouvelle dimension à vos événements ?",
            text: "Créez votre premier événement et découvrez une nouvelle façon de gérer vos invitations.",
            button: "Commencer avec VELORA",
        },
    },

    login: {
        title: "Connexion",
        subtitle: "Accédez à votre espace VELORA.",
        emailLabel: "Adresse e-mail",
        emailPlaceholder: "vous@exemple.com",
        passwordLabel: "Mot de passe",
        passwordPlaceholder: "••••••••",
        forgotPassword: "Mot de passe oublié ?",
        showPassword: "Afficher le mot de passe",
        hidePassword: "Masquer le mot de passe",
        submit: "Se connecter",
        submitting: "Connexion en cours...",
        requestAccess: "Vous souhaitez organiser un événement ?",
        backHome: "Retour à l'accueil",
        homeShort: "Accueil",
        errors: {
            emailInvalid: "Veuillez saisir une adresse e-mail valide.",
            passwordRequired: "Veuillez saisir votre mot de passe.",
            invalidCredentials: "Adresse e-mail ou mot de passe incorrect. Veuillez réessayer.",
            tooManyAttempts:
                "Trop de tentatives de connexion. Veuillez patienter une minute avant de réessayer.",
            generic: "Une erreur est survenue. Veuillez réessayer dans un instant.",
        },
        aside: {
            title: "Heureux de vous retrouver.",
            text: "Retrouvez votre espace et poursuivez l'organisation de vos événements en toute simplicité.",
            imageAlt:
                "Composition visuelle VELORA illustrant les invitations numériques élégantes et les billets QR pour événements privés",
            cardLabel: "Invitation numérique & Accès QR",
            cardTitle: "Soirée Privée • Billet vérifié",
            cardBadge: "VLR-VIP",
            footerLeft: "Plateforme privée d'invitations & contrôle d'accès",
            footerRight: "Connexion sécurisée",
        },
    },

    forgotPassword: {
        aside: {
            title: "Réinitialisation sécurisée.",
            text: "Retrouvez rapidement l'accès à vos invitations numériques et à la gestion de vos événements privés en toute sécurité.",
            imageAlt: "Carte d'invitation numérique VELORA et QR code",
            temporaryLink: "Lien temporaire chiffré",
            accountProtection: "Protection du compte",
            home: "Accueil",
        },
        stepsLabel: "Étapes de réinitialisation",
        steps: { request: "1. Demande", sent: "2. Envoyé", reset: "3. Nouveau" },
        title: "Mot de passe oublié ?",
        text: "Pas d'inquiétude. Indiquez votre adresse e-mail et nous vous enverrons un lien pour réinitialiser votre mot de passe.",
        emailLabel: "Adresse e-mail",
        emailPlaceholder: "vous@exemple.fr",
        submit: "Envoyer le lien",
        submitting: "Envoi en cours...",
        backToLogin: "Retour à la connexion",
        sentTitle: "Vérifiez votre boîte mail",
        sentText:
            "Si un compte correspond à cette adresse, un lien de réinitialisation vient de lui être envoyé. Pensez à regarder dans vos courriers indésirables.",
        errors: {
            emailInvalid: "Veuillez saisir une adresse e-mail valide.",
            tooManyAttempts: "Trop de demandes. Veuillez patienter quelques minutes avant de réessayer.",
            generic: "Une erreur est survenue. Veuillez réessayer dans un instant.",
        },
    },

    accessRequest: {
        header: { autosave: "Sauvegarde automatique", saved: "Brouillon enregistré", portal: "Portail" },
        hero: { eyebrow: "Parcours de demande personnalisée", title: "Organisez votre événement avec VELORA" },
        stepCounter: "Étape {step} sur {total}",
        stepsLabel: "Étapes du formulaire",
        stepNames: ["Client", "Événement", "Invités", "Services", "Budget", "Récapitulatif"],
        required: "obligatoire",
        errors: {
            validation:
                "Veuillez renseigner tous les champs obligatoires (*) correctement avant de continuer.",
            consent:
                "Veuillez accepter les conditions de traitement des données avant de soumettre votre demande.",
            fileType: "Format non accepté. Utilisez un fichier PDF, PNG ou JPG.",
            fileSize: "Fichier trop volumineux (10 Mo maximum).",
            unavailable:
                "L'envoi des demandes n'est pas encore disponible. Veuillez réessayer plus tard ou nous contacter directement.",
            tooManyRequests: "Trop de demandes envoyées. Veuillez patienter quelques minutes.",
            generic: "Votre demande n'a pas pu être envoyée. Veuillez réessayer dans un instant.",
        },
        client: {
            title: "Informations du client",
            description:
                "Indiquez vos coordonnées afin que notre équipe puisse préparer et vous transmettre votre proposition personnalisée.",
            fullName: "Nom complet *",
            fullNamePlaceholder: "Ex. Nadia Kamga",
            email: "Adresse e-mail *",
            emailPlaceholder: "nadia@exemple.com",
            phone: "Numéro de téléphone *",
            phonePlaceholder: "+237 6 90 12 34 56",
            whatsapp: "Numéro WhatsApp (si différent)",
            whatsappPlaceholder: "+237 6 77 00 11 22",
            country: "Pays *",
            defaultCountry: "Cameroun",
            city: "Ville *",
            cityPlaceholder: "Douala",
            profile: "Votre profil *",
            profiles: {
                PARTICULIER: { title: "Particulier", description: "Mariage, anniversaire" },
                ENTREPRISE: { title: "Entreprise", description: "Gala, lancement, dîner" },
                AGENCE: { title: "Agence événementielle", description: "Organisation multi-clients" },
            },
        },
        event: {
            title: "Informations sur l'événement",
            description:
                "Décrivez la nature, la date et le lieu de votre réception afin d'adapter le dispositif VELORA.",
            name: "Nom de l'événement *",
            namePlaceholder: "Ex. Mariage de Nadia & Samuel",
            type: "Type d'événement *",
            types: {
                MARIAGE: "Mariage",
                ANNIVERSAIRE: "Anniversaire",
                SOIREE_PRIVEE: "Soirée privée",
                FIANCAILLES: "Fiançailles",
                EVENEMENT_FAMILIAL: "Événement familial",
                AUTRE: "Autre",
            },
            date: "Date prévue *",
            startTime: "Heure de début *",
            endTime: "Heure de fin (facultative)",
            venue: "Nom du lieu *",
            venuePlaceholder: "Ex. Hôtel Akwa Palace",
            city: "Ville de l'événement *",
            cityPlaceholder: "Douala",
            address: "Adresse ou localisation *",
            addressPlaceholder: "Boulevard de la Liberté, Quartier Akwa",
            eventDescription: "Description et informations complémentaires",
            eventDescriptionPlaceholder:
                "Thème, code vestimentaire, programme prévu ou précisions utiles...",
        },
        guests: {
            title: "Nombre et gestion des invités",
            description:
                "Précisez le volume d'invités attendu et la manière dont vos invitations doivent être structurées.",
            total: "Nombre total d'invités estimé *",
            totalPlaceholder: "Ex. 250",
            invitations: "Nombre d'invitations souhaitées *",
            invitationsPlaceholder: "Ex. 150",
            invitationType: "Type d'invitations *",
            invitationTypes: {
                NOMINATIVES: {
                    title: "Nominatives",
                    description:
                        "Chaque invitation affiche le nom exact de l'invité et son QR code personnel.",
                },
                NON_NOMINATIVES: {
                    title: "Non nominatives",
                    description:
                        "Invitations numérotées à remettre librement avec contrôle d'accès unique.",
                },
            },
            companions: "Gestion des accompagnateurs *",
            companionsYes: "Oui, gérer les accompagnateurs (+1 / couple)",
            companionsNo: "Non, accès individuel uniquement",
            companionsMax: "Nombre maximal d'accompagnateurs par invitation",
            addLater:
                "Je souhaite pouvoir ajouter ou modifier des invités ultérieurement après validation.",
        },
        services: {
            title: "Services souhaités",
            description:
                "Sélectionnez les prestations VELORA que vous souhaitez inclure dans votre proposition commerciale.",
            items: {
                INVITATIONS_NUMERIQUES: "Invitations numériques personnalisées",
                PERSONNALISATION_GRAPHIQUE: "Personnalisation graphique sur mesure",
                DISTRIBUTION_WHATSAPP: "Distribution par WhatsApp",
                DISTRIBUTION_EMAIL: "Distribution par e-mail",
                GESTION_RSVP: "Gestion des confirmations (RSVP)",
                CONTROLE_ACCES_QR: "Contrôle d'accès par QR code",
                AGENTS_CONTROLE: "Agents de contrôle le jour J",
                BRACELETS: "Bracelets d'identification",
                IMPRESSION_PHYSIQUE: "Impression physique des invitations",
            },
            conditionalTitle: "Précisions sur les prestations complémentaires sélectionnées :",
            agentsCount: "Nombre d'agents souhaité",
            agentsPlaceholder: "Ex. 4",
            wristbandsQty: "Quantité de bracelets",
            wristbandsPlaceholder: "Ex. 250",
            printCopies: "Nombre d'exemplaires imprimés",
            printPlaceholder: "Ex. 100",
        },
        budget: {
            title: "Budget et besoins particuliers",
            description:
                "Partagez votre enveloppe budgétaire indicative et toute inspiration graphique utile pour concevoir votre offre.",
            estimate: "Budget estimatif (facultatif)",
            estimatePlaceholder: "Ex. 350 000 FCFA ou 550 €",
            specialNeeds: "Besoins particuliers",
            specialNeedsPlaceholder:
                "Ex. Accès VIP séparé, invitation bilingue français/anglais, contrôle multi-zones...",
            instructions: "Instructions complémentaires",
            instructionsPlaceholder: "Créneaux préférés pour être contacté, contraintes logistiques...",
            fileLabel: "Fichier de référence ou inspiration graphique (facultatif)",
            filePrompt: "Joindre une maquette, charte ou photo d'inspiration",
            fileHint: "Formats acceptés : PDF, PNG, JPG (max. 10 Mo)",
            fileButton: "Choisir un fichier",
        },
        summary: {
            title: "Récapitulatif et soumission",
            description:
                "Vérifiez l'ensemble de vos informations avant d'envoyer votre demande. Aucun paiement immédiat n'est déclenché.",
            edit: "Modifier",
            sections: {
                client: "1. Client",
                event: "2. Événement",
                guests: "3. Invités",
                services: "4 & 5. Services et budget",
            },
            labels: {
                name: "Nom",
                email: "E-mail",
                phone: "Téléphone",
                location: "Localisation",
                profile: "Profil",
                event: "Événement",
                dateTime: "Date & heure",
                at: "à",
                venue: "Lieu",
                guestsEstimated: "Invités estimés",
                invitationsWanted: "Invitations souhaitées",
                format: "Format",
                companions: "Accompagnateurs",
                yes: "Oui",
                no: "Non",
                services: "Services",
                noneSelected: "Aucun sélectionné",
                budget: "Budget estimatif",
                notProvided: "Non renseigné",
                notSpecified: "Non précisé",
            },
            consent:
                "J'accepte les conditions de traitement des données par VELORA afin d'étudier ma demande et d'établir une proposition commerciale personnalisée. *",
        },
        nav: {
            previous: "Précédent",
            next: "Continuer",
            submit: "Soumettre ma demande",
            submitting: "Envoi en cours...",
        },
    },

    confirmation: {
        portal: "Portail d'accès",
        reference: "RÉF.",
        title: "Votre demande a bien été reçue.",
        text: "Merci pour votre confiance. L'équipe VELORA examine actuellement les informations de votre événement et prendra contact avec vous très prochainement. Aucun paiement n'est déclenché à cette étape.",
        snapshot: {
            event: "Événement",
            requester: "Demandeur",
            status: "Statut du dossier",
            inReview: "En cours d'examen",
            defaultEvent: "Réception privée VELORA",
            defaultRequester: "Organisateur VELORA",
        },
        nextTitle: "Les prochaines étapes avec VELORA",
        next: [
            {
                title: "Examen de votre demande",
                text: "Notre équipe étudie vos besoins en invitations, invités et logistique le jour J.",
            },
            {
                title: "Prise de contact dédiée",
                text: "Un conseiller VELORA vous contacte par e-mail, téléphone ou WhatsApp.",
            },
            {
                title: "Proposition sur mesure",
                text: "Vous recevez une offre commerciale personnalisée avant tout engagement.",
            },
            {
                title: "Activation de votre espace",
                text: "Après acceptation et paiement, votre compte organisateur est créé ou activé.",
            },
        ],
        discoverStudio: "Découvrir le Studio VELORA",
        backHome: "Retour à l'accueil",
    },

    organizer: {
        "screens": eventScreensFr,
        "singleEventMode": "Mode 1 événement",
        "dashboard": {
            "eyebrow": "Tableau de bord événement",
            "globalView": "Vue globale",
            "activeEvent": "Événement actif",
            "createAnother": "Créer un autre événement",
            "nav": {
                "label": "Navigation de l'événement",
                "invitations": "Invitations",
                "tickets": "Billets & QR codes",
                "agents": "Agents",
                "access": "Contrôle d'accès",
                "orders": "Packs & commandes",
                "settings": "Paramètres"
            },
            "manageGuests": "Gérer les invités",
            "customiseTicket": "Personnaliser le billet",
            "status": "Statut",
            "edit": "Modifier les informations",
            "kpiLabel": "Indicateurs clés",
            "guests": "Invités enregistrés",
            "guestsNote": "Liste de cet événement",
            "invitations": "Invitations générées & envoyées",
            "sent": "envoyées",
            "pending": "en attente de distribution",
            "rsvp": "Réponses RSVP",
            "arrived": "Invités déjà arrivés (Scans)",
            "expected": "attendus",
            "arrivedNote": "Entrées réelles validées sur place",
            "rsvpChart": "Répartition des réponses RSVP",
            "rsvpEmpty": "Les réponses des invités apparaîtront ici dès que le RSVP sera disponible.",
            "progress": "Progression des invitations",
            "progressHint": "De la liste d'invités à l'envoi effectif",
            "guestsEntered": "Invités saisis",
            "quota": "quota commandé",
            "ticketsGenerated": "Billets QR générés",
            "invitationsSent": "Invitations envoyées",
            "accessTitle": "Contrôle d'accès le jour J",
            "accessHint": "Entrées validées par QR code unique",
            "entries": "entrées",
            "activeAgents": "agent(s) actif(s)",
            "duplicates": "tentative(s) de doublon",
            "latestRsvp": "Dernières réponses RSVP",
            "activity": "Activités récentes",
            "noActivity": "Aucun contrôle d'entrée pour le moment.",
            "results": {
                "ACCEPTE": "Entrée validée",
                "DEJA_UTILISE": "Billet déjà utilisé",
                "EXPIRE": "Billet expiré",
                "INVALIDE": "Billet invalide"
            },
            "loading": "Chargement de l'événement…",
            "loadError": "Impossible de charger cet événement.",
            "missing": "Cet événement est introuvable ou ne vous appartient pas."
        },
        "accountPage": {
            "subtitle": "Gérez vos informations personnelles, la sécurité et les préférences de votre compte VELORA.",
            "save": "Enregistrer les modifications",
            "sectionsLabel": "Sections du compte",
            "notice": "La modification du compte n'est pas encore prise en charge par le serveur. La langue et la déconnexion fonctionnent ; les éléments grisés seront activés plus tard.",
            "profile": {
                "nav": "Mon profil",
                "title": "Informations personnelles",
                "hint": "Votre identité visible sur votre espace organisateur VELORA.",
                "photo": "Photo de profil",
                "photoHint": "JPG ou PNG recommandé • 400 × 400 px minimum",
                "changePhoto": "Modifier la photo",
                "removePhoto": "Supprimer",
                "firstName": "Prénom",
                "lastName": "Nom",
                "displayName": "Nom d'affichage",
                "birthDate": "Date de naissance (facultative)",
                "gender": "Genre (facultatif)"
            },
            "contact": {
                "title": "Informations de contact",
                "hint": "Coordonnées utilisées pour la connexion et le support VELORA.",
                "email": "Adresse e-mail",
                "phone": "Numéro de téléphone",
                "none": "Non renseigné",
                "whatsapp": "Numéro WhatsApp",
                "country": "Pays",
                "city": "Ville"
            },
            "security": {
                "nav": "Sécurité",
                "title": "Sécurité du compte",
                "hint": "Protégez l'accès à votre compte.",
                "password": "Modifier le mot de passe",
                "current": "Mot de passe actuel",
                "next": "Nouveau mot de passe",
                "confirm": "Confirmation",
                "update": "Mettre à jour le mot de passe",
                "sessions": "Sessions",
                "thisDevice": "Cet appareil",
                "currentSession": "Session actuelle",
                "logoutOthers": "Déconnecter toutes les autres sessions"
            },
            "notifications": {
                "title": "Notifications",
                "hint": "Choisissez comment et pour quels événements VELORA vous informe.",
                "items": [
                    [
                        "Notifications par e-mail",
                        "Messages envoyés à votre adresse"
                    ],
                    [
                        "Notifications WhatsApp",
                        "Alertes rapides sur votre numéro"
                    ],
                    [
                        "Notifications concernant les événements",
                        "Rappels de dates clés et changements de statut"
                    ],
                    [
                        "Nouvelles réponses RSVP",
                        "Confirmations et déclins de vos invités"
                    ],
                    [
                        "Activité des invitations",
                        "Statuts d'envoi et erreurs de livraison"
                    ],
                    [
                        "Activité des agents",
                        "Connexions et rapports de contrôle d'accès"
                    ],
                    [
                        "Commandes et paiements",
                        "Factures et confirmations de packs"
                    ],
                    [
                        "Alertes de sécurité",
                        "Nouvel appareil et modifications sensibles"
                    ]
                ]
            },
            "preferences": {
                "title": "Préférences",
                "hint": "Personnalisez la langue, les formats régionaux et l'affichage.",
                "language": "Langue de l'interface",
                "dateFormat": "Format de date",
                "timezone": "Fuseau horaire",
                "display": "Préférences d'affichage",
                "comfortable": "Affichage confortable (par défaut)"
            },
            "manage": {
                "title": "Gestion du compte",
                "session": "Session",
                "sessionHint": "Déconnectez-vous de votre compte sur cet appareil.",
                "danger": "ZONE SENSIBLE",
                "deactivate": "Désactiver le compte",
                "delete": "Supprimer le compte"
            }
        },
        "global": "Global",
        "quickAccess": "Accès rapide événement",
        "openSelected": "Aller à l'événement sélectionné",
        "noEventShort": "Aucun événement",
        "createEvent": "Créer un événement",
        "newEvent": "Nouvel événement",
        "navLabel": "Navigation globale",
        "overview": "Vue d'ensemble",
        "account": "Paramètres du compte",
        "organisations": "Mes organisations",
        "role": "Organisateur",
        "eventsOne": "événement",
        "eventsMany": "événements",
        "openMenu": "Ouvrir le menu",
        "closeMenu": "Fermer le menu",
        "soon": "Bientôt disponible",
        "title": "Vue d'ensemble",
        "subtitle": "Pilotez l'ensemble de vos événements actifs et accédez rapidement à chaque espace.",
        "loading": "Chargement de vos événements…",
        "loadError": "Impossible de charger vos événements.",
        "retry": "Réessayer",
        "myEvents": "Mes événements",
        "myEventsHint": "Sélectionnez un événement pour accéder à son tableau de bord, ses invitations et son contrôle d'accès.",
        "empty": "Vous n'avez pas encore d'événement.",
        "guests": "Invités",
        "confirmations": "Confirmations",
        "rsvpUnavailable": "Suivi RSVP bientôt disponible",
        "manage": "Gérer l'événement",
        "viewArchive": "Consulter l'archive",
        "phases": {
            "draft": "Brouillon",
            "upcoming": "À venir",
            "ongoing": "En cours",
            "finished": "Terminé",
            "cancelled": "Annulé"
        },
        "types": {
            "MARIAGE": "Mariage",
            "ANNIVERSAIRE": "Anniversaire",
            "SOIREE_PRIVEE": "Soirée privée",
            "FIANCAILLES": "Fiançailles",
            "EVENEMENT_FAMILIAL": "Événement familial",
            "AUTRE": "Autre"
        },
        "stats": {
            "label": "Statistiques globales",
            "events": "Nombre total d'événements",
            "upcoming": "à venir",
            "ongoing": "en cours",
            "finished": "terminé(s)",
            "draft": "brouillon(s)",
            "guests": "Total des invités enregistrés",
            "allEvents": "Tous événements confondus",
            "rsvp": "Total des confirmations (RSVP)"
        },
        "form": {
            "editTitle": "Modifier l'événement",
            "save": "Enregistrer",
            "saving": "Enregistrement…",
            "title": "Créer un événement",
            "close": "Fermer",
            "organisationName": "Nom de votre organisation",
            "organisation": "Organisation",
            "name": "Nom de l'événement",
            "type": "Type d'événement",
            "start": "Début",
            "end": "Fin (facultatif)",
            "venue": "Lieu",
            "address": "Adresse (facultatif)",
            "cancel": "Annuler",
            "submit": "Créer l'événement",
            "submitting": "Création…",
            "required": "Ce champ est obligatoire.",
            "endBeforeStart": "La fin doit suivre le début.",
            "genericError": "La création a échoué. Réessayez."
        }
    },
    agent: agentScreenFr,
    spaces: {
        organizer: "Espace organisateur",
        agent: "Espace agent",
        admin: "Espace administrateur",
        logout: "Se déconnecter",
        loggingOut: "Déconnexion…",
    },
};

export type Dictionary = typeof fr;
