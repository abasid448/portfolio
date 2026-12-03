/**
 * Schematic figures. Each one is drawn only from facts already stated on the site; the
 * captions say what a figure is and what it is not.
 */

export interface LayerFigure {
  id: string
  title: string
  caption: string
  /** The product surfaces the layers serve. */
  flows: readonly string[]
  layers: readonly { name: string; items: readonly string[] }[]
  /** Concerns that span every layer. */
  crossCutting: readonly string[]
}

export const deeloLayering: LayerFigure = {
  id: 'deelo-layering',
  title: 'Deelo Android: how the app is layered',
  caption:
    'A simplified schematic built from the stack listed here, not a module map. One multi-module, Clean Architecture codebase serves four kinds of user.',
  flows: ['customer', 'agent', 'freelancer', 'shop'],
  layers: [
    { name: 'UI', items: ['Jetpack Compose', 'Material 3', 'Maps Compose'] },
    { name: 'State', items: ['ViewModels (MVVM)', 'Coroutines'] },
    { name: 'Data', items: ['Apollo GraphQL', 'Room', 'Firebase'] },
  ],
  crossCutting: ['Hilt', 'Kotlin'],
}

const projectFigures: Readonly<Record<string, LayerFigure>> = {
  'deelo-android': deeloLayering,
}

export function figureFor(projectSlug: string): LayerFigure | undefined {
  return projectFigures[projectSlug]
}
