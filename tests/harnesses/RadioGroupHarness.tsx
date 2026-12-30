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
import { Button } from '../../src/components/ui/button.js';
import { Form } from '../../src/components/ui/form.js';
import { RadioGroup, RadioGroupCard, RadioGroupItem } from '../../src/components/ui/radio-group.js';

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
	const [controlled, setControlled] = React.useState('none');
	const val = form.watch('delivery');
	return (
		<>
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
			<form aria-label='Clock settings'>
				<RadioGroup name='timeFormat' aria-label='Clock format' defaultValue='12' required>
					<RadioGroupCard value='12'>12-hour</RadioGroupCard>
					<RadioGroupCard value='disabled' disabled>
						Unavailable
					</RadioGroupCard>
					<RadioGroupCard value='24'>24-hour</RadioGroupCard>
				</RadioGroup>
				<Button type='reset'>Reset clock format</Button>
			</form>
			<form aria-label='Required selection'>
				<RadioGroup name='selection' aria-label='Choice' required>
					<RadioGroupItem value='first' aria-label='First' />
					<RadioGroupItem value='second' aria-label='Second' />
				</RadioGroup>
			</form>
			<RadioGroup value='' defaultValue='other' aria-label='Controlled choice' onValueChange={setControlled}>
				<RadioGroupItem value='other' aria-label='Other' />
			</RadioGroup>
			<output data-testid='controlled-callback'>{controlled}</output>
		</>
	);
}
