# PokéVerse

**A website for inspiration, combining the wonder of Pokémon with the wisdom of a Bible verse.**

## Table of Contents

- [About The Project](#about-the-project)
  - [Features](#features)
  - [Design Philosophy](#design-philosophy)
- [Technologies Used](#technologies-used)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
- [Usage](#usage)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Contact](#contact)
- [License](#license)

## About The Project

PokéVerse is a web application designed to bring a moment of inspiration, dedicated to my sister Jasmine as a birthday gift. With each click, user will discover a random Pokémon alongside a Bible verse, presented with a personalized message linked to the Pokémon's traits. It's a unique blend of fun, learning, and reflection, all within a beautifully crafted user interface.

### Features

- **Pokémon Discovery:** Encounter a new, randomly selected Pokémon with its image, description, types, abilities, stats, and evolution details.
- **Inspirational Bible Verse:** Receive a relevant Bible verse, with the option to choose between a random verse or a verse of the day from different APIs.
- **Personalized Message:** A unique message that connects the discovered Pokémon's primary type/trait to a positive, reflective insight.
- **Interactive UI:** Expandable sections for detailed Pokémon stats, abilities, and evolution chains.
- **Responsive Design:** Optimized for both desktop and mobile viewing.

### Design Philosophy

Christian Turquoise Spirituality: Ethereal, layered translucency with soft turquoise gradients, Christian symbolism through trinity knots and Celtic crosses, Calming color transitions (turquoise to teal), Gentle animations and meditative atmosphere, Interactive elements reveal deeper Pokémon insights.

## Technologies Used

- **Frontend Framework:** React (with Vite)
- **Styling:** Tailwind CSS
- **UI Components:** Radix UI, shadcn/ui
- **Routing:** Wouter
- **State Management:** React Hooks (`useState`, `useEffect`)
- **API Integration:** Fetch API (for PokeAPI and Bible APIs)
- **Language:** TypeScript
- **Package Manager:** pnpm

## Getting Started

### Prerequisites

- Node.js (LTS version recommended)
- pnpm

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Jon-Ting/pokeverse.git
    cd pokeverse
    ```
2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

## Usage

To run the application in development mode:

```bash
pnpm run dev
```

This will start the development server, usually accessible at `http://localhost:3000`.

### AI-powered “Pokémon → Bible verse” matching (optional)

This project can (optionally) ask an LLM provider (Anthropic, OpenAI, Gemini, Cohere, Mistral, DeepSeek, Groq, Fireworks, or xAI) to pick a Bible verse reference that best matches the current Pokémon’s traits, then fetch the verse text from `bible-api.com`.

- Create a local `.env` file (do **not** commit it) using `.env.example` as a template.
- Set `LLM_PROVIDER` and `LLM_MODEL`.
- Set the matching API key for your chosen provider (see `.env.example`).
- Restart `pnpm run dev`.

Notes:
- In **development**, you can optionally pick the provider/model from the UI.
- In **production deployments**, the server always uses `LLM_PROVIDER` / `LLM_MODEL` and **ignores** any client-supplied provider/model overrides.

## Deployment

This project is a Single Page Application (SPA).

- If you only use the non-AI verse sources (not “Matched”), you can deploy as a **static site**.
- If you want “Matched” to work in production, deploy somewhere that supports **server-side code** (this repo includes Vercel-style functions under `api/`).

1.  **Build the project:**
    ```bash
    pnpm run build
    ```
    This will generate the production-ready static files in the `dist` directory.
2.  **Deploy:**
    - **Static hosting**: upload `dist`.
    - **Vercel (recommended for “Matched”)**: deploy the repo and set the environment variables from `.env.example` (at minimum `LLM_PROVIDER`, `LLM_MODEL`, and the corresponding provider API key).

## Project Structure

```
.
├── .git/
├── .gitignore
├── .prettierignore
├── .prettierrc
├── components.json
├── index.html
├── LICENSE
├── node_modules/
├── package.json
├── patches/
│   └── wouter@3.7.1.patch
├── pnpm-lock.yaml
├── public/
│   └── images/
│       ├── card-accent.png
│       └── hero-bg.png
├── README.md
├── src/
│   ├── App.tsx
│   ├── features/
│   │   ├── pokemon/
│   │   │   ├── components/
│   │   │   │   ├── ExpandableSection.tsx
│   │   │   │   └── StatBar.tsx
│   │   │   └── PokemonPage.tsx
│   │   └── verse/
│   │       └── api/
│   │           └── bibleService.ts
│   ├── index.css
│   ├── main.tsx
│   └── shared/
│       ├── components/
│       │   ├── ErrorBoundary.tsx
│       │   └── ui/
│       │       ├── accordion.tsx
│       │       ├── alert-dialog.tsx
│       │       ├── alert.tsx
│       │       ├── aspect-ratio.tsx
│       │       ├── avatar.tsx
│       │       ├── badge.tsx
│       │       ├── breadcrumb.tsx
│       │       ├── button-group.tsx
│       │       ├── button.tsx
│       │       ├── calendar.tsx
│       │       ├── card.tsx
│       │       ├── carousel.tsx
│       │       ├── checkbox.tsx
│       │       ├── collapsible.tsx
│       │       ├── command.tsx
│       │       ├── context-menu.tsx
│       │       ├── dialog.tsx
│       │       ├── drawer.tsx
│       │       ├── dropdown-menu.tsx
│       │       ├── empty.tsx
│       │       ├── field.tsx
│       │       ├── form.tsx
│       │       ├── hover-card.tsx
│       │       ├── input-group.tsx
│       │       ├── input-otp.tsx
│       │       ├── input.tsx
│       │       ├── item.tsx
│       │       ├── kbd.tsx
│       │       ├── label.tsx
│       │       ├── menubar.tsx
│       │       ├── navigation-menu.tsx
│       │       ├── pagination.tsx
│       │       ├── popover.tsx
│       │       ├── progress.tsx
│       │       ├── radio-group.tsx
│       │       ├── resizable.tsx
│       │       ├── scroll-area.tsx
│       │       ├── select.tsx
│       │       ├── separator.tsx
│       │       ├── sheet.tsx
│       │       ├── sidebar.tsx
│       │       ├── skeleton.tsx
│       │       ├── slider.tsx
│       │       ├── sonner.tsx
│       │       ├── spinner.tsx
│       │       ├── switch.tsx
│       │       ├── table.tsx
│       │       ├── tabs.tsx
│       │       ├── textarea.tsx
│       │       ├── toggle-group.tsx
│       │       ├── toggle.tsx
│       │       └── tooltip.tsx
│       ├── contexts/
│       │   └── ThemeContext.tsx
│       ├── hooks/
│       │   ├── useComposition.ts
│       │   ├── useMobile.tsx
│       │   └── usePersistFn.ts
│       ├── lib/
│       │   ├── analytics.ts
│       │   └── utils.ts
│       └── pages/
│           └── NotFound.tsx
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Contact

For any inquiries, please contact [Your Name/Email/GitHub Profile].

## License

This project is licensed under the MIT License - see the `LICENSE` file for details.
