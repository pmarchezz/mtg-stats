<script setup lang="ts">
const props = withDefaults(
	defineProps<{
		variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
		size?: 'md' | 'sm'
		block?: boolean
	}>(),
	{ variant: 'primary', size: 'md', block: false }
)
</script>

<template>
	<button
		type="button"
		class="mtgs__button"
		:class="[
			`mtgs__button--${props.variant}`,
			`mtgs__button--${props.size}`,
			{ 'mtgs__button--block': props.block }
		]"
	>
		<slot />
	</button>
</template>

<style lang="scss" scoped>
.mtgs__button {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	border-radius: $radius-md;
	font-size: $font-sm;
	font-weight: 600;
	text-align: center;
	transition:
		opacity 0.15s,
		background-color 0.15s,
		color 0.15s;

	&:disabled {
		opacity: 0.4;
	}

	&--md {
		padding: 12px 16px;
	}

	&--sm {
		padding: 8px 16px;
		font-weight: 500;
	}

	&--block {
		width: 100%;
	}

	&--primary {
		background: $color-accent;
		color: $color-on-accent;

		&:hover:not(:disabled) {
			opacity: 0.9;
		}
	}

	&--secondary {
		background: $color-surface;
		color: $color-text-primary;

		&:hover:not(:disabled) {
			background: $color-surface-2;
		}
	}

	&--danger {
		background: $color-danger;
		color: $color-on-danger;

		&:hover:not(:disabled) {
			opacity: 0.85;
		}
	}

	&--ghost {
		background: transparent;
		color: $color-text-secondary;

		&:hover:not(:disabled) {
			color: $color-text-primary;
		}
	}
}
</style>
