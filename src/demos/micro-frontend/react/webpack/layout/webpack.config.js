const path = require("node:path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;

// Where the remotes live. In production, set these variables to the deployed URLs.
const PRODUCTS_URL = process.env.PRODUCTS_URL ?? "http://localhost:3001";
const CART_URL = process.env.CART_URL ?? "http://localhost:3002";

module.exports = {
  entry: "./src/main.tsx",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].[contenthash].js",
    publicPath: "/", // the layout has routes like /cart, so load files from the site root
    uniqueName: "layout",
    clean: true,
  },
  resolve: { extensions: [".tsx", ".ts", ".js"] },
  module: {
    rules: [
      {
        // TypeScript + JSX → JavaScript
        test: /\.tsx?$/,
        exclude: /node_modules/,
        loader: "swc-loader",
        options: {
          jsc: {
            parser: { syntax: "typescript", tsx: true },
            transform: { react: { runtime: "automatic" } },
            target: "es2022",
          },
        },
      },
      {
        test: /\.css$/,
        use: [
          "style-loader",
          {
            loader: "css-loader",
            options: {
              modules: {
                auto: true, // only *.module.css files are CSS Modules
                namedExport: false, // allow: import styles from "./X.module.css"
                exportLocalsConvention: "as-is",
                localIdentName: "layout__[local]__[hash:base64:5]", // the app name prevents clashes
              },
            },
          },
        ],
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "layout",
      // "<remote name>@<URL of its remoteEntry.js>"
      remotes: {
        products: `products@${PRODUCTS_URL}/remoteEntry.js`,
        cart: `cart@${CART_URL}/remoteEntry.js`,
      },
      // One copy of React for the whole page. Two copies break hooks.
      shared: { react: { singleton: true }, "react-dom": { singleton: true } },
    }),
    new HtmlWebpackPlugin({ template: "./index.html" }),
  ],
  devServer: {
    port: 3000,
    historyApiFallback: true, // refreshing /cart must still return index.html
  },
};
