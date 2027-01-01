/**
 * tests/helpers/element-inspection.ts
 * Inspects actual shared React wrapper output without duplicating test adapters.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type React from 'react';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Observed props of rendered wrapper elements, including real React child nodes.
 */
export type ObservedProps = { children?: React.ReactNode; [key: string]: unknown };

/*//////////////////////////////////////////////////
HELPERS
//////////////////////////////////////////////////*/

/**
 * Reads the props of an actual element produced by the component under test.
 *
 * @param element - Rendered React element selected for inspection.
 *
 * @returns Its observable props including React children and forwarded attributes.
 */
export function propsOf(element: React.ReactElement): ObservedProps {
	return element.props as ObservedProps;
}

/**
 * Calls a forwardRef wrapper's actual React renderer to inspect composition without a browser DOM.
 *
 * @param component - The forwardRef component exercised by the fixture.
 * @param props - Fixture inputs forwarded to its real renderer.
 * @param ref - Optional caller ref for verifying native forwarding.
 *
 * @returns The real React element returned from the renderer.
 */
export function renderForwarded<T = unknown>(component: unknown, props: ObservedProps, ref: React.Ref<T> = null): React.ReactElement<ObservedProps> {
	return (component as { render: (props: ObservedProps, ref: React.Ref<T>) => React.ReactElement<ObservedProps> }).render(props, ref);
}
