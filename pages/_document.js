import { Html, Head, Main, NextScript } from 'next/document';
import { BASE_PATH } from '../utils/constants';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" type="image/png" href={`${BASE_PATH}/favicon.png`} />
        <link rel="shortcut icon" href={`${BASE_PATH}/favicon.png`} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
