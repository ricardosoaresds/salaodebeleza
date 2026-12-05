import { copyFile, mkdir } from 'node:fs/promises'

await mkdir('dist/assets', { recursive: true })
const files = ['index.html', 'style.css', 'main.js', 'booking.js', 'messages.js', 'assets/editorial.webp', 'assets/favicon.png']
await Promise.all(files.map(file => copyFile(file, 'dist/' + file)))
await copyFile('scripts/nojekyll', 'dist/.nojekyll')
