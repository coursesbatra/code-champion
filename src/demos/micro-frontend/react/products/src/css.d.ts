// Tells TypeScript what a CSS import gives us. Works the same with Webpack and Vite.
declare module "*.module.css" {
  const styles: Record<string, string>;
  export default styles;
}

declare module "*.css";
