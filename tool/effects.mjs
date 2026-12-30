import fs from 'node:fs'
import path from 'node:path'
import { hasPreset, synthesize } from './synthesis.mjs'

export function recipes(dir) {
  const file = path.join(dir, 'effects.json')
  const data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
  if (!data || Array.isArray(data) || typeof data !== 'object')
    throw Error('Use an object of named recipes in effects.json')
  for (const name of Object.keys(data)) validateName(name)
  return data
}
export function validateName(name) {
  if (typeof name !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,60}$/i.test(name))
    throw Error('Invalid effect name ' + name)
  return name
}
// Prefer the creator's local recording. Explicit project recipes can override
// shared assets, which still take precedence over implicit preset names.
export function resolveEffect(name, book, local, shared) {
  validateName(name)
  if (local) return { file: local }
  if (Object.hasOwn(book, name)) return { recipe: book[name] }
  if (shared) return { file: shared }
  if (hasPreset(name)) return { recipe: name }
  throw Error('Missing effect ' + name + '. Supply a WAV, choose a preset or define it in effects.json.')
}
export function synthNamed(name, recipe, seconds) {
  try {
    return synthesize(recipe, { timelineSeconds: seconds })
  } catch (error) {
    throw Error(name + ': ' + error.message)
  }
}
