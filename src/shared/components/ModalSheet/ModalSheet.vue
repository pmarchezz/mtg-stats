<script setup lang="ts">
const props = defineProps<{ open: boolean; title?: string }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
	<Teleport to="body">
		<Transition name="sheet">
			<div v-if="props.open" class="mtgs__sheet">
				<div class="mtgs__sheet__backdrop" @click="emit('close')" />
				<div class="mtgs__sheet__panel mtgs__safe-bottom">
					<div v-if="props.title" class="mtgs__sheet__header">
						<h2 class="mtgs__sheet__title">{{ props.title }}</h2>
						<button
							class="mtgs__sheet__close"
							aria-label="Close"
							@click="emit('close')"
						>
							✕
						</button>
					</div>
					<slot />
				</div>
			</div>
		</Transition>
	</Teleport>
</template>

<style lang="scss" scoped>
.mtgs__sheet {
	position: fixed;
	inset: 0;
	z-index: 50;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;

	&__backdrop {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.6);
	}

	&__panel {
		position: relative;
		max-height: 90dvh;
		overflow-y: auto;
		padding: 20px 20px 32px;
		border-radius: $radius-2xl $radius-2xl 0 0;
		background: $color-surface;
	}

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16px;
	}

	&__title {
		font-size: $font-base;
		font-weight: 600;
		color: $color-text-primary;
	}

	&__close {
		color: $color-text-secondary;
		transition: color 0.15s;

		&:hover {
			color: $color-text-primary;
		}
	}
}

.sheet-enter-active,
.sheet-leave-active {
	transition: transform 0.25s ease;
}

.sheet-enter-from,
.sheet-leave-to {
	transform: translateY(100%);
}
</style>
