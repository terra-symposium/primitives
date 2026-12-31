/**
 * docs/0-styling/1-colouring/2-components/_demos/carousel.tsx
 * Shows the carousel component in the shared Styling gallery.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';

// DATA
import * as UI from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders an interactive, local example of the component.
 *
 * @return The live interactive example.
 */
export default function Demo(): React.JSX.Element {
	return (
		<div className='w-full max-w-sm'>
			<UI.Carousel aria-label='Project milestones'>
				<UI.CarouselContent>
					{['Discover', 'Prototype', 'Deliver'].map((label, i) => (
						<UI.CarouselItem key={label}>
							<UI.Card variant='gray-tonal'>
								<UI.CardContent>
									<span className='text-sm'>Stage {i + 1} of 3</span>
									<h3>{label}</h3>
									<p>{['Find the customer need', 'Test the proposed approach', 'Confirm the outcome'][i]}</p>
								</UI.CardContent>
							</UI.Card>
						</UI.CarouselItem>
					))}
				</UI.CarouselContent>
				<div className='mt-3 flex justify-center gap-2'>
					<UI.CarouselPrev className='static translate-y-0' />
					<UI.CarouselNext className='static translate-y-0' />
				</div>
			</UI.Carousel>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Card, CardContent, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrev } from '@terra-symposium/styling/ui';\n\n/**\n * Renders an interactive, local example of the component.\n *\n * @return The live interactive example.\n */\nexport default function Demo(): React.JSX.Element {\n\treturn (\n\t\t<div className='w-full max-w-sm'>\n\t\t\t<Carousel aria-label='Project milestones'>\n\t\t\t\t<CarouselContent>\n\t\t\t\t\t{['Discover', 'Prototype', 'Deliver'].map((label, i) => (\n\t\t\t\t\t\t<CarouselItem key={label}>\n\t\t\t\t\t\t\t<Card variant='gray-tonal'>\n\t\t\t\t\t\t\t\t<CardContent>\n\t\t\t\t\t\t\t\t\t<span className='text-sm'>Stage {i + 1} of 3</span>\n\t\t\t\t\t\t\t\t\t<h3>{label}</h3>\n\t\t\t\t\t\t\t\t\t<p>{['Find the customer need', 'Test the proposed approach', 'Confirm the outcome'][i]}</p>\n\t\t\t\t\t\t\t\t</CardContent>\n\t\t\t\t\t\t\t</Card>\n\t\t\t\t\t\t</CarouselItem>\n\t\t\t\t\t))}\n\t\t\t\t</CarouselContent>\n\t\t\t\t<div className='mt-3 flex justify-center gap-2'>\n\t\t\t\t\t<CarouselPrev className='static translate-y-0' />\n\t\t\t\t\t<CarouselNext className='static translate-y-0' />\n\t\t\t\t</div>\n\t\t\t</Carousel>\n\t\t</div>\n\t);\n}";
