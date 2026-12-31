/**
 * docs/0-styling/1-colouring/_variant-matrix.tsx
 * Shows every supported colour and treatment using the real shared controls.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import { Button, Card, CardContent, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders a complete treatment matrix for either button actions or card surfaces.
 *
 * @param cards - Whether to render cards rather than buttons; cards omit underline.
 *
 * @returns A labeled table of all supported colour and treatment combinations.
 */
export function VariantMatrix({ cards }: { cards: boolean }) {
	const treatments = ['saturated', 'outline', 'ghost', 'tonal', 'glass', 'underline'] as const;
	return (
		<div className='not-prose min-w-0 max-w-full overflow-x-auto'>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Color</TableHead>
						{treatments.map(t => (
							<TableHead key={t}>{t}</TableHead>
						))}
					</TableRow>
				</TableHeader>
				<TableBody>
					{(['primary', 'secondary', 'gray', 'destructive', 'success', 'caution'] as const).map(c => (
						<TableRow key={c}>
							<TableCell>{c}</TableCell>
							{treatments.map(t => (
								<TableCell key={t}>
									{cards ? (
										t === 'underline' ? null : (
											<Card variant={`${c}-${t}`} size='xs'>
												<CardContent>{`${c}-${t}`}</CardContent>
											</Card>
										)
									) : (
										<Button variant={`${c}-${t}`} size='xs'>{`${c}-${t}`}</Button>
									)}
								</TableCell>
							))}
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
