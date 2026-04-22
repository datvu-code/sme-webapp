require('dotenv').config();
const path = require('path');

/** Webpack alias @/ → src/ (đồng bộ với config-overrides.js) */
const addWebpackAlias = (config) => {
  config.resolve = config.resolve || {};
  config.resolve.alias = {
    ...(config.resolve.alias || {}),
    '@': path.resolve(__dirname, 'src'),
  };
  return config;
};

module.exports = [
    [
        'use-babel-config',
        {
            presets: ['react-app', '@babel/preset-react'],
            plugins: ([
                process.env.REACT_APP_MODE == 'PROD' ? "transform-remove-console" : null,
                'react-require',
                [
                    'babel-plugin-formatjs',
                    {
                        idInterpolationPattern: '[sha512:contenthash:base64:6]',
                        ast: true,
                    },
                ],
            ]).filter(Boolean),
        },
    ],
    'disable-eslint',
    addWebpackAlias,
]
