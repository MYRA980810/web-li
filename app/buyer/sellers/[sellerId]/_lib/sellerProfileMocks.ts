import type { BuyerSellerProfileView, SellerPastLiveView, SellerReviewView } from './sellerProfileView'

// MOCK: the backend has no public buyer-facing seller profile yet (no seller
// stats, past-lives history, upcoming-live or seller-reviews endpoints). Every
// sellerId resolves to this seed until those endpoints exist and a mapper in
// lib/buyerViewMappers.ts replaces getMockSellerProfile().

function pexels(id: number, width = 800): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`
}

const PAST_LIVES: SellerPastLiveView[] = [
  { id: 'pl-01', title: 'Skincare coreano: rutina de noche', coverUrl: pexels(3685530, 480), startedAt: '2026-11-25T01:00:00Z', durationMinutes: 38, viewCount: 600 },
  { id: 'pl-02', title: 'Sérums con vitamina C en oferta', coverUrl: pexels(3018845, 480), startedAt: '2026-11-21T01:00:00Z', durationMinutes: 45, viewCount: 820 },
  { id: 'pl-03', title: 'Mascarillas de hidrogel 3x2', coverUrl: pexels(2533266, 480), startedAt: '2026-11-18T00:30:00Z', durationMinutes: 52, viewCount: 1240 },
  { id: 'pl-04', title: 'Protectores solares para piel grasa', coverUrl: pexels(3373736, 480), startedAt: '2026-11-14T01:00:00Z', durationMinutes: 41, viewCount: 530 },
  { id: 'pl-05', title: 'Labiales tint de temporada', coverUrl: pexels(4202325, 480), startedAt: '2026-11-11T01:00:00Z', durationMinutes: 33, viewCount: 470 },
  { id: 'pl-06', title: 'Limpieza facial en 4 pasos', coverUrl: pexels(3762879, 480), startedAt: '2026-11-07T01:00:00Z', durationMinutes: 60, viewCount: 910 },
  { id: 'pl-07', title: 'Novedades de noviembre', coverUrl: pexels(6621462, 480), startedAt: '2026-11-03T01:00:00Z', durationMinutes: 47, viewCount: 680 },
  { id: 'pl-08', title: 'Halloween glow: kits de maquillaje', coverUrl: pexels(3785147, 480), startedAt: '2026-10-31T00:00:00Z', durationMinutes: 55, viewCount: 1430 },
  { id: 'pl-09', title: 'Contorno de ojos y ojeras', coverUrl: pexels(4465124, 480), startedAt: '2026-10-27T01:00:00Z', durationMinutes: 36, viewCount: 390 },
  { id: 'pl-10', title: 'Tónicos exfoliantes explicados', coverUrl: pexels(3735641, 480), startedAt: '2026-10-23T01:00:00Z', durationMinutes: 42, viewCount: 455 },
  { id: 'pl-11', title: 'Cremas hidratantes para invierno', coverUrl: pexels(3997991, 480), startedAt: '2026-10-20T01:00:00Z', durationMinutes: 49, viewCount: 610 },
  { id: 'pl-12', title: 'Brochas y esponjas: guía rápida', coverUrl: pexels(7795849, 480), startedAt: '2026-10-16T01:00:00Z', durationMinutes: 28, viewCount: 300 },
  { id: 'pl-13', title: 'Esencias y ampolletas', coverUrl: pexels(6476589, 480), startedAt: '2026-10-13T01:00:00Z', durationMinutes: 44, viewCount: 520 },
  { id: 'pl-14', title: 'Rutina express para la mañana', coverUrl: pexels(5069432, 480), startedAt: '2026-10-09T01:00:00Z', durationMinutes: 31, viewCount: 415 },
  { id: 'pl-15', title: 'Aceites desmaquillantes', coverUrl: pexels(3321416, 480), startedAt: '2026-10-06T01:00:00Z', durationMinutes: 39, viewCount: 350 },
  { id: 'pl-16', title: 'Lanzamiento: colección otoño', coverUrl: pexels(2113855, 480), startedAt: '2026-10-02T01:00:00Z', durationMinutes: 66, viewCount: 1780 },
]

const REVIEWS: SellerReviewView[] = [
  { id: 'rv-01', authorName: 'Daniela R.', rating: 5, comment: 'Todo llegó súper bien empacado y en 3 días. Me explicó en el live cómo usar cada producto, se nota que sabe.', createdAt: '2026-11-25T17:00:00Z', purchasedInLiveTitle: 'Skincare coreano: rutina de noche' },
  { id: 'rv-02', authorName: 'Mariana López', rating: 5, comment: 'El sérum es original y el precio del live fue mucho mejor que en tienda. Ya la sigo para no perderme el próximo.', createdAt: '2026-11-22T19:00:00Z', purchasedInLiveTitle: 'Sérums con vitamina C en oferta' },
  { id: 'rv-03', authorName: 'Karla G.', rating: 4, comment: 'Buenos productos, solo tardó un poco más el envío de lo que dijeron.', createdAt: '2026-11-19T15:00:00Z', purchasedInLiveTitle: 'Mascarillas de hidrogel 3x2' },
  { id: 'rv-04', authorName: 'Sofía Hernández', rating: 5, comment: 'Respondió todas mis dudas en el chat del live. Las mascarillas son buenísimas.', createdAt: '2026-11-15T20:00:00Z', purchasedInLiveTitle: 'Mascarillas de hidrogel 3x2' },
  { id: 'rv-05', authorName: 'Ana P.', rating: 3, comment: 'El producto está bien pero el tono del labial no era como se veía en cámara.', createdAt: '2026-11-12T18:00:00Z', purchasedInLiveTitle: 'Labiales tint de temporada' },
  { id: 'rv-06', authorName: 'Fernanda Ruiz', rating: 5, comment: 'Mi tercera compra con ella y siempre todo perfecto. 100% recomendada.', createdAt: '2026-11-08T16:00:00Z', purchasedInLiveTitle: 'Limpieza facial en 4 pasos' },
  { id: 'rv-07', authorName: 'Valeria M.', rating: 4, comment: 'Me encantó el kit, aunque una de las brochas venía un poco maltratada.', createdAt: '2026-11-02T14:00:00Z', purchasedInLiveTitle: 'Halloween glow: kits de maquillaje' },
  { id: 'rv-08', authorName: 'Lucía T.', rating: 2, comment: 'Tardaron casi dos semanas en enviar mi pedido y no me avisaron.', createdAt: '2026-10-28T13:00:00Z', purchasedInLiveTitle: 'Contorno de ojos y ojeras' },
  { id: 'rv-09', authorName: 'Paola Sánchez', rating: 5, comment: 'Las cremas hidratantes me salvaron este invierno. Excelente atención.', createdAt: '2026-10-22T21:00:00Z', purchasedInLiveTitle: 'Cremas hidratantes para invierno' },
  { id: 'rv-10', authorName: 'Regina C.', rating: 1, comment: 'Me llegó un producto distinto al que compré y sigo esperando el cambio.', createdAt: '2026-10-12T12:00:00Z', purchasedInLiveTitle: null },
]

const MOCK_SELLER_PROFILE: Omit<BuyerSellerProfileView, 'id'> = {
  name: 'Valeria Glow',
  handle: 'valeriaglow',
  location: 'Guadalajara, Jalisco',
  photoUrl: pexels(1036623, 1080),
  verified: true,
  sellsOnlyInLives: true,
  rating: 4.9,
  reviewCount: 212,
  livesCount: 87,
  ratingBreakdown: { 5: 182, 4: 21, 3: 6, 2: 2, 1: 1 },
  upcomingLive: { id: 'ul-01', title: 'Skincare coreano en oferta', scheduledAt: '2026-12-03T01:00:00Z' },
  pastLives: PAST_LIVES,
  reviews: REVIEWS,
}

/** Any id resolves to the same mock seller (keeps the requested id). */
export function getMockSellerProfile(sellerId: string): BuyerSellerProfileView {
  return { id: sellerId, ...MOCK_SELLER_PROFILE }
}
