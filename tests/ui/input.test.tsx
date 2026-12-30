/**
 * tests/ui/input.test.tsx
 * Tests Input rendering, React Hook Form registration, and native adapters.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { useForm } from 'react-hook-form';
import test from 'node:test';

// COMPONENTS
import React from 'react';
import { Form, Input } from '@terra-symposium/styling/ui';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Props accepted by the real Input wrapper under inspection.
 */
type InputProps = React.ComponentProps<typeof Input>;
const renderInput = (Input as unknown as { render: (props: InputProps, ref: React.Ref<HTMLInputElement>) => React.ReactElement }).render;

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.input.render
test('Input preserves native props and renders icon, adornment, and clear states', () => {
	const plain = renderToStaticMarkup(
		React.createElement(Input, {
			name: 'search',
			type: 'search',
			placeholder: 'Find a page',
			className: 'custom-input',
			'aria-label': 'Search pages',
		}),
	);
	assert.match(plain, /<input[^>]*type="search"[^>]*name="search"/u);
	assert.match(plain, /data-slot="input"/u);
	assert.match(plain, /placeholder="Find a page"/u);
	assert.match(plain, /aria-label="Search pages"/u);
	assert.match(plain, /custom-input/u);

	const iconOnly = renderToStaticMarkup(
		React.createElement(Input, {
			icon: React.createElement('span', null, '⌕'),
			'aria-label': 'Search',
		}),
	);
	assert.match(iconOnly, /relative flex items-center/u);
	assert.match(iconOnly, /pointer-events-none absolute left-3/u);
	assert.match(iconOnly, /pl-10/u);

	const composed = renderToStaticMarkup(
		React.createElement(Input, {
			prefix: '@',
			suffix: '.example',
			onClear() {},
			value: ' account ',
		}),
	);
	assert.match(composed, /<span[^>]*>@<\/span>/u);
	assert.match(composed, /<span[^>]*>\.example<\/span>/u);
	assert.match(composed, />Clear<\/button>/u);
	assert.match(composed, /pr-16/u);
	const interactiveSuffix = renderToStaticMarkup(
		React.createElement(Input, {
			suffixInteractive: true,
			suffix: React.createElement('button', { type: 'button' }, 'Speak'),
		}),
	);
	assert.match(interactiveSuffix, /<button[^>]*>Speak<\/button>/u);
	assert.doesNotMatch(interactiveSuffix, /pointer-events-none flex shrink-0 items-center px-3/u);
	assert.match(renderToStaticMarkup(React.createElement(Input, { onClear() {}, value: '   ' })), /<input[^>]*data-slot="input"/u);
	assert.doesNotMatch(renderToStaticMarkup(React.createElement(Input, { onClear() {}, value: '   ' })), />Clear<\/button>/u);
});

