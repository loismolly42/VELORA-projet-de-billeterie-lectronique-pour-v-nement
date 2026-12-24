import type { Dictionary } from "./fr";

export const en: Dictionary = {
    meta: {
        homeTitle: "VELORA — Digital invitations and access control for private events",
        homeDescription:
            "Create, customize and share your digital invitations. Manage your guests and secure every entrance with VELORA.",
        loginTitle: "Sign in — VELORA",
        forgotPasswordTitle: "Forgot password — VELORA",
        accessRequestTitle: "Access request — VELORA",
        confirmationTitle: "Request confirmation — VELORA",
    },

    language: { label: "Change language", fr: "FR", en: "EN", frName: "Français", enName: "English" },

    nav: {
        main: "Main navigation",
        mobile: "Mobile navigation",
        openMenu: "Open navigation menu",
        closeMenu: "Close navigation menu",
        items: {
            home: "Home",
            features: "Features",
            howItWorks: "How it works",
            packs: "Our packs",
            faq: "FAQ",
            contact: "Contact",
        },
        login: "Sign in",
        accessRequest: "Request access",
    },

    footer: {
        description:
            "The technology platform dedicated to exceptional digital invitations and secure access control for your private events.",
        navigation: "Navigation",
        usefulLinks: "Useful links",
        useful: {
            examples: "Invitation examples",
            legal: "Legal notice",
            privacy: "Privacy policy",
            terms: "Terms of use",
        },
        contact: "Contact",
        address: "Paris, France",
        copyright: "© 2026 VELORA. All rights reserved.",
        tagline: "Digital invitations & access control platform.",
    },

    landing: {
        hero: {
            title: "Your events deserve an exceptional invitation.",
            text: "Create, customize and share your digital invitations. Manage your guests and secure every entrance with VELORA.",
            primary: "Create my event",
            secondary: "Discover the platform",
            topBadge: "Access verified in real time • 142 / 150 guests",
            bottomBadge: "Anti-duplication control active",
            imageAlt: "Elegant evening wedding reception",
            tag: "Wedding",
            date: "14.06.2025",
            names: "Camille & Thomas",
            venue: "Domaine de Chantilly • 6:30 PM",
            guestLabel: "Guest",
            guestName: "Claire Moreau",
            status: "Confirmed",
            ticketLabel: "Personal ticket",
            ticketId: "#VL-8492-VIP",
            ticketValid: "Valid for 2 people",
            qrAlt: "Unique access QR code",
        },
        intro: {
            title: "Reinvent the way you invite.",
            text: "No more scattered messages and approximate paper lists. VELORA brings together refined digital invitations, centralized RSVP tracking and secure access control in one intuitive platform.",
            imageAlt: "Visual composition of a VELORA digital invitation and QR ticket",
            highlights: [
                {
                    title: "Instant delivery",
                    text: "Share your invitations by private link, SMS or email in one click.",
                },
                {
                    title: "Controlled entrance",
                    text: "Validate every entry on the day with immediate accuracy.",
                },
            ],
        },
        features: {
            title: "Everything you need for your event.",
            description:
                "Five technology pillars designed to give your guests a flawless experience from the moment they receive their digital card.",
            items: [
                {
                    title: "Digital invitations",
                    text: "Create and send elegant digital invitations, available on every smartphone with no download.",
                },
                {
                    title: "Customization",
                    text: "Adapt each invitation to the visual identity of your event: visuals, program, venue and dress code.",
                },
                {
                    title: "Guest management",
                    text: "Manage your guest list, handle companions and track invitation delivery at a glance.",
                },
                {
                    title: "Tickets and QR codes",
                    text: "Generate a unique, named QR code for each invitation, ready to be shown at your event's entrance.",
                },
                {
                    title: "Access control",
                    text: "Check invitations in real time with instant scanning and automatically block any duplicate entry.",
                },
            ],
        },
        steps: {
            title: "Your event in a few steps.",
            description:
                "A smooth journey from the first idea to welcoming your guests, without any technical friction.",
            items: [
                {
                    title: "Create your event.",
                    text: "Define the title, date, venue and essential details of your event.",
                },
                {
                    title: "Choose your pack.",
                    text: "Select the invitation quota and the options that fit the size of your event.",
                },
                {
                    title: "Add your guests and customize your invitations.",
                    text: "Import your guests and shape a digital card true to the spirit of your evening.",
                },
                {
                    title: "Share the invitations and control access on the day.",
                    text: "Send individual tickets and scan each QR code at the entrance with peace of mind.",
                },
            ],
        },
        showcase: {
            title: "An invitation that looks like you.",
            description:
                "See how each type of event comes to life on your guests' smartphones.",
            items: [
                {
                    badge: "Wedding",
                    title: "Camille & Thomas",
                    meta: "Saturday, June 14 • Chantilly",
                    pass: "PASS #M-042",
                    caption: "Wedding invitation",
                    alt: "Wedding invitation preview",
                },
                {
                    badge: "Birthday",
                    title: "Élodie's 30th",
                    meta: "Friday, August 22 • Rooftop Paris",
                    pass: "PASS #A-118",
                    caption: "Birthday invitation",
                    alt: "Birthday invitation preview",
                },
                {
                    badge: "Private party",
                    title: "Nuit Velours",
                    meta: "Saturday, October 18 • Le Marais",
                    pass: "PASS #SP-09",
                    caption: "Private party invitation",
                    alt: "Private party invitation preview",
                },
            ],
        },
        packs: {
            title: "Solutions tailored to your events.",
            description:
                "Clear plans based on the number of guests and the level of support you want. Indicative, customizable pricing.",
            recommended: "Recommended",
            price: "€XX",
            items: [
                {
                    name: "Essential Pack",
                    quota: "Up to 80 digital invitations",
                    unit: "/ event",
                    features: [
                        "Full invitation customization",
                        "Unique QR codes for every guest",
                        "Live RSVP tracking",
                    ],
                    cta: "Choose this pack",
                },
                {
                    name: "Signature Pack",
                    quota: "Up to 250 digital invitations",
                    unit: "/ event",
                    features: [
                        "Everything in the Essential Pack",
                        "Multi-device access control",
                        "Instant anti-duplication protection",
                        "Real-time entry statistics",
                    ],
                    cta: "Choose Signature",
                },
                {
                    name: "Prestige Pack",
                    quota: "600+ invitations or custom volume",
                    unit: "/ on quote",
                    features: [
                        "Everything in the Signature Pack",
                        "Dedicated access for your own agents",
                        "Priority support on the day",
                    ],
                    cta: "Choose Prestige",
                },
            ],
        },
        advantages: {
            title: "Why choose VELORA?",
            description:
                "A platform designed to combine the elegance of a reception house with the reliability of a modern access system.",
            items: [
                {
                    title: "Easy to use",
                    text: "Take charge of your whole event from a clear and intuitive interface.",
                },
                {
                    title: "Personalized invitations",
                    text: "Each card reflects your style with tailor-made visuals and information.",
                },
                {
                    title: "Secure access",
                    text: "Every digital ticket is protected by an individual QR code with controlled use.",
                },
                {
                    title: "Real-time entry tracking",
                    text: "Instantly see how many guests have arrived and the status of the entrance.",
                },
            ],
        },
        faq: {
            title: "Frequently asked questions.",
            description:
                "All the essential answers to prepare your invitations and your reception with confidence.",
            items: [
                {
                    question: "What is VELORA?",
                    answer: "VELORA is a digital platform dedicated to private events (weddings, birthdays, private parties, galas) that lets you create personalized invitations, manage your guest list and secure entry with QR codes.",
                },
                {
                    question: "How do I create an event?",
                    answer: "Simply choose your pack, enter the key details of your event (date, venue, time), then customize the invitation template before adding your guests.",
                },
                {
                    question: "How do digital invitations work?",
                    answer: "Each guest receives a personal link that opens directly in their smartphone browser. They find the program, the venue and their individual entry ticket there.",
                },
                {
                    question: "Does every guest have a unique QR code?",
                    answer: "Yes. Each invitation generates an encrypted, named QR code. Once validated at the entrance, it cannot be reused by anyone else.",
                },
                {
                    question: "Can I edit my guest list?",
                    answer: "At any time until the day of the event, you can add new guests, update companions or revoke an invitation if needed.",
                },
                {
                    question: "How does access control work?",
                    answer: "On the day, just scan the guest's QR code with an authorized smartphone. Validation is instant and synchronized across all entry points.",
                },
                {
                    question: "Can I use my own agents?",
                    answer: "Yes. You can assign dedicated control access to your welcome team, your relatives or your security agents so they can scan entries at the same time.",
                },
            ],
        },
        finalCta: {
            title: "Ready to take your events to a new level?",
            text: "Create your first event and discover a new way to manage your invitations.",
            button: "Get started with VELORA",
        },
    },

    login: {
        title: "Sign in",
        subtitle: "Access your VELORA space.",
        emailLabel: "Email address",
        emailPlaceholder: "you@example.com",
        passwordLabel: "Password",
        passwordPlaceholder: "••••••••",
        forgotPassword: "Forgot your password?",
        showPassword: "Show password",
        hidePassword: "Hide password",
        submit: "Sign in",
        submitting: "Signing in...",
        requestAccess: "Want to organize an event?",
        backHome: "Back to home",
        homeShort: "Home",
        errors: {
            emailInvalid: "Please enter a valid email address.",
            passwordRequired: "Please enter your password.",
            invalidCredentials: "Incorrect email address or password. Please try again.",
            tooManyAttempts: "Too many sign-in attempts. Please wait a minute before trying again.",
            generic: "Something went wrong. Please try again in a moment.",
        },
        aside: {
            title: "Glad to see you again.",
            text: "Get back to your space and keep organizing your events with ease.",
            imageAlt:
                "VELORA visual illustrating elegant digital invitations and QR tickets for private events",
            cardLabel: "Digital invitation & QR access",
            cardTitle: "Private party • Verified ticket",
            cardBadge: "VLR-VIP",
            footerLeft: "Private invitations & access control platform",
            footerRight: "Secure sign-in",
        },
    },

    forgotPassword: {
        aside: {
            title: "Secure reset.",
            text: "Quickly regain access to your digital invitations and the management of your private events, safely.",
            imageAlt: "VELORA digital invitation card and QR code",
            temporaryLink: "Encrypted temporary link",
            accountProtection: "Account protection",
            home: "Home",
        },
        stepsLabel: "Reset steps",
        steps: { request: "1. Request", sent: "2. Sent", reset: "3. New" },
        title: "Forgot your password?",
        text: "No worries. Enter your email address and we will send you a link to reset your password.",
        emailLabel: "Email address",
        emailPlaceholder: "you@example.com",
        submit: "Send the link",
        submitting: "Sending...",
        backToLogin: "Back to sign in",
        sentTitle: "Check your inbox",
        sentText:
            "If an account matches this address, a reset link has just been sent to it. Remember to check your spam folder.",
        errors: {
            emailInvalid: "Please enter a valid email address.",
            tooManyAttempts: "Too many requests. Please wait a few minutes before trying again.",
            generic: "Something went wrong. Please try again in a moment.",
        },
    },

    accessRequest: {
        header: { back: "Back to home", login: "Sign in" },
        hero: {
            badge: "Organizer access request",
            title: "Organize your event with VELORA.",
            text: "Describe your event in a few minutes with this single form. Our sales team will review your needs and propose a tailor-made offer.",
        },
        banner: {
            title: "Some required fields are incomplete",
            text: "Please check the fields marked in red before submitting your request.",
        },
        errors: {
            unavailable:
                "Sending requests is temporarily unavailable. Please try again later or contact us directly.",
            tooManyRequests: "Too many requests sent. Please wait a few minutes before trying again.",
            generic: "Your request could not be sent. Please try again in a moment.",
        },
        fieldErrors: {
            firstName: "Please enter your first name.",
            lastName: "Please enter your last name.",
            email: "Please enter a valid email address.",
            whatsapp: "Please enter your WhatsApp number.",
            location: "Please enter your city and country.",
            eventName: "Please enter the name of your event.",
            eventDate: "Please select a date.",
            eventDatePast: "The date must be today or later.",
            eventEndDate: "The end date is required and must be after the start date.",
            country: "Please enter the country.",
            city: "Please enter the city.",
            venue: "Please enter the venue.",
            guestCount: "Please estimate the number of guests (10 minimum).",
            agentsCount: "Enter a number of agents between 1 and 50.",
        },
        personal: {
            title: "Personal information",
            description:
                "Your contact details so the VELORA team can reach you and prepare your offer.",
            firstName: "First name *",
            firstNamePlaceholder: "E.g. Nadia",
            lastName: "Last name *",
            lastNamePlaceholder: "E.g. Koné",
            email: "Email address *",
            emailPlaceholder: "nadia.kone@example.com",
            whatsapp: "WhatsApp number *",
            whatsappPlaceholder: "+237 6 99 00 00 00",
            location: "City and country of residence *",
            locationPlaceholder: "E.g. Douala, Cameroon",
            referral: "How did you hear about VELORA?",
            referralPlaceholder: "Select an option",
            referralOptions: {
                INSTAGRAM: "Instagram",
                FACEBOOK: "Facebook",
                TIKTOK: "TikTok",
                RECOMMANDATION: "Word of mouth / Recommendation",
                GOOGLE: "Google search",
                EVENEMENT_VELORA: "At an event managed by VELORA",
                AUTRE: "Other",
            },
            referralOther: "Tell us how you discovered VELORA",
            referralOtherPlaceholder: "E.g. Wedding planner partner, wedding fair...",
        },
        event: {
            title: "Event information",
            description: "Specify the nature, schedule and venue of your event.",
            name: "Event name *",
            namePlaceholder: "E.g. Nadia & Samuel's wedding",
            type: "Event type *",
            types: {
                MARIAGE: "Wedding",
                ANNIVERSAIRE: "Birthday",
                SOIREE_PRIVEE: "Private party",
                FIANCAILLES: "Engagement",
                EVENEMENT_FAMILIAL: "Family event",
                GALA_RECEPTION: "Gala & Reception",
                AUTRE: "Other",
            },
            typeOther: "Specify the event type",
            typeOtherPlaceholder: "E.g. Charity dinner, christening, award ceremony...",
            duration: "Event duration *",
            durations: { UNE_JOURNEE: "One day", PLUSIEURS_JOURS: "Several days" },
            date: "Event date *",
            endDate: "End date *",
            startTime: "Start time",
            endTime: "End time",
            country: "Country *",
            countryPlaceholder: "E.g. Cameroon",
            city: "City *",
            cityPlaceholder: "E.g. Douala",
            venue: "Venue *",
            venuePlaceholder: "E.g. Akwa Palace Hotel",
            guestCount: "Expected number of guests *",
            guestCountPlaceholder: "E.g. 350",
        },
        services: {
            title: "Desired services",
            description: "Select one or more services for your event.",
            items: {
                INVITATIONS_NUMERIQUES: "Personalized digital invitations",
                INVITATIONS_NOMINATIVES: "Named invitations",
                BILLETS_QR: "Tickets with QR codes",
                DISTRIBUTION_WHATSAPP: "WhatsApp delivery",
                DISTRIBUTION_SMS: "SMS delivery",
                DISTRIBUTION_EMAIL: "Email delivery",
                GESTION_RSVP: "RSVP management",
                CONTROLE_ACCES: "Access control",
                AGENTS_CONTROLE: "Control agents",
                IMPRESSION_INVITATIONS: "Invitation printing",
                BRACELETS: "Identification wristbands",
            },
            agentsCount: "Number of control agents wanted",
            agentsHint:
                "Leave empty if you would like our recommendation based on the number of guests.",
            agentsPlaceholder: "E.g. 4",
            adviceTitle: "Ask the VELORA team for advice",
            adviceText:
                "I am not sure which services to choose: I would like VELORA to recommend the ideal package.",
        },
        extra: {
            title: "Additional information",
            description: "Help us refine our commercial proposal (optional).",
            budget: "Estimated budget (optional)",
            budgetOptions: {
                NON_PRECISE: "I prefer to receive a VELORA estimate",
                MOINS_250K: "Less than 250,000 FCFA",
                DE_250K_A_500K: "250,000 – 500,000 FCFA",
                DE_500K_A_1M: "500,000 – 1,000,000 FCFA",
                PLUS_1M: "More than 1,000,000 FCFA (Custom)",
            },
            specialNeeds: "Special requirements",
            specialNeedsPlaceholder: "E.g. Separate VIP access, strict protocol, bilingual invitations...",
            comments: "Additional comments",
            commentsPlaceholder: "Add any useful details about your event or your expectations...",
        },
        summary: {
            eyebrow: "Summary",
            title: "Your request",
            client: "Requester",
            event: "Event",
            typeDuration: "Type & Duration",
            dateVenue: "Date & Place",
            guests: "Expected guests",
            guestsUnit: "guests",
            toComplete: "To be completed",
            toSpecify: "To be specified",
            services: "Selected services",
            noServices: "No service selected",
            adviceChip: "VELORA advice requested",
            notice:
                "No active account or automatic payment is created at this stage. Organizer access is activated after commercial validation and payment confirmation.",
            submit: "Submit my request",
            submitting: "Sending...",
        },
    },

    confirmation: {
        login: "Sign in",
        reference: "REF.",
        title: "Your request has been received.",
        text: "Thank you for your trust. The VELORA team is reviewing your event details and will contact you very soon. No payment is triggered at this stage.",
        snapshot: {
            event: "Event",
            requester: "Requester",
            status: "File status",
            inReview: "Under review",
            defaultEvent: "VELORA private reception",
            defaultRequester: "VELORA organizer",
        },
        nextTitle: "Next steps with VELORA",
        next: [
            {
                title: "Review of your request",
                text: "Our team studies your needs for invitations, guests and logistics on the day.",
            },
            {
                title: "Dedicated contact",
                text: "A VELORA advisor contacts you by email, phone or WhatsApp.",
            },
            {
                title: "Tailor-made proposal",
                text: "You receive a personalized commercial offer before any commitment.",
            },
            {
                title: "Activation of your space",
                text: "After acceptance and payment, your organizer account is created or activated.",
            },
        ],
        backHome: "Back to home",
        newRequest: "New request",
    },

    spaces: {
        organizer: "Organizer space",
        agent: "Agent space",
        admin: "Administrator space",
        logout: "Sign out",
        loggingOut: "Signing out…",
    },
};
