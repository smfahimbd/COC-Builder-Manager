# COC Builder Manager

A Clash of Clans Builder Tracker built with Next.js, TypeScript, Tailwind CSS, MongoDB, and Mongoose.

## Features

- Create unlimited game IDs/accounts with custom names
- Add, rename, and delete game IDs
- Each ID has independent builder settings
- Custom builder count (5, 6, 7, etc.) for each ID
- Add upgrades with duration (days, hours, minutes)
- Track total, busy, and free builders
- Live countdown for every busy builder
- Automatic builder release when upgrade finishes
- Edit, cancel, or delete active upgrades
- Battery-style progress bar showing upgrade completion
- Visual builder slots display
- Dark, responsive dashboard inspired by Clash of Clans
- All data saved permanently in MongoDB

## Tech Stack

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling

## Getting Started

### Prerequisites

- Node.js installed
- MongoDB connection string

### Installation

1. Clone the repository
```bash
git clone https://github.com/smfahimbd/COC-Builder-Manager.git
cd COC-Builder-Manager
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
Create a `.env.local` file in the root directory:
```
MONGODB_URI=your_mongodb_connection_string
```

4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Click "+ Add Game ID" to create a new account
2. Enter a custom name and builder count
3. Click "+ Add Upgrade" to start tracking an upgrade
4. Enter duration in days, hours, and minutes
5. View progress with the battery-style progress bar
6. Watch the countdown timer update in real-time
7. Edit or cancel upgrades as needed

## License

MIT
