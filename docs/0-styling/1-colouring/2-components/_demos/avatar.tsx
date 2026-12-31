/**
 * docs/0-styling/1-colouring/2-components/_demos/avatar.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Avatar, AvatarImg, AvatarFallback, UserAvatar, OrganisationAvatar, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates user and organisation avatars and image fallback.
 *
 * @return The interactive example as a React element.
 */
export default function AvatarDemo(): React.JSX.Element {
	const [showImg, setShowImg] = React.useState(true);

	return (
		<div className='grid w-full max-w-sm gap-3'>
			<div className='flex items-center gap-3'>
				<UserAvatar
					user={{
						id: 'sample-user',
						firstName: 'Alex',
						lastName: 'Taylor',
						image: showImg
							? 'data:image/svg+xml,' +
								encodeURIComponent(
									'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#708090"/><circle cx="32" cy="24" r="12" fill="#fff"/><path d="M12 58c0-18 40-18 40 0" fill="#fff"/></svg>',
								)
							: null,
					}}
				/>
				<span>Alex Taylor</span>
			</div>
			<div className='flex items-center gap-3'>
				<OrganisationAvatar organisation={{ id: 'sample-org', name: 'Terra Symposium' }} />
				<span>Terra Symposium</span>
			</div>
			<div className='flex items-center gap-3'>
				<Avatar size='sm'>
					<AvatarImg alt='Sample portrait' src={undefined} />
					<AvatarFallback>JD</AvatarFallback>
				</Avatar>
				<span>Jordan Doe</span>
			</div>
			<Button
				type='button'
				variant='gray-outline'
				size='sm'
				onClick={function toggleImg(): void {
					setShowImg(!showImg);
				}}
			>
				{showImg ? 'Hide sample image' : 'Show sample image'}
			</Button>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Avatar, AvatarImg, AvatarFallback, UserAvatar, OrganisationAvatar, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates user and organisation avatars and image fallback.\n *\n * @return The interactive example as a React element.\n */\nexport default function AvatarDemo(): React.JSX.Element {\n\tconst [showImg, setShowImg] = React.useState(true);\n\n\treturn (\n\t\t<div className='grid w-full max-w-sm gap-3'>\n\t\t\t<div className='flex items-center gap-3'>\n\t\t\t\t<UserAvatar\n\t\t\t\t\tuser={{\n\t\t\t\t\t\tid: 'sample-user',\n\t\t\t\t\t\tfirstName: 'Alex',\n\t\t\t\t\t\tlastName: 'Taylor',\n\t\t\t\t\t\timage: showImg\n\t\t\t\t\t\t\t? 'data:image/svg+xml,' +\n\t\t\t\t\t\t\t\tencodeURIComponent(\n\t\t\t\t\t\t\t\t\t'<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect width=\"64\" height=\"64\" fill=\"#708090\"/><circle cx=\"32\" cy=\"24\" r=\"12\" fill=\"#fff\"/><path d=\"M12 58c0-18 40-18 40 0\" fill=\"#fff\"/></svg>',\n\t\t\t\t\t\t\t\t)\n\t\t\t\t\t\t\t: null,\n\t\t\t\t\t}}\n\t\t\t\t/>\n\t\t\t\t<span>Alex Taylor</span>\n\t\t\t</div>\n\t\t\t<div className='flex items-center gap-3'>\n\t\t\t\t<OrganisationAvatar organisation={{ id: 'sample-org', name: 'Terra Symposium' }} />\n\t\t\t\t<span>Terra Symposium</span>\n\t\t\t</div>\n\t\t\t<div className='flex items-center gap-3'>\n\t\t\t\t<Avatar size='sm'>\n\t\t\t\t\t<AvatarImg alt='Sample portrait' src={undefined} />\n\t\t\t\t\t<AvatarFallback>JD</AvatarFallback>\n\t\t\t\t</Avatar>\n\t\t\t\t<span>Jordan Doe</span>\n\t\t\t</div>\n\t\t\t<Button\n\t\t\t\ttype='button'\n\t\t\t\tvariant='gray-outline'\n\t\t\t\tsize='sm'\n\t\t\t\tonClick={function toggleImg(): void {\n\t\t\t\t\tsetShowImg(!showImg);\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\t{showImg ? 'Hide sample image' : 'Show sample image'}\n\t\t\t</Button>\n\t\t</div>\n\t);\n}\n";
