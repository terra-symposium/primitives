/**
 * docs/0-styling/1-colouring/2-components/_demos/table.tsx
 * Shows the table component in the shared Styling gallery.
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
 * Renders fictional service requests as native table cells.
 *
 * @return A semantic table with caption, headers and three records.
 */
export default function Demo(): React.JSX.Element {
	return (
		<UI.Table>
			<UI.TableCaption>Three fictional service requests</UI.TableCaption>
			<UI.TableHeader>
				<UI.TableRow>
					<UI.TableHead scope='col'>Request</UI.TableHead>
					<UI.TableHead scope='col'>Owner</UI.TableHead>
					<UI.TableHead scope='col'>Status</UI.TableHead>
				</UI.TableRow>
			</UI.TableHeader>
			<UI.TableBody>
				{[
					['A-01', 'Avery', 'Open'],
					['A-02', 'Morgan', 'Waiting'],
					['A-03', 'Sam', 'Closed'],
				].map(([id, owner, status]) => (
					<UI.TableRow key={id}>
						<UI.TableCell>{id}</UI.TableCell>
						<UI.TableCell>{owner}</UI.TableCell>
						<UI.TableCell>{status}</UI.TableCell>
					</UI.TableRow>
				))}
			</UI.TableBody>
		</UI.Table>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@terra-symposium/styling/ui';\n\nexport default function Demo(): React.JSX.Element {\n return <Table>\n  <TableCaption>Three fictional service requests</TableCaption>\n  <TableHeader><TableRow><TableHead scope='col'>Request</TableHead><TableHead scope='col'>Owner</TableHead><TableHead scope='col'>Status</TableHead></TableRow></TableHeader>\n  <TableBody>\n   {[['A-01','Avery','Open'],['A-02','Morgan','Waiting'],['A-03','Sam','Closed']].map(([id,owner,status])=><TableRow key={id}><TableCell>{id}</TableCell><TableCell>{owner}</TableCell><TableCell>{status}</TableCell></TableRow>)}\n  </TableBody>\n </Table>;\n}";
