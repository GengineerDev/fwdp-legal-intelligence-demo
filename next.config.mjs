export default {
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "connect-src \x27self\x27 blob:; object-src \x27none\x27",
          },
        ],
      },
    ];
  },
};
