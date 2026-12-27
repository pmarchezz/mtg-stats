<script setup lang="ts">
const props = defineProps<{
	variant: 'open' | 'closed' | 'commander' | 'draft'
}>()

const labels = {
	open: 'Open',
	closed: 'Closed',
	commander: 'Commander',
	draft: 'Draft'
}
</script>

<template>
	<span class="mtgs__badge" :class="`mtgs__badge--${props.variant}`">
		{{ labels[props.variant] }}
	</span>
</template>

<style lang="scss" scoped>
.mtgs__badge {
	display: inline-block;
	padding: 1px 8px;
	border-radius: $radius-full;
	font-size: $font-xs;
	font-weight: 500;
	background: $color-surface-2;
	color: $color-text-primary;

	&--open {
		background: rgba($color-accent, 0.2);
		color: $color-accent;
	}

	&--closed {
		background: $color-surface-2;
		color: $color-text-secondary;
	}
}
</style>
