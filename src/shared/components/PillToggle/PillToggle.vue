<script setup lang="ts">
const props = defineProps<{
	options: { label: string; value: string }[]
	modelValue: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
	<div class="mtgs__pill-toggle">
		<button
			v-for="opt in props.options"
			:key="opt.value"
			class="mtgs__pill-toggle__option"
			:class="{ 'mtgs__pill-toggle__option--active': props.modelValue === opt.value }"
			@click="emit('update:modelValue', opt.value)"
		>
			{{ opt.label }}
		</button>
	</div>
</template>

<style lang="scss" scoped>
.mtgs__pill-toggle {
	display: inline-flex;
	gap: 2px;
	padding: 2px;
	border-radius: $radius-md;
	background: $color-surface-2;

	&__option {
		padding: 6px 12px;
		border-radius: $radius-sm;
		font-size: $font-sm;
		font-weight: 500;
		color: $color-text-secondary;
		transition:
			color 0.15s,
			background-color 0.15s;

		&:hover {
			color: $color-text-primary;
		}

		&--active {
			background: $color-accent;
			color: $color-on-accent;

			&:hover {
				color: $color-on-accent;
			}
		}
	}
}
</style>
