const path = require("node:path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;

module.exports = {
  entry: "./src/main.tsx",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].[contenthash].js",
    publicPath: "auto", // load this app's files from its own server, not from the layout's
    uniqueName: "products",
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
                localIdentName: "products__[local]__[hash:base64:5]", // the app name prevents clashes
              },
            },
          },
        ],
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "products",
      filename: "remoteEntry.js", // the file the layout downloads first
      exposes: {
        "./ProductList": "./src/components/ProductList/ProductList.tsx",
      },
      // One copy of React for the whole page. Two copies break hooks.
      shared: { react: { singleton: true }, "react-dom": { singleton: true } },
    }),
    new HtmlWebpackPlugin({ template: "./index.html" }),
  ],
  devServer: {
    port: 3001,
    headers: { "Access-Control-Allow-Origin": "*" }, // let the layout (another port) download files
  },
};
