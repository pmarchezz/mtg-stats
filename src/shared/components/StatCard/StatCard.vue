<script setup lang="ts">
const props = withDefaults(
	defineProps<{
		label: string
		value: string | number
		tone?: 'default' | 'accent' | 'win' | 'loss' | 'muted'
	}>(),
	{ tone: 'default' }
)
</script>

<template>
	<div
		class="mtgs__stat-card"
		:class="`mtgs__stat-card--${props.tone}`"
		:data-label="props.label"
	>
		<span class="mtgs__stat-card__label">{{ props.label }}</span>
		<span class="mtgs__stat-card__value">{{ props.value }}</span>
	</div>
</template>

<style lang="scss" scoped>
.mtgs__stat-card {
	display: flex;
	flex-direction: column;
	gap: 6px;
	padding: 16px;
	border-radius: $radius-lg;
	background: $color-surface;

	&__label {
		font-size: 0.6875rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: $color-text-secondary;
	}

	&__value {
		font-size: 1.5rem;
		font-weight: 700;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		color: $color-text-primary;
	}

	&--accent &__value {
		color: $color-accent;
	}

	&--win &__value {
		color: $color-success;
	}

	&--loss &__value {
		color: $color-danger;
	}

	&--muted &__value {
		color: $color-text-secondary;
	}
}
</style>
