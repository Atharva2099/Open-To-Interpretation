import '../styles/globals.css';
import { Spectral } from 'next/font/google';

const spectral = Spectral({
  subsets: ['latin'],
  weight: ['200', '300', '400'],
  style: ['normal', 'italic'],
  variable: '--font-spectral',
  display: 'swap'
});

function MyApp({ Component, pageProps }) {
  return (
    <div className={`${spectral.variable}`}>
      <Component {...pageProps} />
    </div>
  );
}

export default MyApp;
