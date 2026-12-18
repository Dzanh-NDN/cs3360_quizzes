/** @type {import('next').NextConfig} */
// Xuất site tĩnh để deploy lên GitHub Pages.
// BASE_PATH được workflow truyền vào (VD: /ten-repo); chạy local thì để trống.
const nextConfig = {
  output: "export",
  basePath: process.env.BASE_PATH || "",
  images: { unoptimized: true },
  trailingSlash: true,
};
export default nextConfig;
