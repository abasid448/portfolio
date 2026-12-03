import type { SampleGraph, SampleTrace } from '~/types/content'

/*
  SAMPLE DATA. Illustrative only: a fictional "sample-shop-api" invented to show how Exeglyph
  draws structure and runtime. It is not output from Exeglyph, and it does not describe any
  real codebase. Every figure that uses it says so in its caption.
*/

export const sampleGraph: SampleGraph = {
  name: 'sample-shop-api',
  nodes: [
    { id: 'routes/orders', label: 'routes/orders.ts', wide: { col: 0, row: 1 }, narrow: { col: 0, row: 0 } },
    { id: 'middleware/auth', label: 'middleware/auth.ts', wide: { col: 1, row: 0 }, narrow: { col: 1, row: 0 } },
    { id: 'services/order', label: 'services/order.ts', wide: { col: 1, row: 1 }, narrow: { col: 0, row: 1 } },
    { id: 'emit(eventName)', label: 'emit(eventName) ?', wide: { col: 1, row: 2 }, narrow: { col: 1, row: 1 } },
    { id: 'services/payment', label: 'services/payment.ts', wide: { col: 2, row: 0 }, narrow: { col: 1, row: 2 } },
    { id: 'repositories/order', label: 'repositories/order.ts', wide: { col: 2, row: 1 }, narrow: { col: 0, row: 2 } },
    { id: 'clients/gateway', label: 'clients/gateway.ts', wide: { col: 3, row: 0 }, narrow: { col: 1, row: 3 } },
    { id: 'models/order', label: 'models/order.ts', wide: { col: 3, row: 1 }, narrow: { col: 0, row: 3 } },
  ],
  edges: [
    { from: 'routes/orders', to: 'middleware/auth', confidence: 'confirmed' },
    { from: 'routes/orders', to: 'services/order', confidence: 'confirmed' },
    { from: 'services/order', to: 'repositories/order', confidence: 'confirmed' },
    { from: 'repositories/order', to: 'models/order', confidence: 'confirmed' },
    { from: 'services/order', to: 'services/payment', confidence: 'inferred', note: 'called through the PaymentPort interface' },
    { from: 'services/payment', to: 'clients/gateway', confidence: 'confirmed' },
    { from: 'services/order', to: 'emit(eventName)', confidence: 'unresolved', note: 'string-keyed event: the target is not known statically' },
  ],
}

export const sampleTrace: SampleTrace = {
  name: 'POST /graphql — placeOrder',
  total: 142,
  spans: [
    { id: 'request', name: 'POST /graphql', kind: 'server', start: 0, end: 142, depth: 0 },
    { id: 'auth', name: 'onRequest · auth hook', kind: 'internal', start: 2, end: 9, depth: 1 },
    { id: 'resolver', name: 'Mutation.placeOrder', kind: 'internal', start: 10, end: 138, depth: 1 },
    { id: 'service', name: 'OrderService.create', kind: 'internal', start: 12, end: 133, depth: 2, inferred: true },
    { id: 'db', name: 'mongodb · orders.insertOne', kind: 'db', start: 41, end: 86, depth: 3 },
    { id: 'payment', name: 'POST payments.example/charges', kind: 'client', start: 89, end: 128, depth: 3 },
  ],
}
