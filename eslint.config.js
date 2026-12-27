import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

export default tseslint.config(
	{
		ignores: [
			'dist/**',
			'dev-dist/**',
			'node_modules/**',
			'playwright-report/**',
			'test-results/**',
			'ai/**'
		]
	},
	...tseslint.configs.recommended,
	...pluginVue.configs['flat/essential'],
	{
		files: ['**/*.vue'],
		languageOptions: {
			parserOptions: { parser: tseslint.parser }
		},
		rules: {
			'vue/multi-word-component-names': 'off'
		}
	},
	{
		rules: {
			'@typescript-eslint/no-explicit-any': 'off'
		}
	},
	prettier
)
