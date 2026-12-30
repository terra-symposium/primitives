/**
 * tests/harnesses/RadioGroupHarness.tsx
 * Provides interactive radio controls for browser checks of selection and form synchronization.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { useForm } from 'react-hook-form';

// COMPONENTS
import React from 'react';
import { Form } from '../../src/components/ui/form.js';
import { RadioGroup, RadioGroupItem } from '../../src/components/ui/radio-group.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Exercises a real controlled radio group within its form.
 *
 * @returns The group and observable selection state for browser assertions.
 */
export default function RadioGroupHarness() {
	const form = useForm({ defaultValues: { delivery: 'email' } });
	const [callback, setCallback] = React.useState('none');
	const val = form.watch('delivery');
	return (
		<Form {...form}>
			<RadioGroup name='delivery' defaultValue='email' aria-label='Delivery method' onValueChange={next => setCallback(`${form.getValues('delivery')}:${next}`)}>
				<RadioGroupItem value='email' aria-label='Email' />
				<RadioGroupItem value='post' aria-label='Post' />
			</RadioGroup>
			<output data-testid='form-value'>{val}</output>
			<output data-testid='form-dirty'>{String(form.formState.isDirty)}</output>
			<output data-testid='form-touched'>{String(form.formState.touchedFields.delivery ?? false)}</output>
			<output data-testid='callback'>{callback}</output>
		</Form>
	);
}
