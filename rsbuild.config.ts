import path from 'path'
import { defineConfig } from '@rsbuild/core'
import { pluginNodePolyfill } from '@rsbuild/plugin-node-polyfill'
import { pluginReact } from '@rsbuild/plugin-react'
import { pluginSass } from '@rsbuild/plugin-sass'
import { pluginSvgr } from '@rsbuild/plugin-svgr'
import { ProvidePlugin } from '@rspack/core'

const srcRoot = path.resolve(__dirname, 'src')

export default defineConfig({
  plugins: [
    pluginNodePolyfill(),
    pluginReact({ swcReactOptions: { runtime: 'classic' } }),
    pluginSvgr({ mixedImport: true }),
    pluginSass(),
  ],
  source: {
    alias: {
      '@': srcRoot,
    },
    define: { process },
    transformImport: [
      {
        libraryName: 'lodash',
        customName: 'lodash/{{ member }}',
      },
    ],
  },
  tools: {    
    postcss: (opts) => ({
      postcssOptions: {
        ...opts?.postcssOptions,
        plugins: [
          require('tailwindcss'),
          require('autoprefixer'),
        ],
      },
    }),
    rspack: (cfg) => {
      cfg.module?.rules?.push({
        test: /\.mjs$/,
        include: /node_modules/,
        type: 'javascript/auto',
      })
      cfg.module?.rules?.push({
        test: /\.[jt]sx?$/,
        include: /src/,
        use: [
          {
            loader: 'babel-loader',
            options: {
              babelrc: false,
              configFile: false,
              plugins: [
                process.env.REACT_APP_MODE === 'PROD' && 'transform-remove-console',
                [
                  'babel-plugin-formatjs',
                  {
                    idInterpolationPattern: '[sha512:contenthash:base64:6]',
                    ast: true,
                  },
                ],
              ].filter(Boolean),
            },
          },
        ],
      })

      cfg.plugins?.push(
        new ProvidePlugin({
          _: 'lodash',
          React: 'react',
        }),
      )

      cfg.optimization = {
        ...cfg.optimization,
        splitChunks: {
          chunks: 'all',
          minSize: 512 * 1024,
          maxSize: 2 * 1024 * 1024,
          cacheGroups: {
            react: {
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom)[\\/]/,
              name: 'react',
              chunks: 'all',
              priority: 30,
            },
            mui: {
              test: /[\\/]node_modules[\\/]@material-ui[\\/]/,
              name: 'mui',
              chunks: 'all',
              priority: 25,
            },
            bootstrap: {
              test: /[\\/]node_modules[\\/](bootstrap|react-bootstrap|rsuite)[\\/]/,
              name: 'bootstrap',
              chunks: 'all',
              priority: 20,
            },
            redux: {
              test: /[\\/]node_modules[\\/](redux|react-redux|redux-saga|redux-persist|@reduxjs\/toolkit)[\\/]/,
              name: 'redux',
              chunks: 'all',
              priority: 20,
            },
            apollo: {
              test: /[\\/]node_modules[\\/](@apollo|apollo-boost|apollo-link|graphql)[\\/]/,
              name: 'apollo',
              chunks: 'all',
              priority: 20,
            },
            charts: {
              test: /[\\/]node_modules[\\/](apexcharts|react-apexcharts|chart\.js|react-chartjs-2)[\\/]/,
              name: 'charts',
              chunks: 'all',
              priority: 15,
            },
            editors: {
              test: /[\\/]node_modules[\\/](draft-js|quill)/,
              name: 'editor',
              chunks: 'all',
              priority: 15,
            },
            lodash: {
              test: /[\\/]node_modules[\\/]lodash[\\/]/,
              name: 'lodash',
              chunks: 'all',
              priority: 15,
            },
            axios: {
              test: /[\\/]node_modules[\\/]axios[\\/]/,
              name: 'axios',
              chunks: 'all',
              priority: 10,
            },
            sentry: {
              test: /[\\/]node_modules[\\/]@sentry[\\/]/,
              name: 'sentry',
              chunks: 'all',
              priority: 10,
            },
            commons: {
              minChunks: 2,
              name: 'commons',
              chunks: 'all',
              priority: -20,
            },
          },
        },
      }

      return cfg
    },
  },
  output: {
    distPath: { root: 'build' },
    assetPrefix: '/',
    filename: {
      js: 'static/js/[name].[contenthash:8].js',
      css: 'static/css/[name].[contenthash:8].css',
    },
  },
  html: {
    template: './public/index_rsbuild.html',
  },
})
