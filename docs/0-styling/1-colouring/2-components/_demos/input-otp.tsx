/**
 * docs/0-styling/1-colouring/2-components/_demos/input-otp.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { InputOTP, InputOTPGroup, InputOTPSlot, Field, FieldLabel, FieldDescription, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates controlled verification-code input and clearing.
 *
 * @return The interactive example as a React element.
 */
export default function InputOtpDemo(): React.JSX.Element {
	const id = React.useId();
	const [code, setCode] = React.useState('');

	return (
		<div className='grid w-full max-w-sm gap-3'>
			<Field>
				<FieldLabel htmlFor={id}>Sample verification code</FieldLabel>
				<InputOTP id={id} aria-label='Sample verification code' aria-describedby={id + '-help'} maxLength={4} inputMode='numeric' pattern='^[0-9]*$' value={code} onChange={setCode}>
					<InputOTPGroup>
						<InputOTPSlot index={0} />
						<InputOTPSlot index={1} />
						<InputOTPSlot index={2} />
						<InputOTPSlot index={3} />
					</InputOTPGroup>
				</InputOTP>
				<FieldDescription id={id + '-help'}>Use the demonstration code 2048.</FieldDescription>
			</Field>
			<p role='status'>{code.length < 4 ? 'Enter four digits.' : code === '2048' ? 'Sample code matched.' : 'Try the displayed sample code.'}</p>
			<Button
				type='button'
				variant='gray-outline'
				size='sm'
				onClick={function clearCode(): void {
					setCode('');
				}}
			>
				Clear sample
			</Button>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { InputOTP, InputOTPGroup, InputOTPSlot, Field, FieldLabel, FieldDescription, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates controlled verification-code input and clearing.\n *\n * @return The interactive example as a React element.\n */\nexport default function InputOtpDemo(): React.JSX.Element {\n\tconst id = React.useId();\n\tconst [code, setCode] = React.useState('');\n\n\treturn (\n\t\t<div className='grid w-full max-w-sm gap-3'>\n\t\t\t<Field>\n\t\t\t\t<FieldLabel htmlFor={id}>Sample verification code</FieldLabel>\n\t\t\t\t<InputOTP id={id} aria-label='Sample verification code' aria-describedby={id + '-help'} maxLength={4} inputMode='numeric' pattern='^[0-9]*$' value={code} onChange={setCode}>\n\t\t\t\t\t<InputOTPGroup>\n\t\t\t\t\t\t<InputOTPSlot index={0} />\n\t\t\t\t\t\t<InputOTPSlot index={1} />\n\t\t\t\t\t\t<InputOTPSlot index={2} />\n\t\t\t\t\t\t<InputOTPSlot index={3} />\n\t\t\t\t\t</InputOTPGroup>\n\t\t\t\t</InputOTP>\n\t\t\t\t<FieldDescription id={id + '-help'}>Use the demonstration code 2048.</FieldDescription>\n\t\t\t</Field>\n\t\t\t<p role='status'>{code.length < 4 ? 'Enter four digits.' : code === '2048' ? 'Sample code matched.' : 'Try the displayed sample code.'}</p>\n\t\t\t<Button\n\t\t\t\ttype='button'\n\t\t\t\tvariant='gray-outline'\n\t\t\t\tsize='sm'\n\t\t\t\tonClick={function clearCode(): void {\n\t\t\t\t\tsetCode('');\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\tClear sample\n\t\t\t</Button>\n\t\t</div>\n\t);\n}\n";
