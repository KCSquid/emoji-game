# Emoji Game

A daily emoji puzzle game built with Next.js and React. Players match emojis to blanks in phrases, testing their knowledge and deduction skills.

## Features

- Daily emoji phrase puzzles
- Interactive UI with animated feedback
- Scoring and move tracking
- Responsive design

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

```bash
git clone https://github.com/kcsquid/emoji-game.git
cd emoji-game
npm install
# or
yarn install
```

### Running the Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to view the game in your browser.

### Building for Production

```bash
npm run build
npm start
# or
yarn build
yarn start
```

## Project Structure

- `app/` - Main Next.js app directory
- `public/games/` - Daily game data in JSON format
- `.next/` - Build output (auto-generated)

## Customization

To add or edit daily puzzles, modify the JSON files in `public/games/`.

## License

MIT

