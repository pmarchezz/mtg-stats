import type { ManaColor } from '@/shared/types'

interface ManaColorStyle {
	fill: string
	border: string
	text: string
}

export const MANA_COLOR_STYLES: Record<ManaColor, ManaColorStyle> = {
	W: { fill: '#f3efdc', border: '#cfc8a6', text: '#000' },
	U: { fill: '#2b7fc4', border: '#8bbbe6', text: '#fff' },
	B: { fill: '#2a2320', border: '#7a6d64', text: '#fff' },
	R: { fill: '#d3303a', border: '#f0959b', text: '#fff' },
	G: { fill: '#1f8a4c', border: '#85cda4', text: '#fff' },
	C: { fill: '#b9b4b0', border: '#e4e1de', text: '#000' }
}
