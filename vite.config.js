// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// export default defineConfig({
//   plugins: [react()],
//   base: "./",
// });

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cpSync } from 'node:fs'
import { resolve } from 'node:path'

const classicGameFolders = [
  'memory-match',
  'math-challenge',
  'word-builder',
  'color-catch',
  'number-puzzle',
  'animal-quiz',
  'tic-tac-toe',
]

const copyClassicGames = () => {
  let projectRoot
  let outputDirectory

  return {
    name: 'copy-classic-games',
    configResolved(config) {
      projectRoot = config.root
      outputDirectory = resolve(projectRoot, config.build.outDir)
    },
    closeBundle() {
      for (const folder of classicGameFolders) {
        cpSync(resolve(projectRoot, folder), resolve(outputDirectory, folder), { recursive: true })
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), copyClassicGames()],
  base: '/games/'
})
