const { describe, it, expect } = require( '@jest/globals' );
const { swapTextDomain } = require( './textdomain-loader' );

describe( 'textdomain-loader', () => {
    it( 'swaps the plugin-ui text domain in minified output', () => {
        const source = 'e?(0,i.__)("Change","plugin-ui"):(0,i.__)("Upload Image","plugin-ui")';

        expect( swapTextDomain( source, 'my-plugin' ) ).toBe(
            'e?(0,i.__)("Change","my-plugin"):(0,i.__)("Upload Image","my-plugin")'
        );
    } );

    it( 'swaps it in unminified output', () => {
        expect( swapTextDomain( "__( 'Change', 'plugin-ui' )", 'my-plugin' ) ).toBe(
            '__( \'Change\', "my-plugin" )'
        );
    } );

    it( 'leaves other text domains alone', () => {
        const source = '(0,i.__)("Search","default");(0,i.__)("Bold","plugin-ui")';

        expect( swapTextDomain( source, 'my-plugin' ) ).toBe(
            '(0,i.__)("Search","default");(0,i.__)("Bold","my-plugin")'
        );
    } );

    it( 'fails when there is no plugin-ui text domain to swap', () => {
        expect( () => swapTextDomain( '(0,i.__)("Search","default")', 'my-plugin' ) ).toThrow(
            /could not swap/
        );
    } );

    it( 'fails when a plugin-ui text domain is left behind', () => {
        const source = '(0,i.__)("Bold","plugin-ui");const d="plugin-ui";(0,i.__)("Italic",d)';

        expect( () => swapTextDomain( source, 'my-plugin' ) ).toThrow( /could not swap/ );
    } );

    it( 'requires the textDomain option', () => {
        expect( () => swapTextDomain( '(0,i.__)("Bold","plugin-ui")', undefined ) ).toThrow(
            /textDomain/
        );
    } );
} );
