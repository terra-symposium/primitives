/**
 * docs/0-styling/1-colouring/2-components/_demos/pagination.tsx
 * Shows the pagination component in the shared Styling gallery.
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
 * Renders the pagination component example.
 *
 *
 * @return Renders the example and returns its React element.
 */
export default function Demo(): React.JSX.Element {
	const [page, setPage] = React.useState(1);
	return (
		<div className='space-y-2'>
			<UI.Pagination aria-label='Example pages'>
				<UI.PaginationContent>
					<UI.PaginationPrev
						href='#example-pages'
						disabled={page === 1}
						onClick={e => {
							e.preventDefault();
							setPage(v => v - 1);
						}}
					/>
					{[1, 2, 3].map(n => (
						<UI.PaginationLink
							key={n}
							href='#example-pages'
							isActive={page === n}
							onClick={e => {
								e.preventDefault();
								setPage(n);
							}}
						>
							{n}
						</UI.PaginationLink>
					))}
					<UI.PaginationNext
						href='#example-pages'
						disabled={page === 3}
						onClick={e => {
							e.preventDefault();
							setPage(v => v + 1);
						}}
					/>
				</UI.PaginationContent>
			</UI.Pagination>
			<p role='status' id='example-pages'>
				Page {page} of 3: {['Acacia', 'Banksia', 'Cedar'][page - 1]}
			</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\n\nimport { Pagination, PaginationContent, PaginationLink, PaginationNext, PaginationPrev } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the pagination component example.\n *\n *\n * @return Renders the example and returns its React element.\n */\nexport default function Demo(): React.JSX.Element {\n\tconst [page,setPage] = React.useState(1);\n\treturn <div className='space-y-2'>\n\t\t<Pagination aria-label='Example pages'><PaginationContent>\n\t\t\t<PaginationPrev href='#example-pages' disabled={page===1} onClick={e=>{e.preventDefault();setPage(v=>v-1);}} />\n\t\t\t{[1,2,3].map(n=><PaginationLink key={n} href='#example-pages' isActive={page===n} onClick={e=>{e.preventDefault();setPage(n);}}>{n}</PaginationLink>)}\n\t\t\t<PaginationNext href='#example-pages' disabled={page===3} onClick={e=>{e.preventDefault();setPage(v=>v+1);}} />\n\t\t</PaginationContent></Pagination>\n\t\t<p role='status' id='example-pages'>Page {page} of 3: {['Acacia','Banksia','Cedar'][page-1]}</p>\n\t</div>;\n}";
