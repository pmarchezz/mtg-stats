<script setup lang="ts">
const props = defineProps<{
	modelValue: string
	options: { label: string; value: string; disabled?: boolean }[]
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

function onChange(ev: Event) {
	emit('update:modelValue', (ev.target as HTMLSelectElement).value)
}
</script>

<template>
	<div class="mtgs__select">
		<select class="mtgs__select__control" :value="props.modelValue" @change="onChange">
			<option
				v-for="opt in props.options"
				:key="opt.value"
				:value="opt.value"
				:disabled="opt.disabled"
			>
				{{ opt.label }}
			</option>
		</select>
	</div>
</template>

<style lang="scss" scoped>
.mtgs__select {
	position: relative;

	&::after {
		content: '';
		position: absolute;
		top: 50%;
		right: 14px;
		width: 7px;
		height: 7px;
		border-right: 2px solid $color-text-secondary;
		border-bottom: 2px solid $color-text-secondary;
		transform: translateY(-70%) rotate(45deg);
		pointer-events: none;
	}

	&__control {
		width: 100%;
		padding: 12px 40px 12px 14px;
		border: 0;
		border-radius: $radius-md;
		font-size: $font-sm;
		outline: none;
		appearance: none;
		background: $color-surface-2;
		color: $color-text-primary;

		&:focus {
			box-shadow: 0 0 0 1px $color-accent;
		}

		option {
			background: $color-surface-2;
			color: $color-text-primary;
		}

		&:invalid,
		&:has(option[value='']:checked) {
			color: $color-text-secondary;
		}
	}
}
</style>
