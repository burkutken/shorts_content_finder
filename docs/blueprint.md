# **App Name**: Shorts Forge

## Core Features:

- Create Script: Create a new script document in Firestore with user-defined fields like title, content type, and sections (hook, content, climax, CTA, wrap-up), all timestamped.
- Edit Script: Update an existing script document in Firestore with modified content. Implement data validation and consider autosaving.
- Delete Script: Remove a script document from Firestore. Implement a confirmation dialog for extra data safety.
- Search & Filter: Locally filter scripts by title, topic, or content type, with instant search feedback and clear filtering logic.
- JSON Export: Download a script document as a JSON file.
- Copy to Clipboard: Copy the formatted JSON content of a script to the clipboard.
- SSML Conversion Tool: A tool that generates SSML (Speech Synthesis Markup Language) text for a selected section of the script, assisting with voice synthesis.

## Style Guidelines:

- Primary color: Dark slate gray (#334155) for a serious, professional workspace feel.
- Background color: Light gray (#F9FAFB), almost white, to maximize legibility in a minimalist design.
- Accent color: Soft blue (#94A3B8), for a gentle highlight without distracting from the black/white brutalist feel.
- Body and headline font: 'Space Grotesk', sans-serif, for a techy and brutalist look, usable for both headlines and body text.
- Use Lucide-react icons for all interactive elements with a 2px stroke and sharp corners to complement the brutalist design.
- Apply border-4 border-black to all major containers, and maintain spacing using TailwindCSS's built-in utilities for a consistent layout.
- Subtle CSS transitions on hover states for buttons and interactive elements, keeping within the TailwindCSS ecosystem for simplicity.