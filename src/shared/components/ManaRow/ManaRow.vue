<script setup lang="ts">
import ManaSymbol from '@/shared/components/ManaSymbol/ManaSymbol.vue'
import type { ManaColor } from '@/shared/types'

const props = defineProps<{ colors: ManaColor[]; size?: string }>()
</script>

<template>
	<span class="mtgs__mana-row">
		<ManaSymbol v-for="color in props.colors" :key="color" :color="color" :size="props.size" />
	</span>
</template>

<style lang="scss" scoped>
.mtgs__mana-row {
	display: inline-flex;
	align-items: center;
	gap: 2px;
}
</style>
