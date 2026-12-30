/**
 * tests/ui/avatar.test.tsx
 * Verifies public avatar wrappers and their image/fallback contracts.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';

// COMPONENTS
import React from 'react';
import { Avatar, AvatarFallback, AvatarImg, OrganisationAvatar, UserAvatar } from '../../src/components/ui/index.js';

/**
 * Props observed from actual rendered avatar elements, including React child nodes.
 */
type ObservedProps = { children?: React.ReactNode; [key: string]: unknown };

/**
 * Invokes the existing avatar forwardRef renderer to inspect its real output.
 */
function renderForwardRef(component: unknown, props: Record<string, unknown>): React.ReactElement<ObservedProps> {
	return (
		component as {
			render: (props: Record<string, unknown>, ref: null) => React.ReactElement<ObservedProps>;
		}
	).render(props, null);
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.avatar.primitives
test('avatar primitives preserve size, slots, image inputs, fallback content, and native attributes', () => {
	const root = renderForwardRef(Avatar, {
		size: 'lg',
		className: 'avatar-extra',
		'data-owner': 'profile',
	});
	const img = renderForwardRef(AvatarImg, {
		src: '/profile.png',
		alt: 'Profile',
		className: 'image-extra',
	});
	const fallback = renderForwardRef(AvatarFallback, {
		className: 'fallback-extra',
		children: 'AB',
	});
	const markup = renderToStaticMarkup(React.createElement(Avatar, null, React.createElement(AvatarFallback, null, 'AB')));

	assert.equal(root.props['data-slot'], 'avatar');
	assert.match(String(root.props.className), /size-12.*avatar-extra/u);
	assert.equal(root.props['data-owner'], 'profile');
	assert.equal(img.props['data-slot'], 'avatar-image');
	assert.equal(img.props.src, '/profile.png');
	assert.equal(img.props.alt, 'Profile');
	assert.match(String(img.props.className), /image-extra/u);
	assert.equal(fallback.props['data-slot'], 'avatar-fallback');
	assert.match(String(fallback.props.className), /fallback-extra/u);
	assert.match(markup, /data-slot="avatar-fallback"[^>]*>AB</u);
});

// @terra-test-id styling.components.ui.avatar.user
test('user avatar builds an encoded profile route, appends a version, and formats alt text', () => {
	const tree = UserAvatar({
		user: {
			id: 'user /?',
			profilePictureKey: 'avatar-key',
			firstName: 'Ada',
			lastName: 'Lovelace',
		},
		pictureVersion: 'v2',
	});
	const [img, fallback] = React.Children.toArray(tree.props.children) as React.ReactElement<ObservedProps>[];

	assert.equal(img.props.src, '/api/auth?action=profile-picture&userId=user%20%2F%3F&v=v2');
	assert.equal(img.props.alt, 'Ada Lovelace');
	assert.equal(React.Children.toArray(fallback.props.children).length, 1);
});

// @terra-test-id styling.components.ui.avatar.organisation
test('organisation avatar uses the encoded organisation route and safe display fallback', () => {
	const tree = OrganisationAvatar({
		organisation: {
			id: 'org /?',
			name: 'Terra Group',
			profilePictureKey: 'org-key',
		},
		pictureVersion: 4,
	});
	const [img, fallback] = React.Children.toArray(tree.props.children) as React.ReactElement<ObservedProps>[];

	assert.equal(img.props.src, '/api/auth?action=organisation-picture&orgId=org%20%2F%3F?v=4');
	assert.equal(img.props.alt, 'Terra Group');
	assert.ok(fallback);
	assert.match(renderToStaticMarkup(React.createElement(OrganisationAvatar, { organisation: null })), /data-slot="avatar"[^>]*size-9/u);
});
