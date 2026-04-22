const path = require('path');
const { override, addBabelPlugin, addWebpackAlias } = require('customize-cra');

/** PostCSS plugin: thay mọi color-adjust bằng print-color-adjust (tránh warning từ Bootstrap/dependency). Tương thích PostCSS 8. */
function postcssReplaceColorAdjust() {
  return (root) => {
    root.walkDecls('color-adjust', (decl) => {
      decl.prop = 'print-color-adjust';
    });
  };
}

/** Áp dụng Tailwind + Autoprefixer cho MỌI postcss-loader (CRA có nhiều rule: .css, .scss, .module.css...) */
function rewirePostCSSAll(config) {
  const postcssOptions = {
    ident: 'postcss',
    plugins: () => [
      require('tailwindcss')(path.resolve(__dirname, 'tailwind.config.js')),
      postcssReplaceColorAdjust(), // chạy trước autoprefixer để xóa color-adjust (từ Bootstrap, v.v.)
      require('autoprefixer')(),
    ],
  };

  function patchPostCSSInUse(use) {
    if (!Array.isArray(use)) return;
    use.forEach((item) => {
      if (item && item.loader && /\bpostcss-loader\b/.test(item.loader)) {
        item.options = { ...(item.options || {}), ...postcssOptions };
      }
    });
  }

  function walkRules(rules) {
    if (!rules) return;
    const arr = Array.isArray(rules) ? rules : rules.oneOf || rules.use;
    if (!arr) return;
    arr.forEach((rule) => {
      if (rule.use) patchPostCSSInUse(rule.use);
      if (rule.oneOf) walkRules(rule.oneOf);
    });
  }

  walkRules(config.module.rules);
  return config;
}

module.exports = override(
  // === Path alias: @/ → src/, @ui → src/ui ===
  addWebpackAlias({
    '@': path.resolve(__dirname, 'src'),
  }),

  // === PostCSS: Tailwind + Autoprefixer cho tất cả style rules (css, scss) ===
  rewirePostCSSAll,

  // === Add Babel Presets ===
  (config) => {
    const babelLoader = config.module.rules
      .find(rule => Array.isArray(rule.oneOf))
      ?.oneOf.find(rule => rule.loader && rule.loader.includes('babel-loader'));

    if (babelLoader && babelLoader.options && babelLoader.options.presets) {
      // React 16 không hỗ trợ runtime automatic
      babelLoader.options.presets.push([
        '@babel/preset-react',
        { runtime: 'classic' }, // 👈 dùng runtime cũ
      ]);
    }

    return config;
  },

  // === Add Babel Plugins ===
  addBabelPlugin('react-require'), // 👈 tự động import React ở đầu file
  addBabelPlugin('@babel/plugin-proposal-class-properties'),
  addBabelPlugin('@babel/plugin-proposal-optional-chaining'),
  addBabelPlugin('@babel/plugin-proposal-logical-assignment-operators'),
  addBabelPlugin([
    'babel-plugin-formatjs',
    {
      idInterpolationPattern: '[sha512:contenthash:base64:6]',
      ast: true,
    },
  ]),

  // === Disable ESLint loader ===
  (config) => {
    config.module.rules = config.module.rules.map((rule) => {
      if (rule.use) {
        rule.use = rule.use.filter(
          (u) => !(u.loader && u.loader.includes('eslint-loader'))
        );
      }
      return rule;
    });
    return config;
  },

  // === Transpile các thư viện cần thiết ===
  (config) => {
    const jsRule = config.module.rules
      .find(r => r.oneOf)
      ?.oneOf.find(r => r.test && r.test.toString().includes('js|mjs|jsx|ts|tsx'));

    if (jsRule) {
      jsRule.include = [
        jsRule.include,
        /node_modules[\\/]@cubejs-client[\\/]core/,
        /node_modules[\\/]@cubejs-client[\\/]react/,
        /node_modules[\\/]uuid/,
      ];
    }

    // === Xóa console.log khi build PROD ===
    if (process.env.REACT_APP_MODE === 'PROD') {
      const babelLoader = config.module.rules
        .find(rule => Array.isArray(rule.oneOf))
        ?.oneOf.find(rule => rule.loader && rule.loader.includes('babel-loader'));

      if (babelLoader && babelLoader.options && babelLoader.options.plugins) {
        babelLoader.options.plugins.push('transform-remove-console');
      }
    }

    return config;
  }
);
