import { eventScreensEn } from "./event-screens";
import type { Dictionary } from "./fr";
import { agentScreenEn } from "./agent-screen";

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
        header: { autosave: "Autosave", saved: "Draft saved", portal: "Portal" },
        hero: { eyebrow: "Custom request journey", title: "Organize your event with VELORA" },
        stepCounter: "Step {step} of {total}",
        stepsLabel: "Form steps",
        stepNames: ["Client", "Event", "Guests", "Services", "Budget", "Summary"],
        required: "required",
        errors: {
            validation: "Please fill in all required fields (*) correctly before continuing.",
            consent: "Please accept the data processing terms before submitting your request.",
            fileType: "Unsupported format. Please use a PDF, PNG or JPG file.",
            fileSize: "File too large (10 MB maximum).",
            unavailable:
                "Sending requests is not available yet. Please try again later or contact us directly.",
            tooManyRequests: "Too many requests sent. Please wait a few minutes.",
            generic: "Your request could not be sent. Please try again in a moment.",
        },
        client: {
            title: "Client information",
            description:
                "Enter your contact details so our team can prepare and send you your personalized proposal.",
            fullName: "Full name *",
            fullNamePlaceholder: "E.g. Nadia Kamga",
            email: "Email address *",
            emailPlaceholder: "nadia@example.com",
            phone: "Phone number *",
            phonePlaceholder: "+237 6 90 12 34 56",
            whatsapp: "WhatsApp number (if different)",
            whatsappPlaceholder: "+237 6 77 00 11 22",
            country: "Country *",
            defaultCountry: "Cameroon",
            city: "City *",
            cityPlaceholder: "Douala",
            profile: "Your profile *",
            profiles: {
                PARTICULIER: { title: "Individual", description: "Wedding, birthday" },
                ENTREPRISE: { title: "Company", description: "Gala, launch, dinner" },
                AGENCE: { title: "Event agency", description: "Multi-client organization" },
            },
        },
        event: {
            title: "Event information",
            description:
                "Describe the nature, date and venue of your event so we can adapt the VELORA setup.",
            name: "Event name *",
            namePlaceholder: "E.g. Nadia & Samuel's wedding",
            type: "Event type *",
            types: {
                MARIAGE: "Wedding",
                ANNIVERSAIRE: "Birthday",
                SOIREE_PRIVEE: "Private party",
                FIANCAILLES: "Engagement",
                EVENEMENT_FAMILIAL: "Family event",
                AUTRE: "Other",
            },
            date: "Planned date *",
            startTime: "Start time *",
            endTime: "End time (optional)",
            venue: "Venue name *",
            venuePlaceholder: "E.g. Akwa Palace Hotel",
            city: "Event city *",
            cityPlaceholder: "Douala",
            address: "Address or location *",
            addressPlaceholder: "Boulevard de la Liberté, Akwa district",
            eventDescription: "Description and additional information",
            eventDescriptionPlaceholder: "Theme, dress code, planned program or any useful details...",
        },
        guests: {
            title: "Number and management of guests",
            description:
                "Specify the expected number of guests and how your invitations should be structured.",
            total: "Estimated total number of guests *",
            totalPlaceholder: "E.g. 250",
            invitations: "Number of invitations wanted *",
            invitationsPlaceholder: "E.g. 150",
            invitationType: "Invitation type *",
            invitationTypes: {
                NOMINATIVES: {
                    title: "Named",
                    description: "Each invitation shows the guest's exact name and personal QR code.",
                },
                NON_NOMINATIVES: {
                    title: "Unnamed",
                    description: "Numbered invitations to hand out freely, with single-use access control.",
                },
            },
            companions: "Companion management *",
            companionsYes: "Yes, manage companions (+1 / couple)",
            companionsNo: "No, individual access only",
            companionsMax: "Maximum number of companions per invitation",
            addLater: "I want to be able to add or edit guests later, after validation.",
        },
        services: {
            title: "Desired services",
            description:
                "Select the VELORA services you want to include in your commercial proposal.",
            items: {
                INVITATIONS_NUMERIQUES: "Personalized digital invitations",
                PERSONNALISATION_GRAPHIQUE: "Custom graphic design",
                DISTRIBUTION_WHATSAPP: "WhatsApp delivery",
                DISTRIBUTION_EMAIL: "Email delivery",
                GESTION_RSVP: "RSVP management",
                CONTROLE_ACCES_QR: "QR code access control",
                AGENTS_CONTROLE: "Access control agents on the day",
                BRACELETS: "Identification wristbands",
                IMPRESSION_PHYSIQUE: "Printed invitations",
            },
            conditionalTitle: "Details about the selected additional services:",
            agentsCount: "Number of agents wanted",
            agentsPlaceholder: "E.g. 4",
            wristbandsQty: "Number of wristbands",
            wristbandsPlaceholder: "E.g. 250",
            printCopies: "Number of printed copies",
            printPlaceholder: "E.g. 100",
        },
        budget: {
            title: "Budget and special requirements",
            description:
                "Share your indicative budget and any useful graphic inspiration to design your offer.",
            estimate: "Estimated budget (optional)",
            estimatePlaceholder: "E.g. 350,000 FCFA or €550",
            specialNeeds: "Special requirements",
            specialNeedsPlaceholder:
                "E.g. Separate VIP access, bilingual French/English invitation, multi-zone control...",
            instructions: "Additional instructions",
            instructionsPlaceholder: "Preferred times to be contacted, logistical constraints...",
            fileLabel: "Reference file or graphic inspiration (optional)",
            filePrompt: "Attach a mockup, brand guidelines or inspiration photo",
            fileHint: "Accepted formats: PDF, PNG, JPG (max. 10 MB)",
            fileButton: "Choose a file",
        },
        summary: {
            title: "Summary and submission",
            description:
                "Check all your information before sending your request. No immediate payment is triggered.",
            edit: "Edit",
            sections: {
                client: "1. Client",
                event: "2. Event",
                guests: "3. Guests",
                services: "4 & 5. Services and budget",
            },
            labels: {
                name: "Name",
                email: "Email",
                phone: "Phone",
                location: "Location",
                profile: "Profile",
                event: "Event",
                dateTime: "Date & time",
                at: "at",
                venue: "Venue",
                guestsEstimated: "Estimated guests",
                invitationsWanted: "Invitations wanted",
                format: "Format",
                companions: "Companions",
                yes: "Yes",
                no: "No",
                services: "Services",
                noneSelected: "None selected",
                budget: "Estimated budget",
                notProvided: "Not provided",
                notSpecified: "Not specified",
            },
            consent:
                "I accept the data processing terms of VELORA so that my request can be reviewed and a personalized commercial proposal prepared. *",
        },
        nav: {
            previous: "Previous",
            next: "Continue",
            submit: "Submit my request",
            submitting: "Sending...",
        },
    },

    confirmation: {
        portal: "Access portal",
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
        discoverStudio: "Discover the VELORA Studio",
        backHome: "Back to home",
    },

    organizer: {
        "screens": eventScreensEn,
        "singleEventMode": "Single event view",
        "dashboard": {
            "eyebrow": "Event dashboard",
            "globalView": "Global view",
            "activeEvent": "Active event",
            "createAnother": "Create another event",
            "nav": {
                "label": "Event navigation",
                "invitations": "Invitations",
                "tickets": "Tickets & QR codes",
                "agents": "Agents",
                "access": "Access control",
                "orders": "Packs & orders",
                "settings": "Settings"
            },
            "manageGuests": "Manage guests",
            "customiseTicket": "Customise ticket",
            "status": "Status",
            "edit": "Edit details",
            "kpiLabel": "Key figures",
            "guests": "Registered guests",
            "guestsNote": "Guest list of this event",
            "invitations": "Invitations generated & sent",
            "sent": "sent",
            "pending": "awaiting distribution",
            "rsvp": "RSVP replies",
            "arrived": "Guests arrived (scans)",
            "expected": "expected",
            "arrivedNote": "Entries validated on site",
            "rsvpChart": "RSVP breakdown",
            "rsvpEmpty": "Guest replies will appear here once RSVP is available.",
            "progress": "Invitation progress",
            "progressHint": "From guest list to delivery",
            "guestsEntered": "Guests entered",
            "quota": "ordered quota",
            "ticketsGenerated": "QR tickets generated",
            "invitationsSent": "Invitations sent",
            "accessTitle": "Access control on the day",
            "accessHint": "Entries validated by unique QR code",
            "entries": "entries",
            "activeAgents": "active agent(s)",
            "duplicates": "duplicate attempt(s)",
            "latestRsvp": "Latest RSVP replies",
            "activity": "Recent activity",
            "noActivity": "No entry check yet.",
            "results": {
                "ACCEPTE": "Entry validated",
                "DEJA_UTILISE": "Ticket already used",
                "EXPIRE": "Ticket expired",
                "INVALIDE": "Invalid ticket"
            },
            "loading": "Loading the event…",
            "loadError": "This event could not be loaded.",
            "missing": "This event does not exist or is not yours."
        },
        "accountPage": {
            "subtitle": "Manage your personal details, security and preferences.",
            "save": "Save changes",
            "sectionsLabel": "Account sections",
            "notice": "The server does not support account changes yet. Language and sign out work; greyed items will be enabled later.",
            "profile": {
                "nav": "My profile",
                "title": "Personal information",
                "hint": "Your identity in your VELORA organiser space.",
                "photo": "Profile photo",
                "photoHint": "JPG or PNG recommended • 400 × 400 px minimum",
                "changePhoto": "Change photo",
                "removePhoto": "Remove",
                "firstName": "First name",
                "lastName": "Last name",
                "displayName": "Display name",
                "birthDate": "Date of birth (optional)",
                "gender": "Gender (optional)"
            },
            "contact": {
                "title": "Contact information",
                "hint": "Used for sign in and VELORA support.",
                "email": "Email address",
                "phone": "Phone number",
                "none": "Not provided",
                "whatsapp": "WhatsApp number",
                "country": "Country",
                "city": "City"
            },
            "security": {
                "nav": "Security",
                "title": "Account security",
                "hint": "Protect access to your account.",
                "password": "Change password",
                "current": "Current password",
                "next": "New password",
                "confirm": "Confirmation",
                "update": "Update password",
                "sessions": "Sessions",
                "thisDevice": "This device",
                "currentSession": "Current session",
                "logoutOthers": "Sign out all other sessions"
            },
            "notifications": {
                "title": "Notifications",
                "hint": "Choose how and when VELORA keeps you informed.",
                "items": [
                    [
                        "Email notifications",
                        "Messages sent to your address"
                    ],
                    [
                        "WhatsApp notifications",
                        "Quick alerts on your number"
                    ],
                    [
                        "Event notifications",
                        "Key date reminders and status changes"
                    ],
                    [
                        "New RSVP replies",
                        "Guest acceptances and declines"
                    ],
                    [
                        "Invitation activity",
                        "Delivery status and errors"
                    ],
                    [
                        "Agent activity",
                        "Sign-ins and access reports"
                    ],
                    [
                        "Orders and payments",
                        "Invoices and pack confirmations"
                    ],
                    [
                        "Security alerts",
                        "New device and sensitive changes"
                    ]
                ]
            },
            "preferences": {
                "title": "Preferences",
                "hint": "Language, regional formats and display.",
                "language": "Interface language",
                "dateFormat": "Date format",
                "timezone": "Time zone",
                "display": "Display",
                "comfortable": "Comfortable (default)"
            },
            "manage": {
                "title": "Account management",
                "session": "Session",
                "sessionHint": "Sign out of your account on this device.",
                "danger": "SENSITIVE AREA",
                "deactivate": "Deactivate account",
                "delete": "Delete account"
            }
        },
        "global": "Global",
        "quickAccess": "Quick event access",
        "openSelected": "Go to the selected event",
        "noEventShort": "No event",
        "createEvent": "Create an event",
        "newEvent": "New event",
        "navLabel": "Global navigation",
        "overview": "Overview",
        "account": "Account settings",
        "organisations": "My organisations",
        "role": "Organiser",
        "eventsOne": "event",
        "eventsMany": "events",
        "openMenu": "Open menu",
        "closeMenu": "Close menu",
        "soon": "Coming soon",
        "title": "Overview",
        "subtitle": "Manage all your active events and reach each space quickly.",
        "loading": "Loading your events…",
        "loadError": "Your events could not be loaded.",
        "retry": "Try again",
        "myEvents": "My events",
        "myEventsHint": "Select an event to open its dashboard, invitations and access control.",
        "empty": "You have no event yet.",
        "guests": "Guests",
        "confirmations": "Confirmations",
        "rsvpUnavailable": "RSVP tracking coming soon",
        "manage": "Manage event",
        "viewArchive": "View archive",
        "phases": {
            "draft": "Draft",
            "upcoming": "Upcoming",
            "ongoing": "In progress",
            "finished": "Finished",
            "cancelled": "Cancelled"
        },
        "types": {
            "MARIAGE": "Wedding",
            "ANNIVERSAIRE": "Birthday",
            "SOIREE_PRIVEE": "Private party",
            "FIANCAILLES": "Engagement",
            "EVENEMENT_FAMILIAL": "Family event",
            "AUTRE": "Other"
        },
        "stats": {
            "label": "Overall statistics",
            "events": "Total events",
            "upcoming": "upcoming",
            "ongoing": "in progress",
            "finished": "finished",
            "draft": "draft",
            "guests": "Total registered guests",
            "allEvents": "Across all events",
            "rsvp": "Total confirmations (RSVP)"
        },
        "form": {
            "editTitle": "Edit event",
            "save": "Save",
            "saving": "Saving…",
            "title": "Create an event",
            "close": "Close",
            "organisationName": "Your organisation name",
            "organisation": "Organisation",
            "name": "Event name",
            "type": "Event type",
            "start": "Start",
            "end": "End (optional)",
            "venue": "Venue",
            "address": "Address (optional)",
            "cancel": "Cancel",
            "submit": "Create event",
            "submitting": "Creating…",
            "required": "This field is required.",
            "endBeforeStart": "The end must be after the start.",
            "genericError": "Creation failed. Please try again."
        }
    },
    agent: agentScreenEn,
    spaces: {
        organizer: "Organizer space",
        agent: "Agent space",
        admin: "Administrator space",
        logout: "Sign out",
        loggingOut: "Signing out…",
    },
};
