/**
 * config/tailwind.global.config.d.mts
 * Exposes the shared stylesheet's concrete Tailwind configuration.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import preset from '../dist/lib/tailwind-preset.js';

/**
 * Global Tailwind preset, content coverage, safelist and preflight settings.
 */
declare const config: {
	presets: Array<typeof preset>;
	content: string[];
	safelist: string[];
	corePlugins: { preflight: boolean };
};
export default config;
