/**
 * docs/0-styling/1-colouring/2-components/_demos/sidebar.tsx
 * Shows the sidebar component in the shared Styling gallery.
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

// hygiene-ignore single-use -- Keep this named React component boundary in the eager demo registry; stable component identity preserves hook ownership and reconciliation state.
/**
 * Renders the sidebar component example.
 *
 * @return Renders the example and returns its React element.
 */
function SidebarState(): React.JSX.Element {
	const { open, isMobile, openMobile } = UI.useSidebar();
	return <span>{(isMobile ? openMobile : open) ? 'Sidebar open' : 'Sidebar closed'}</span>;
}

/**
 * Renders the sidebar component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return Renders the example and returns its React element.
 */
export default function Demo({ variant }: { variant?: string }): React.JSX.Element {
	return (
		<div className='rounded border' style={{ position: 'relative', height: '11rem', overflow: 'hidden' }}>
			<UI.SidebarProvider style={{ '--sidebar-width': '11rem', minHeight: 0, height: '100%' } as React.CSSProperties}>
				<UI.Sidebar variant={variant as React.ComponentProps<typeof UI.Sidebar>['variant']} className='absolute h-full'>
					<div className='p-4'>Navigation</div>
				</UI.Sidebar>
				<div className='flex items-center gap-2 p-4'>
					<UI.SidebarTrigger aria-label='Toggle sidebar' />
					<SidebarState />
				</div>
			</UI.SidebarProvider>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Sidebar, SidebarProvider, SidebarTrigger, useSidebar } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the sidebar component example.\n *\n * @return Renders the example and returns its React element.\n */\nfunction SidebarState(): React.JSX.Element {\n\tconst { open, isMobile, openMobile } = useSidebar();\n\treturn <span>{(isMobile ? openMobile : open) ? 'Sidebar open' : 'Sidebar closed'}</span>;\n}\n\n/**\n * Renders the sidebar component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return Renders the example and returns its React element.\n */\nexport default function Demo({ variant }: { variant?: string }): React.JSX.Element {\n\treturn (\n\t\t<div className='rounded border' style={{ position: 'relative', height: '11rem', overflow: 'hidden' }}>\n\t\t\t<SidebarProvider style={{ '--sidebar-width': '11rem', minHeight: 0, height: '100%' } as React.CSSProperties}>\n\t\t\t\t<Sidebar variant={variant as React.ComponentProps<typeof Sidebar>['variant']} className='absolute h-full'>\n\t\t\t\t\t<div className='p-4'>Navigation</div>\n\t\t\t\t</Sidebar>\n\t\t\t\t<div className='flex items-center gap-2 p-4'>\n\t\t\t\t\t<SidebarTrigger aria-label='Toggle sidebar' />\n\t\t\t\t\t<SidebarState />\n\t\t\t\t</div>\n\t\t\t</SidebarProvider>\n\t\t</div>\n\t);\n}";
