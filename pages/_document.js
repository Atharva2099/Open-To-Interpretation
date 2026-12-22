import { Html, Head, Main, NextScript } from 'next/document';
import { BASE_PATH } from '../utils/constants';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" sizes="48x48" href={`${BASE_PATH}/favicon.ico`} />
        <link rel="icon" type="image/svg+xml" href={`${BASE_PATH}/favicon.svg`} />
        <link rel="apple-touch-icon" href={`${BASE_PATH}/apple-touch-icon.png`} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
