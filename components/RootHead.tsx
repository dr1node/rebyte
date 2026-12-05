export default function RootHead() {
  return (
    <>
      <meta name="theme-color" content="#0f172a" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <link rel="manifest" href="/manifest.json" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'ReByte',
            url: 'https://rebyte.my.id',
            description: 'Free Online Utility Tools',
          }),
        }}
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function () {
              try {
                var storedTheme = localStorage.getItem('rebyte-theme');
                var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                var isDark = storedTheme === 'dark' || (storedTheme !== 'light' && prefersDark);
                document.documentElement.classList.toggle('dark', isDark);
                document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
              } catch (_) {}
            })();
          `,
        }}
      />
    </>
  );
}
