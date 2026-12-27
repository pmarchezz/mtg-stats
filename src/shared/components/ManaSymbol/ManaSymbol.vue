<script setup lang="ts">
import { computed } from 'vue'
import type { ManaColor } from '@/shared/types'
import { MANA_COLOR_STYLES } from '@/shared/constants/manaColors'

const props = withDefaults(defineProps<{ color: ManaColor; size?: string }>(), { size: '1.25rem' })

const colorStyle = computed(() => MANA_COLOR_STYLES[props.color])
</script>

<template>
	<span
		role="img"
		:aria-label="props.color"
		class="mtgs__mana-symbol"
		:style="{
			width: props.size,
			height: props.size,
			backgroundColor: colorStyle.fill,
			borderColor: colorStyle.border
		}"
	/>
</template>

<style lang="scss" scoped>
.mtgs__mana-symbol {
	display: inline-block;
	flex-shrink: 0;
	border: 1.5px solid transparent;
	border-radius: $radius-full;
	box-shadow:
		inset 0 1px 2px rgba(255, 255, 255, 0.35),
		inset 0 -2px 3px rgba(0, 0, 0, 0.25);
}
</style>
