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

*   **Pokémon Discovery:** Encounter a new, randomly selected Pokémon with its image, description, types, abilities, stats, and evolution details.
*   **Inspirational Bible Verse:** Receive a relevant Bible verse, with the option to choose between a random verse or a verse of the day from different APIs.
*   **Personalized Message:** A unique message that connects the discovered Pokémon's primary type/trait to a positive, reflective insight.
*   **Interactive UI:** Expandable sections for detailed Pokémon stats, abilities, and evolution chains.
*   **Responsive Design:** Optimized for both desktop and mobile viewing.

### Design Philosophy

Christian Turquoise Spirituality: Ethereal, layered translucency with soft turquoise gradients, Christian symbolism through trinity knots and Celtic crosses, Calming color transitions (turquoise to teal), Gentle animations and meditative atmosphere, Interactive elements reveal deeper Pokémon insights.

## Technologies Used

*   **Frontend Framework:** React (with Vite)
*   **Styling:** Tailwind CSS
*   **UI Components:** Radix UI, shadcn/ui
*   **Routing:** Wouter
*   **State Management:** React Hooks (`useState`, `useEffect`)
*   **API Integration:** Fetch API (for PokeAPI and Bible APIs)
*   **Language:** TypeScript
*   **Package Manager:** pnpm

## Getting Started

### Prerequisites

*   Node.js (LTS version recommended)
*   pnpm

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

## Deployment

This project is a Single Page Application (SPA) and can be easily deployed to static site hosting platforms.

1.  **Build the project:**
    ```bash
    pnpm run build
    ```
    This will generate the production-ready static files in the `dist` directory.
2.  **Deploy `dist` folder:** Upload the contents of the `dist` folder to your preferred static site hosting service (e.g., Vercel, Netlify, GitHub Pages, Cloudflare Pages).

## Project Structure

```
.
├── client/                     # Frontend application code
│   ├── public/                 # Static assets (images, etc.)
│   └── src/                    # React source code
│       ├── App.tsx             # Main application component
│       ├── index.css           # Global styles
│       ├── main.tsx            # Entry point for the React app
│       ├── components/         # Reusable React components
│       │   └── ui/             # Shadcn/ui components
│       ├── contexts/           # React Context providers
│       ├── hooks/              # Custom React hooks
│       ├── lib/                # Utility functions and external integrations (e.g., bible.ts)
│       └── pages/              # Page-level components (e.g., Home.tsx, NotFound.tsx)
├── node_modules/               # Installed pnpm packages
├── patches/                    # pnpm patches for dependencies
├── .gitignore                  # Git ignore rules
├── package.json                # Project dependencies and scripts
├── pnpm-lock.yaml              # pnpm lock file
├── README.md                   # Project README
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite configuration
└── ...
```

## Contact

For any inquiries, please contact [Your Name/Email/GitHub Profile].

## License

This project is licensed under the MIT License - see the `LICENSE` file for details.