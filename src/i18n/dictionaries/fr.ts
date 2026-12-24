// Dictionnaire français = référence. Le dictionnaire anglais (en.ts) doit avoir la même structure :
// TypeScript signale tout texte manquant.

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
        header: { back: "Retour à l'accueil", login: "Connexion" },
        hero: {
            badge: "Demande d'accès organisateur",
            title: "Organisez votre événement avec VELORA.",
            text: "Décrivez votre événement en quelques minutes sur ce formulaire unique. Notre équipe commerciale étudiera votre besoin et vous proposera une offre sur mesure.",
        },
        banner: {
            title: "Certains champs obligatoires sont incomplets",
            text: "Veuillez vérifier les champs signalés en rouge avant de soumettre votre demande.",
        },
        errors: {
            unavailable:
                "L'envoi des demandes est momentanément indisponible. Veuillez réessayer plus tard ou nous contacter directement.",
            tooManyRequests: "Trop de demandes envoyées. Veuillez patienter quelques minutes avant de réessayer.",
            generic: "Votre demande n'a pas pu être envoyée. Veuillez réessayer dans un instant.",
        },
        fieldErrors: {
            firstName: "Veuillez indiquer votre prénom.",
            lastName: "Veuillez indiquer votre nom.",
            email: "Veuillez saisir une adresse e-mail valide.",
            whatsapp: "Veuillez indiquer votre numéro WhatsApp.",
            location: "Veuillez indiquer votre ville et pays.",
            eventName: "Veuillez indiquer le nom de votre événement.",
            eventDate: "Veuillez sélectionner une date.",
            eventDatePast: "La date doit être aujourd'hui ou ultérieure.",
            eventEndDate: "La date de fin doit être renseignée et postérieure à la date de début.",
            country: "Veuillez indiquer le pays.",
            city: "Veuillez indiquer la ville.",
            venue: "Veuillez indiquer le lieu de réception.",
            guestCount: "Veuillez estimer le nombre d'invités (10 minimum).",
            agentsCount: "Indiquez un nombre d'agents entre 1 et 50.",
        },
        personal: {
            title: "Informations personnelles",
            description:
                "Vos coordonnées pour que l'équipe VELORA puisse vous contacter et préparer votre offre.",
            firstName: "Prénom *",
            firstNamePlaceholder: "Ex. Nadia",
            lastName: "Nom *",
            lastNamePlaceholder: "Ex. Koné",
            email: "Adresse e-mail *",
            emailPlaceholder: "nadia.kone@exemple.com",
            whatsapp: "Numéro WhatsApp *",
            whatsappPlaceholder: "+237 6 99 00 00 00",
            location: "Ville et pays de résidence *",
            locationPlaceholder: "Ex. Douala, Cameroun",
            referral: "Comment avez-vous connu VELORA ?",
            referralPlaceholder: "Sélectionner une option",
            referralOptions: {
                INSTAGRAM: "Instagram",
                FACEBOOK: "Facebook",
                TIKTOK: "TikTok",
                RECOMMANDATION: "Bouche-à-oreille / Recommandation",
                GOOGLE: "Recherche Google",
                EVENEMENT_VELORA: "Lors d'un événement géré par VELORA",
                AUTRE: "Autre",
            },
            referralOther: "Précisez comment vous avez découvert VELORA",
            referralOtherPlaceholder: "Ex. Partenaire wedding planner, salon du mariage...",
        },
        event: {
            title: "Informations sur l'événement",
            description: "Précisez la nature, le calendrier et le lieu de votre réception.",
            name: "Nom de l'événement *",
            namePlaceholder: "Ex. Mariage Nadia & Samuel",
            type: "Type d'événement *",
            types: {
                MARIAGE: "Mariage",
                ANNIVERSAIRE: "Anniversaire",
                SOIREE_PRIVEE: "Soirée privée",
                FIANCAILLES: "Fiançailles",
                EVENEMENT_FAMILIAL: "Événement familial",
                GALA_RECEPTION: "Gala & Réception",
                AUTRE: "Autre",
            },
            typeOther: "Précisez le type d'événement",
            typeOtherPlaceholder: "Ex. Dîner de charité, baptême, remise de prix...",
            duration: "Durée de l'événement *",
            durations: { UNE_JOURNEE: "Une journée", PLUSIEURS_JOURS: "Plusieurs jours" },
            date: "Date de l'événement *",
            endDate: "Date de fin *",
            startTime: "Heure de début",
            endTime: "Heure de fin",
            country: "Pays *",
            countryPlaceholder: "Ex. Cameroun",
            city: "Ville *",
            cityPlaceholder: "Ex. Douala",
            venue: "Lieu de réception *",
            venuePlaceholder: "Ex. Hôtel Akwa Palace",
            guestCount: "Nombre d'invités attendus *",
            guestCountPlaceholder: "Ex. 350",
        },
        services: {
            title: "Services souhaités",
            description: "Sélectionnez un ou plusieurs services pour votre événement.",
            items: {
                INVITATIONS_NUMERIQUES: "Invitations numériques personnalisées",
                INVITATIONS_NOMINATIVES: "Invitations nominatives",
                BILLETS_QR: "Billets avec QR codes",
                DISTRIBUTION_WHATSAPP: "Distribution WhatsApp",
                DISTRIBUTION_SMS: "Distribution SMS",
                DISTRIBUTION_EMAIL: "Distribution e-mail",
                GESTION_RSVP: "Gestion des confirmations RSVP",
                CONTROLE_ACCES: "Contrôle des accès",
                AGENTS_CONTROLE: "Agents de contrôle",
                IMPRESSION_INVITATIONS: "Impression des invitations",
                BRACELETS: "Bracelets d'identification",
            },
            agentsCount: "Nombre d'agents de contrôle souhaités",
            agentsHint:
                "Laissez vide si vous souhaitez notre recommandation selon le nombre d'invités.",
            agentsPlaceholder: "Ex. 4",
            adviceTitle: "Demander conseil à l'équipe VELORA",
            adviceText:
                "Je ne suis pas certain(e) des services à retenir : je souhaite que VELORA me recommande la formule idéale.",
        },
        extra: {
            title: "Informations complémentaires",
            description: "Aidez-nous à affiner notre proposition commerciale (facultatif).",
            budget: "Budget estimatif (facultatif)",
            budgetOptions: {
                NON_PRECISE: "Je préfère recevoir une estimation VELORA",
                MOINS_250K: "Moins de 250 000 FCFA",
                DE_250K_A_500K: "250 000 – 500 000 FCFA",
                DE_500K_A_1M: "500 000 – 1 000 000 FCFA",
                PLUS_1M: "Plus de 1 000 000 FCFA (Sur mesure)",
            },
            specialNeeds: "Besoins particuliers",
            specialNeedsPlaceholder: "Ex. Accès VIP séparé, protocole strict, invitations bilingues...",
            comments: "Commentaires supplémentaires",
            commentsPlaceholder:
                "Ajoutez toute précision utile sur votre événement ou vos attentes...",
        },
        summary: {
            eyebrow: "Récapitulatif",
            title: "Votre demande",
            client: "Demandeur",
            event: "Événement",
            typeDuration: "Type & Durée",
            dateVenue: "Date & Lieu",
            guests: "Invités attendus",
            guestsUnit: "invités",
            toComplete: "À compléter",
            toSpecify: "À préciser",
            services: "Services sélectionnés",
            noServices: "Aucun service sélectionné",
            adviceChip: "Conseil VELORA demandé",
            notice:
                "Aucun compte actif ni paiement automatique n'est créé à cette étape. L'accès organisateur est activé après validation commerciale et confirmation du paiement.",
            submit: "Soumettre ma demande",
            submitting: "Envoi en cours...",
        },
    },

    confirmation: {
        login: "Connexion",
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
        backHome: "Retour à l'accueil",
        newRequest: "Nouvelle demande",
    },

    spaces: {
        organizer: "Espace organisateur",
        agent: "Espace agent",
        admin: "Espace administrateur",
        logout: "Se déconnecter",
        loggingOut: "Déconnexion…",
    },
};

export type Dictionary = typeof fr;
