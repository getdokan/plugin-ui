/**
 * Webpack loader for plugins that bundle plugin-ui.
 *
 * plugin-ui wraps its built-in text in `__( '…', 'plugin-ui' )`. WordPress only extracts and loads
 * the text domain of the plugin that ships the file, so that plugin swaps the domain for its own
 * while it builds. Its bundle then holds literal `__( '…', 'my-plugin' )` calls, which
 * `wp i18n make-pot` and translate.wordpress.org pick up like the plugin's own strings.
 *
 * In the host plugin's webpack config:
 *
 *     {
 *         test: /node_modules[\\/]@wedevs[\\/]plugin-ui[\\/]dist[\\/]index\.js$/,
 *         loader: '@wedevs/plugin-ui/textdomain-loader',
 *         options: { textDomain: 'my-plugin' },
 *     }
 */
const SOURCE_DOMAIN = 'plugin-ui';

// A text domain is always the last argument of a gettext call: `, "plugin-ui")`.
const AS_LAST_ARGUMENT = /,(\s*)(["'])plugin-ui\2(\s*)\)/g;
const ANYWHERE = /(["'])plugin-ui\1/;

function swapTextDomain( source, textDomain ) {
    if ( typeof textDomain !== 'string' || textDomain === '' ) {
        throw new Error(
            'plugin-ui textdomain-loader: set the "textDomain" option to your plugin\'s text domain.'
        );
    }

    if ( textDomain === SOURCE_DOMAIN ) {
        return source;
    }

    let swapped = 0;
    const output = source.replace(
        AS_LAST_ARGUMENT,
        ( match, before, quote, after ) => {
            swapped++;
            return `,${ before }${ JSON.stringify( textDomain ) }${ after })`;
        }
    );

    // Fail the build instead of shipping strings that silently cannot be translated.
    if ( swapped === 0 || ANYWHERE.test( output ) ) {
        throw new Error(
            `plugin-ui textdomain-loader: could not swap every '${ SOURCE_DOMAIN }' text domain ` +
                `(${ swapped } swapped). plugin-ui's build output no longer matches this loader.`
        );
    }

    return output;
}

module.exports = function pluginUiTextDomainLoader( source ) {
    return swapTextDomain( source, this.getOptions().textDomain );
};

module.exports.swapTextDomain = swapTextDomain;
