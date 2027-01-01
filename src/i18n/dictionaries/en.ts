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
        copyright: "© 2026 VELORA. All rights reserved.",
        tagline: "Digital invitations & access control platform.",
    },

    publicInfo: {
        loading: "Loading…",
        unavailable: "This information is temporarily unavailable.",
        noContact: "Contact details will be published soon.",
        links: { about: "About", contact: "Contact us", sales: "Terms of sale" },
        contact: { title: "Contact", intro: "A question about your invitations or access control? Write to us." },
        about: {
            title: "About VELORA",
            intro: "Digital invitations and access control for your private events.",
            fallback: "VELORA is a digital invitation and access control platform for private events.",
            contact: "Reach us",
        },
        sales: {
            title: "Terms of sale",
            intro: "Please read before ordering any offer or pack.",
            updated: "Last updated:",
            empty: "The terms of sale have not been published yet.",
            contactUs: "Contact us",
            packsLink: "Read the terms of sale",
        },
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
        header: { autosave: "Autosave", saved: "Draft saved", portal: "Portal", back: "Back to home", login: "Sign in" },
        hero: {
            badge: "Personalised request",
            title: "Plan your event with VELORA",
            text: "Tell us about your event: our team prepares a proposal suited to your guests and the services you need.",
        },
        errors: {
            unavailable: "Requests cannot be sent yet. Please try again later or contact us directly.",
            tooManyRequests: "Too many requests. Please wait a few minutes.",
            generic: "Your request could not be sent. Please try again shortly.",
        },
        fieldErrors: {
            firstName: "Please enter your first name.",
            lastName: "Please enter your last name.",
            email: "Please enter a valid email address.",
            whatsapp: "Please enter a valid WhatsApp number.",
            location: "Please enter your place of residence.",
            eventName: "Please enter your event name.",
            eventDate: "Please select your event date.",
            eventDatePast: "The event date cannot be in the past.",
            eventEndDate: "Please select a valid end date.",
            country: "Please enter the event country.",
            city: "Please enter the event city.",
            venue: "Please enter the reception venue.",
            guestCount: "Please enter a valid number of guests (minimum 10).",
            agentsCount: "The number of agents must be between 1 and 50.",
        },
        banner: { title: "Some information needs correcting", text: "Check the highlighted fields before sending your request." },
        personal: {
            title: "Your details",
            description: "So that we can get back to you.",
            firstName: "First name *",
            firstNamePlaceholder: "e.g. Nadia",
            lastName: "Last name *",
            lastNamePlaceholder: "e.g. Kamga",
            email: "Email address *",
            emailPlaceholder: "nadia@example.com",
            whatsapp: "WhatsApp number *",
            whatsappPlaceholder: "+237 6 90 12 34 56",
            location: "City and country of residence *",
            locationPlaceholder: "Douala, Cameroon",
            referral: "How did you hear about VELORA?",
            referralPlaceholder: "Select an answer",
            referralOptions: {
                INSTAGRAM: "Instagram",
                FACEBOOK: "Facebook",
                TIKTOK: "TikTok",
                RECOMMANDATION: "Recommended by someone",
                GOOGLE: "Google search",
                EVENEMENT_VELORA: "At a VELORA event",
                AUTRE: "Other",
            },
            referralOther: "Please specify",
            referralOtherPlaceholder: "How did you find us?",
        },
        event: {
            title: "Your event",
            description: "Its nature, date and venue.",
            name: "Event name *",
            namePlaceholder: "e.g. Nadia & Samuel's wedding",
            type: "Event type *",
            types: {
                MARIAGE: "Wedding",
                ANNIVERSAIRE: "Birthday",
                SOIREE_PRIVEE: "Private party",
                FIANCAILLES: "Engagement",
                EVENEMENT_FAMILIAL: "Family event",
                GALA_RECEPTION: "Gala or reception",
                AUTRE: "Other",
            },
            typeOther: "Specify the event type",
            typeOtherPlaceholder: "e.g. Christening",
            duration: "Duration *",
            durations: { UNE_JOURNEE: "One day", PLUSIEURS_JOURS: "Several days" },
            date: "Planned date *",
            endDate: "End date *",
            startTime: "Start time",
            endTime: "End time",
            country: "Country *",
            countryPlaceholder: "Cameroon",
            city: "City *",
            cityPlaceholder: "Douala",
            venue: "Reception venue *",
            venuePlaceholder: "e.g. Akwa event hall",
            guestCount: "Number of guests *",
            guestCountPlaceholder: "e.g. 150",
        },
        services: {
            title: "Services",
            description: "Tick the services you are interested in.",
            items: {
                INVITATIONS_NUMERIQUES: "Digital invitations",
                INVITATIONS_NOMINATIVES: "Named invitations",
                BILLETS_QR: "QR code tickets",
                DISTRIBUTION_WHATSAPP: "Delivery by WhatsApp",
                DISTRIBUTION_SMS: "Delivery by SMS",
                DISTRIBUTION_EMAIL: "Delivery by email",
                GESTION_RSVP: "RSVP management",
                CONTROLE_ACCES: "Access control",
                AGENTS_CONTROLE: "Door agents",
                IMPRESSION_INVITATIONS: "Printed invitations",
                BRACELETS: "Wristbands",
            },
            agentsCount: "Number of agents wanted",
            agentsHint: "Between 1 and 50. Leave empty if you do not know yet.",
            agentsPlaceholder: "e.g. 4",
            adviceTitle: "I would like advice",
            adviceText: "Our team suggests the services suited to your event.",
        },
        extra: {
            title: "Additional information",
            description: "Optional: anything that helps us prepare your proposal.",
            budget: "Estimated budget",
            budgetOptions: {
                NON_PRECISE: "I would rather not say",
                MOINS_250K: "Under 250,000 FCFA",
                DE_250K_A_500K: "250,000 to 500,000 FCFA",
                DE_500K_A_1M: "500,000 to 1,000,000 FCFA",
                PLUS_1M: "Over 1,000,000 FCFA",
            },
            specialNeeds: "Special needs",
            specialNeedsPlaceholder: "e.g. VIP access, several entrances",
            comments: "Comments",
            commentsPlaceholder: "Add any useful detail",
        },
        summary: {
            eyebrow: "Summary",
            title: "Your request",
            client: "Requester",
            event: "Event",
            typeDuration: "Type and duration",
            dateVenue: "Date and city",
            guests: "Guests",
            guestsUnit: "people",
            services: "Selected services",
            toComplete: "To be completed",
            toSpecify: "To be specified",
            noServices: "No service selected",
            adviceChip: "Advice requested",
            notice: "This request does not commit you. Our team will get back to you with a proposal.",
            submit: "Send my request",
            submitting: "Sending…",
        },
    },

    confirmation: {
        login: "Sign in", newRequest: "Make another request",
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
