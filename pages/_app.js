export default function App({ Component, pageProps }) {
  return (
    <>
      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        html, body {
          margin: 0;
          padding: 0;
          min-height: 100vh;
        }
      `}</style>
      <Component {...pageProps} />
    </>
  );
}