// @terra-test-id styling.components.ui.input.adapters
test('Input normalizes registered values and forwards form refs, events, and clear updates', () => {
	const events: string[] = [];
	const normHiddenVals: string[] = [];
	const registrations = new Map<
		string,
		{
			options?: { setValueAs?: (val: unknown) => unknown };
			element?: React.ReactElement<React.ComponentProps<'input'>>;
		}
	>();
	const setValCalls: unknown[][] = [];
	const forwardedRef = { current: null as HTMLInputElement | null };
	const fnRefVals: (HTMLInputElement | null)[] = [];
	const propsByName: Record<string, InputProps> = {
		quantity: {
			name: 'quantity',
			type: 'number',
			onBlur: () => events.push('caller-blur'),
		},
		metadata: {
			name: 'metadata',
			type: 'hidden',
			setValueAs: val => {
				normHiddenVals.push(val);
				return `converted:${val}`;
			},
		},
		controlled: {
			name: 'controlled',
			onChange: () => events.push('controlled-change'),
		},
		upload: { name: 'upload', type: 'file' },
		clearable: {
			name: 'clearable',
			value: ' Ada ',
			prefix: '@',
			onClear: () => events.push('caller-clear'),
		},
	};

	function CaptureInputs(): React.JSX.Element {
		for (const [name, props] of Object.entries(propsByName)) {
			const ref =
				name === 'quantity'
					? forwardedRef
					: name === 'metadata'
						? (element: HTMLInputElement | null) => {
								fnRefVals.push(element);
							}
						: null;
			const element = renderInput(props, ref);
			if (element.type === 'input')
				registrations.set(name, {
					...registrations.get(name),
					element: element as React.ReactElement<React.ComponentProps<'input'>, 'input'>,
				});
			if (name === 'clearable') registrations.set(name, { ...registrations.get(name), element: element as React.ReactElement<React.ComponentProps<'input'>> });
		}
		return React.createElement(React.Fragment);
	}

	function WithForm(): React.JSX.Element {
		const methods = useForm();
		const originalRegister = methods.register.bind(methods);
		methods.register = ((name, opts) => {
			const registration = originalRegister(name, opts);
			registrations.set(String(name), { options: opts });
			return {
				...registration,
				ref: element => {
					events.push(`${String(name)}:form-ref:${element ? 'mount' : 'unmount'}`);
				},
				onChange: async () => {
					events.push(`${String(name)}:form-change`);
				},
				onBlur: async () => {
					events.push(`${String(name)}:form-blur`);
				},
			};
		}) as typeof methods.register;
		methods.setValue = ((...args: unknown[]) => setValCalls.push(args)) as typeof methods.setValue;
		return React.createElement(Form, { ...methods, children: React.createElement(CaptureInputs) });
	}

	renderToStaticMarkup(React.createElement(WithForm));

	const quantityRegistration = registrations.get('quantity');
	assert.equal(quantityRegistration?.options?.setValueAs?.('12'), 12);
	assert.equal(quantityRegistration?.options?.setValueAs?.(''), null);
	assert.ok(Number.isNaN(quantityRegistration?.options?.setValueAs?.('invalid')));
	assert.equal(registrations.get('metadata')?.options?.setValueAs?.({ id: 7 }), 'converted:{"id":7}');
	assert.deepEqual(normHiddenVals, ['{"id":7}']);
	assert.equal(registrations.get('controlled')?.options, undefined, 'caller-controlled onChange bypasses form registration');
	assert.equal(registrations.get('upload')?.options, undefined, 'file inputs are not registered by this text-input adapter');
	const hidden = registrations.get('metadata')?.element;
	assert.ok(hidden);
	const attachHiddenRef = hidden.props.ref as (element: HTMLInputElement | null) => void;
	const hiddenElement = {} as HTMLInputElement;
	attachHiddenRef(hiddenElement);
	attachHiddenRef(null);
	assert.deepEqual(fnRefVals, [hiddenElement, null]);

	const quantity = quantityRegistration?.element;
	assert.ok(quantity);
	const attachRef = quantity.props.ref as (element: HTMLInputElement | null) => void;
	attachRef({} as HTMLInputElement);
	attachRef(null);
	assert.equal(forwardedRef.current, null);
	quantity.props.onChange?.({
		currentTarget: { value: '13' },
	} as React.ChangeEvent<HTMLInputElement>);
	quantity.props.onBlur?.({
		currentTarget: { value: '13' },
	} as React.FocusEvent<HTMLInputElement>);
	assert.deepEqual(events.slice(2, 7), ['quantity:form-ref:mount', 'quantity:form-ref:unmount', 'quantity:form-change', 'quantity:form-blur', 'caller-blur']);

	const controlled = registrations.get('controlled')?.element;
	assert.ok(controlled);
	controlled.props.onChange?.({
		currentTarget: { value: 'custom' },
	} as React.ChangeEvent<HTMLInputElement>);
	assert.equal(events.at(-1), 'controlled-change');

	const clearable = registrations.get('clearable')?.element;
	assert.ok(clearable);
	(React.Children.toArray(clearable.props.children).at(-1) as React.ReactElement<{ onClick?: () => void }>).props.onClick?.();
	assert.equal(setValCalls.length, 1);
	assert.equal(setValCalls[0]?.[0], 'clearable');
	assert.equal(setValCalls[0]?.[1], '');
	assert.deepEqual(setValCalls[0]?.[2], {
		shouldDirty: true,
		shouldTouch: true,
		shouldValidate: true,
	});
	assert.equal(events.at(-1), 'caller-clear');
});
